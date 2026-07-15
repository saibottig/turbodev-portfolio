/**
 * Decorative Three.js hero background: a slowly rotating particle network
 * evoking distributed systems / node graphs. Purely visual — the page works
 * without it (reduced motion, WebGL failure, or JS disabled).
 */
import * as THREE from 'three';

export function initHeroScene(canvas: HTMLCanvasElement): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return; // no WebGL — keep the static gradient background
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.z = 14;

  const isDark = () => document.documentElement.classList.contains('dark');

  // Node cloud
  const NODE_COUNT = 120;
  const positions = new Float32Array(NODE_COUNT * 3);
  for (let i = 0; i < NODE_COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 24;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }
  const nodeGeometry = new THREE.BufferGeometry();
  nodeGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const nodeMaterial = new THREE.PointsMaterial({
    color: new THREE.Color('#22d3ee'),
    size: 0.09,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
  });
  const nodes = new THREE.Points(nodeGeometry, nodeMaterial);
  scene.add(nodes);

  // Edges between nearby nodes
  const MAX_DIST = 3.4;
  const edgePositions: number[] = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    for (let j = i + 1; j < NODE_COUNT; j++) {
      const dx = positions[i * 3]! - positions[j * 3]!;
      const dy = positions[i * 3 + 1]! - positions[j * 3 + 1]!;
      const dz = positions[i * 3 + 2]! - positions[j * 3 + 2]!;
      if (Math.sqrt(dx * dx + dy * dy + dz * dz) < MAX_DIST) {
        edgePositions.push(
          positions[i * 3]!, positions[i * 3 + 1]!, positions[i * 3 + 2]!,
          positions[j * 3]!, positions[j * 3 + 1]!, positions[j * 3 + 2]!,
        );
      }
    }
  }
  const edgeGeometry = new THREE.BufferGeometry();
  edgeGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(edgePositions), 3));
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: new THREE.Color('#0891b2'),
    transparent: true,
    opacity: 0.16,
  });
  const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
  scene.add(edges);

  const group = new THREE.Group();
  group.add(nodes, edges);
  scene.add(group);

  function applyTheme() {
    const dark = isDark();
    nodeMaterial.opacity = dark ? 0.85 : 0.55;
    edgeMaterial.opacity = dark ? 0.16 : 0.1;
  }
  applyTheme();
  new MutationObserver(applyTheme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });

  function resize() {
    const { clientWidth, clientHeight } = canvas.parentElement ?? canvas;
    renderer.setSize(clientWidth, clientHeight, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // Gentle parallax toward the pointer
  let targetX = 0;
  let targetY = 0;
  window.addEventListener('pointermove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 0.3;
    targetY = (e.clientY / window.innerHeight - 0.5) * 0.2;
  });

  const clock = new THREE.Clock();
  let rafId = 0;
  function animate() {
    rafId = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    group.rotation.y = elapsed * 0.04 + targetX;
    group.rotation.x = Math.sin(elapsed * 0.1) * 0.05 + targetY;
    renderer.render(scene, camera);
  }
  animate();

  // Pause when the hero is off-screen
  new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        if (!rafId) animate();
      } else {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
    { threshold: 0 },
  ).observe(canvas);
}
