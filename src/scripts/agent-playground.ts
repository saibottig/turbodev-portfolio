/**
 * Interactive multi-agent workflow simulator for the Tech Lab.
 *
 * The SVG graph (nodes + edges) is server-rendered in AgentPlayground.astro;
 * this runtime plays scripted scenarios: it activates nodes, sends pulse dots
 * along edges, and streams mock log lines into the console panel.
 */

type LogLine = [tag: string, text: string];

interface Step {
  node: string;
  edges?: string[];
  log: LogLine[];
}

interface Scenario {
  steps: Step[];
  result: LogLine[];
}

const scenarios: Record<string, Scenario> = {
  onboarding: {
    steps: [
      { node: 'request', log: [['request', 'onboard institution "VR Bank Musterstadt" into hierarchy']] },
      {
        node: 'planner',
        edges: ['request-planner'],
        log: [
          ['planner', 'decomposing task → 4 subtasks'],
          ['planner', 'plan: base data → BPMN process → GoBD check → review'],
        ],
      },
      {
        node: 'db',
        edges: ['planner-db'],
        log: [
          ['tool:sql', "SELECT * FROM institution WHERE blz = '40160050'"],
          ['tool:sql', '1 row · base data resolved (agree21Finanzen)'],
        ],
      },
      {
        node: 'camunda',
        edges: ['planner-camunda'],
        log: [
          ['tool:camunda', 'start process institution-onboarding v3'],
          ['tool:camunda', 'instance 7f3a running · 12 tasks generated'],
        ],
      },
      {
        node: 'validator',
        edges: ['planner-validator'],
        log: [['tool:gobd', 'checking posting & audit-trail rules… OK']],
      },
      {
        node: 'reviewer',
        edges: ['db-reviewer', 'camunda-reviewer', 'validator-reviewer'],
        log: [['reviewer', 'cross-checking hierarchy placement… approved']],
      },
    ],
    result: [['result', 'institution onboarded · runtime 3.2 s']],
  },
  triage: {
    steps: [
      { node: 'request', log: [['alert', 'nightly batch posting-run failed at step 7/9']] },
      {
        node: 'planner',
        edges: ['request-planner'],
        log: [
          ['planner', 'hypothesis: schema drift vs. DLQ overflow'],
          ['planner', 'plan: logs → DLQ count → replay policy → review'],
        ],
      },
      {
        node: 'rest',
        edges: ['planner-rest'],
        log: [
          ['tool:rest', 'GET /jobs/posting-run/logs?tail=200'],
          ['tool:rest', 'found: FK violation on POSTING_ITEM.batch_id'],
        ],
      },
      {
        node: 'db',
        edges: ['planner-db'],
        log: [
          ['tool:sql', "SELECT count(*) FROM dlq WHERE job = 'posting-run'"],
          ['tool:sql', '1 842 rows quarantined'],
        ],
      },
      {
        node: 'validator',
        edges: ['planner-validator'],
        log: [['tool:policy', 'replay is idempotent · safe to requeue']],
      },
      {
        node: 'reviewer',
        edges: ['rest-reviewer', 'db-reviewer', 'validator-reviewer'],
        log: [['reviewer', 'fix approved → migrate schema, then requeue DLQ']],
      },
    ],
    result: [['result', 're-run green · 1 842 records replayed']],
  },
  irba: {
    steps: [
      { node: 'request', log: [['request', 'alternative IRBA reporting with adjusted risk weights']] },
      {
        node: 'planner',
        edges: ['request-planner'],
        log: [['planner', 'scope FlexFeature flag irba-alt-weights → sandbox']],
      },
      {
        node: 'rest',
        edges: ['planner-rest'],
        log: [['tool:rest', 'PUT /features/irba-alt-weights { scope: "sandbox" }']],
      },
      {
        node: 'db',
        edges: ['planner-db'],
        log: [
          ['tool:sql', 'aggregating 4 dimensions × 2.1 M positions…'],
          ['tool:sql', 'materialized view refreshed in 38 s (mock)'],
        ],
      },
      {
        node: 'validator',
        edges: ['planner-validator'],
        log: [['tool:diff', 'variant vs. baseline: ΔRWA −3.4 % · deterministic']],
      },
      {
        node: 'reviewer',
        edges: ['rest-reviewer', 'db-reviewer', 'validator-reviewer'],
        log: [['reviewer', 'calculations reproducible · sign-off']],
      },
    ],
    result: [['result', 'report variant published to sandbox']],
  },
};

const tagColors: Record<string, string> = {
  request: 'text-sky-400',
  alert: 'text-amber-400',
  planner: 'text-cyan-400',
  reviewer: 'text-emerald-400',
  result: 'text-emerald-300 font-semibold',
};

