/**
 * Mock nightly-batch visualization for the Tech Lab.
 *
 * Record "dots" (1 dot ≙ 250 records) flow through four stage gates on a
 * canvas. Failing records divert to a dead-letter-queue lane and are replayed
 * as retries. A jobs list with progress bars advances alongside. Everything is
 * simulated locally — no data leaves the page.
 */

const RECORDS_PER_DOT = 250;
const ERROR_RATE = 0.045;
const DOT_SPEED = 95; // px/s in CSS pixels
const SPAWN_INTERVAL = 0.14; // s

interface Dot {
  x: number;
  y: number;
  targetY: number;
  stage: number;
  state: 'ok' | 'error' | 'retry';
}

const COLORS = {
  lane: 'rgba(255,255,255,0.10)',
  dlqLane: 'rgba(248,113,113,0.28)',
  gate: '#3f3f46',
  label: '#a1a1aa',
  dlqLabel: '#f87171',
  ok: '#22d3ee',
  error: '#f87171',
  retry: '#fbbf24',
};

export function initBatchMonitor(root: HTMLElement): void {
  const canvas = root.querySelector<HTMLCanvasElement>('canvas');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  const stages: string[] = JSON.parse(canvas.dataset.stages ?? '[]');
  const dlqLabel = canvas.dataset.dlq ?? 'DLQ';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const statEls = {
    processed: root.querySelector<HTMLElement>('[data-stat="processed"]'),
    errors: root.querySelector<HTMLElement>('[data-stat="errors"]'),
    retries: root.querySelector<HTMLElement>('[data-stat="retries"]'),
    throughput: root.querySelector<HTMLElement>('[data-stat="throughput"]'),
  };
  const startBtn = root.querySelector<HTMLButtonElement>('[data-start]');
  const injectBtn = root.querySelector<HTMLButtonElement>('[data-inject]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-reset]');
  const jobRows = [...root.querySelectorAll<HTMLElement>('[data-job]')];

  const numberFormat = new Intl.NumberFormat(document.documentElement.lang || 'de');

  let running = false;
  let dots: Dot[] = [];
  let spawnAcc = 0;
  let domAcc = 0;
  let forcedErrors = 0;
  let processed = 0;
  let errors = 0;
  let retries = 0;
  let processedTimestamps: number[] = [];
  let pendingRetries: number[] = []; // due times (performance.now ms)
  let jobIndex = 0;
  let jobProgress = jobRows.map(() => 0);
  let lastTime = 0;
  let rafId = 0;
  let reducedTimer: ReturnType<typeof setInterval> | undefined;

  // --- layout ------------------------------------------------------------
  let w = 0;
  let h = 0;
  const gateX = () => [0.2, 0.44, 0.68, 0.9].map((f) => f * w);
  const laneY = () => 0.34 * h;
  const dlqY = () => 0.76 * h;

  function resize() {
    const rect = canvas!.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio, 2);
    w = rect.width;
    h = rect.height;
    canvas!.width = Math.round(rect.width * dpr);
    canvas!.height = Math.round(rect.height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  window.addEventListener('resize', resize);

  // --- simulation ---------------------------------------------------------
  function spawn(state: Dot['state'] = 'ok', x = -6) {
    dots.push({
      x,
      y: laneY() + (Math.random() - 0.5) * 14,
      targetY: 0,
      stage: x > 0 ? 1 : 0,
      state,
    });
  }

  function update(dt: number, now: number) {
    spawnAcc += dt;
    while (spawnAcc >= SPAWN_INTERVAL) {
      spawnAcc -= SPAWN_INTERVAL;
      spawn();
    }

    while (pendingRetries.length && pendingRetries[0]! <= now) {
      pendingRetries.shift();
      retries += RECORDS_PER_DOT;
      spawn('retry', gateX()[1]! + 8);
    }

    const gates = gateX();
    dots = dots.filter((dot) => {
      dot.x += DOT_SPEED * dt * (dot.state === 'error' ? 0.6 : 1);

      // stage transitions
      while (dot.stage < gates.length && dot.x >= gates[dot.stage]!) {
        dot.stage++;
        // error roll right after the Validate gate (index 1)
        if (dot.stage === 2 && dot.state === 'ok') {
          const fails = forcedErrors > 0 || Math.random() < ERROR_RATE;
          if (fails) {
            if (forcedErrors > 0) forcedErrors--;
            dot.state = 'error';
            dot.targetY = dlqY() + (Math.random() - 0.5) * 10;
          }
        }
      }

      if (dot.state === 'error') {
        dot.y += (dot.targetY - dot.y) * Math.min(dt * 5, 1);
        if (dot.x >= 0.94 * w) {
          errors += RECORDS_PER_DOT;
          pendingRetries.push(now + 1200 + Math.random() * 600);
          return false;
        }
      } else if (dot.x >= w + 6) {
        processed += RECORDS_PER_DOT;
        processedTimestamps.push(now);
        return false;
      }
      return true;
    });

    processedTimestamps = processedTimestamps.filter((ts) => now - ts < 3000);

    // jobs advance sequentially and loop
    if (jobRows.length) {
      jobProgress[jobIndex] = Math.min((jobProgress[jobIndex] ?? 0) + dt * 9, 100);
      if (jobProgress[jobIndex] === 100) {
        jobIndex++;
        if (jobIndex >= jobRows.length) {
          jobIndex = 0;
          jobProgress = jobRows.map(() => 0);
        }
      }
    }
  }

  // --- rendering ----------------------------------------------------------
  function draw() {
    ctx!.clearRect(0, 0, w, h);
    const gates = gateX();
    const ly = laneY();
    const dy = dlqY();

    // lanes
    ctx!.strokeStyle = COLORS.lane;
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    ctx!.moveTo(0, ly);
    ctx!.lineTo(w, ly);
    ctx!.stroke();

    ctx!.strokeStyle = COLORS.dlqLane;
    ctx!.setLineDash([4, 5]);
    ctx!.beginPath();
    ctx!.moveTo(gates[1]!, dy);
    ctx!.lineTo(0.94 * w, dy);
    ctx!.stroke();
    ctx!.setLineDash([]);

    // stage gates + labels
    ctx!.font = '11px ui-monospace, Menlo, monospace';
    ctx!.textAlign = 'center';
    gates.forEach((x, i) => {
      ctx!.strokeStyle = COLORS.gate;
      ctx!.beginPath();
      ctx!.moveTo(x, ly - 26);
      ctx!.lineTo(x, ly + 26);
      ctx!.stroke();
      ctx!.fillStyle = COLORS.label;
      ctx!.fillText(stages[i] ?? '', x, ly - 34);
    });

    ctx!.fillStyle = COLORS.dlqLabel;
    ctx!.textAlign = 'left';
    ctx!.fillText(dlqLabel, gates[1]!, dy + 18);

    // dots
    for (const dot of dots) {
      ctx!.fillStyle = COLORS[dot.state];
      ctx!.beginPath();
      ctx!.arc(dot.x, dot.y, 3.5, 0, Math.PI * 2);
      ctx!.fill();
    }
  }

  function syncDom() {
    statEls.processed && (statEls.processed.textContent = numberFormat.format(processed));
    statEls.errors && (statEls.errors.textContent = numberFormat.format(errors));
    statEls.retries && (statEls.retries.textContent = numberFormat.format(retries));
    const perSecond = ((processedTimestamps.length * RECORDS_PER_DOT) / 3) | 0;
    statEls.throughput &&
      (statEls.throughput.textContent = `${numberFormat.format(running ? perSecond : 0)}/s`);

    jobRows.forEach((row, i) => {
      const pct = jobProgress[i] ?? 0;
      const bar = row.querySelector<HTMLElement>('[data-bar]');
      const chip = row.querySelector<HTMLElement>('[data-chip]');
      const count = row.querySelector<HTMLElement>('[data-count]');
      const total = Number(row.dataset.total ?? 0);
      if (bar) bar.style.width = `${pct}%`;
      if (count) count.textContent = `${numberFormat.format(Math.round((pct / 100) * total))} / ${numberFormat.format(total)}`;
      const state = pct === 100 ? 'done' : i === jobIndex && running ? 'running' : pct > 0 ? 'running' : 'queued';
      if (chip) {
        chip.textContent = root.dataset[state === 'done' ? 'statusDone' : state === 'running' ? 'statusRunning' : 'statusQueued'] ?? state;
        chip.className =
          'rounded-full border px-2 py-0.5 font-mono text-[11px] ' +
          (state === 'running'
            ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300'
            : state === 'done'
              ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
              : 'border-zinc-600 bg-zinc-800/60 text-zinc-500');
      }
    });
  }

  function frame(now: number) {
    rafId = requestAnimationFrame(frame);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (running) update(dt, now);
    draw();
    domAcc += dt;
    if (domAcc > 0.25) {
      domAcc = 0;
      syncDom();
    }
  }

  // --- controls -----------------------------------------------------------
  function setRunning(next: boolean) {
    running = next;
    if (startBtn) {
      startBtn.textContent = next ? (startBtn.dataset.labelPause ?? 'Pause') : (startBtn.dataset.labelStart ?? 'Start');
      startBtn.setAttribute('aria-pressed', String(next));
    }
    if (reduced) {
      // No dot animation — advance the metrics on a coarse interval instead.
      clearInterval(reducedTimer);
      if (next) {
        reducedTimer = setInterval(() => {
          const now = performance.now();
          update(0.5, now);
          // fake steady throughput for the display window
          processedTimestamps.push(now, now, now);
          syncDom();
        }, 500);
      }
    }
  }

  startBtn?.addEventListener('click', () => setRunning(!running));
  injectBtn?.addEventListener('click', () => {
    forcedErrors += 6;
  });
  resetBtn?.addEventListener('click', () => {
    dots = [];
    processed = errors = retries = 0;
    forcedErrors = 0;
    pendingRetries = [];
    processedTimestamps = [];
    jobIndex = 0;
    jobProgress = jobRows.map(() => 0);
    syncDom();
    draw();
  });

  resize();
  syncDom();

  if (!reduced) {
    lastTime = performance.now();
    rafId = requestAnimationFrame(frame);
    // Pause rendering entirely while off-screen.
    new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        if (!rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(frame);
        }
      } else {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }).observe(canvas);
  } else {
    draw();
    root.querySelector('[data-reduced-note]')?.removeAttribute('hidden');
  }

  // Auto-start once when scrolled into view.
  const autoStart = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        autoStart.disconnect();
        if (!running) setRunning(true);
      }
    },
    { threshold: 0.35 },
  );
  autoStart.observe(root);
}
