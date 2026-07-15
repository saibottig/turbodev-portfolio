/**
 * Per-project Three.js visualization scaffold.
 *
 * Each project page mounts a canvas with a `data-scene` id. The concrete,
 * project-specific scenes are TBD (later iteration) — register them in
 * `sceneBuilders` below. Until then every id falls back to a placeholder
 * wireframe scene so the page structure and loading path are already real.
 */
import * as THREE from 'three';

type SceneBuilder = (scene: THREE.Scene) => (elapsed: number) => void;

const placeholderScene: SceneBuilder = (scene) => {
  const geometry = new THREE.IcosahedronGeometry(2.2, 1);
  const wireframe = new THREE.LineSegments(
    new THREE.WireframeGeometry(geometry),
    new THREE.LineBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.5 }),
  );
  const inner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.4, 0),
    new THREE.MeshBasicMaterial({ color: '#0e7490', wireframe: true, transparent: true, opacity: 0.35 }),
  );
  scene.add(wireframe, inner);
  return (elapsed) => {
    wireframe.rotation.y = elapsed * 0.25;
    wireframe.rotation.x = elapsed * 0.1;
    inner.rotation.y = -elapsed * 0.4;
  };
};

/** Project-specific scenes plug in here (keys = Project.sceneId). */
const sceneBuilders: Record<string, SceneBuilder> = {
  // atruvia: ..., sparda: ..., narravero: ..., check24: ...  (TBD)
};

export function initProjectScene(canvas: HTMLCanvasElement): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = 6;

  const build = sceneBuilders[canvas.dataset.scene ?? ''] ?? placeholderScene;
  const update = build(scene);

  function resize() {
    const { clientWidth, clientHeight } = canvas.parentElement ?? canvas;
    renderer.setSize(clientWidth, clientHeight, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    update(clock.getElapsedTime());
    renderer.render(scene, camera);
  }
  animate();
}