const toolColor = 'text-violet-400';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function initAgentPlayground(root: HTMLElement): void {
  const svg = root.querySelector<SVGSVGElement>('svg');
  const logEl = root.querySelector<HTMLElement>('[data-log]');
  const runBtn = root.querySelector<HTMLButtonElement>('[data-run]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-reset]');
  const statusEl = root.querySelector<HTMLElement>('[data-status]');
  const scenarioBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-scenario]')];
  if (!svg || !logEl || !runBtn || !resetBtn || !statusEl) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let selected = 'onboarding';
  let runId = 0;
  let running = false;

  const nodeEl = (id: string) => svg.querySelector<SVGGElement>(`[data-node="${id}"]`);
  const edgeEl = (id: string) => svg.querySelector<SVGPathElement>(`[data-edge="${id}"]`);

  function setStatus(state: 'idle' | 'running' | 'done') {
    statusEl!.textContent = statusEl!.dataset[state] ?? state;
    statusEl!.className =
      'rounded-full border px-2.5 py-0.5 font-mono text-xs ' +
      (state === 'running'
        ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300'
        : state === 'done'
          ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
          : 'border-zinc-600 bg-zinc-800/60 text-zinc-400');
  }

  function clearGraph() {
    svg!.querySelectorAll('.is-active, .is-done').forEach((el) => el.classList.remove('is-active', 'is-done'));
    svg!.querySelectorAll('[data-pulse]').forEach((el) => el.remove());
  }

  function appendLog([tag, text]: LogLine) {
    const line = document.createElement('div');
    line.className = 'flex gap-2 py-0.5';
    const tagSpan = document.createElement('span');
    const color = tagColors[tag] ?? toolColor;
    tagSpan.className = `shrink-0 ${color}`;
    tagSpan.textContent = `[${tag}]`;
    const textSpan = document.createElement('span');
    textSpan.className = 'text-zinc-300';
    textSpan.textContent = text;
    line.append(tagSpan, textSpan);
    logEl!.appendChild(line);
    logEl!.scrollTop = logEl!.scrollHeight;
  }

  function pulse(edge: SVGPathElement, duration: number): Promise<void> {
    edge.classList.add('is-active');
    if (reduced) return Promise.resolve();
    return new Promise((resolve) => {
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', '4');
      dot.setAttribute('fill', '#22d3ee');
      dot.setAttribute('data-pulse', '');
      svg!.appendChild(dot);
      const length = edge.getTotalLength();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / duration, 1);
        const point = edge.getPointAtLength(length * t);
        dot.setAttribute('cx', String(point.x));
        dot.setAttribute('cy', String(point.y));
        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          dot.remove();
          resolve();
        }
      };
      requestAnimationFrame(tick);
    });
  }

  async function run() {
    const id = ++runId;
    const scenario = scenarios[selected];
    if (!scenario) return;
    running = true;
    runBtn!.disabled = true;
    clearGraph();
    logEl!.textContent = '';
    setStatus('running');

    const touched: string[] = [];
    for (const step of scenario.steps) {
      if (id !== runId) return;
      if (step.edges) {
        await Promise.all(step.edges.map((e) => (edgeEl(e) ? pulse(edgeEl(e)!, 650) : Promise.resolve())));
      }
      if (id !== runId) return;
      const node = nodeEl(step.node);
      node?.classList.add('is-active');
      touched.push(step.node);
      for (const line of step.log) {
        appendLog(line);
        await delay(reduced ? 250 : 750);
        if (id !== runId) return;
      }
      node?.classList.remove('is-active');
      node?.classList.add('is-done');
    }
    for (const line of scenario.result) appendLog(line);
    touched.forEach((n) => nodeEl(n)?.classList.add('is-done'));
    setStatus('done');
    running = false;
    runBtn!.disabled = false;
  }

  function reset() {
    runId++;
    running = false;
    clearGraph();
    svg!.querySelectorAll('.pg-edge').forEach((el) => el.classList.remove('is-active'));
    logEl!.textContent = '';
    setStatus('idle');
    runBtn!.disabled = false;
  }

  function selectScenario(btn: HTMLButtonElement) {
    selected = btn.dataset.scenario ?? selected;
    scenarioBtns.forEach((b) => {
      const active = b === btn;
      b.setAttribute('aria-pressed', String(active));
      b.classList.toggle('border-accent-400/60', active);
      b.classList.toggle('bg-accent-400/10', active);
      b.classList.toggle('text-accent-300', active);
      b.classList.toggle('border-zinc-700', !active);
      b.classList.toggle('text-zinc-400', !active);
    });
    reset();
  }

  scenarioBtns.forEach((btn) => btn.addEventListener('click', () => selectScenario(btn)));
  runBtn.addEventListener('click', () => void run());
  resetBtn.addEventListener('click', reset);
  setStatus('idle');

  // Auto-run once when the panel first scrolls into view.
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting && !running) {
        observer.disconnect();
        void run();
      }
    },
    { threshold: 0.35 },
  );
  observer.observe(root);
}
