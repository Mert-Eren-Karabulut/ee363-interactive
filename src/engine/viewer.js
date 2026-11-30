import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { THEMES } from './colors.js';

/**
 * Owns the WebGL renderer, camera, touch controls and render loop.
 * Physics convention: +z is "up" on screen.
 */
export class Viewer {
  constructor(container, { theme = 'light' } = {}) {
    this.container = container;
    this.theme = theme;
    this.ticks = new Set();
    this.lineMaterials = new Set();
    this.last = performance.now();
    this.time = 0;

    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, stencil: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.localClippingEnabled = true;
    r.domElement.className = 'gl';
    container.appendChild(r.domElement);

    const l = (this.labelRenderer = new CSS2DRenderer());
    l.domElement.className = 'labels';
    container.appendChild(l.domElement);

    this.scene = new THREE.Scene();
    // soft studio environment so metals (wires, conductors) reflect light instead of looking black
    const pmrem = new THREE.PMREMGenerator(r);
    this.envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envMap;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.01, 500);
    this.camera.up.set(0, 0, 1);
    this.camera.position.set(6, 4.5, 3.5);

    const c = (this.controls = new OrbitControls(this.camera, r.domElement));
    c.enableDamping = true;
    c.dampingFactor = 0.12;
    c.rotateSpeed = 0.9;
    c.zoomSpeed = 0.9;
    c.panSpeed = 0.9;
    c.screenSpacePanning = true;
    c.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    c.minDistance = 0.3;
    c.maxDistance = 120;

    // lighting: soft, works for translucent surfaces and metals
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 1.2));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(5, 3, 8);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.6);
    fill.position.set(-6, -4, 2);
    this.scene.add(fill);

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.setTheme(theme);
    this.home = { position: this.camera.position.clone(), target: new THREE.Vector3() };
    this.camTween = null;

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();

    this._loop = this._loop.bind(this);
    this.running = true;
    r.setAnimationLoop(this._loop);
  }

  setTheme(theme) {
    this.theme = theme;
    this.scene.background = new THREE.Color(THEMES[theme].bg);
  }

  resize() {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = w + 'px';
    this.renderer.domElement.style.height = h + 'px';
    this.labelRenderer.setSize(w, h);
    this.camera.aspect = w / h;
    // keep the horizontal field of view when the view gets tall (portrait iPad)
    const BASE = 40, REF = 1.25;
    const aspect = w / h;
    this.camera.fov = aspect >= REF ? BASE : Math.min(80, (2 * Math.atan(Math.tan((BASE * Math.PI) / 360) * (REF / aspect)) * 180) / Math.PI);
    // keep the scene centre a little below the floating toolbar (top-left of the canvas)
    const TOP = Math.min(64, h * 0.08);
    this.camera.setViewOffset(w, h + TOP, 0, 0, w, h);
    this.camera.updateProjectionMatrix();
    for (const m of this.lineMaterials) m.resolution.set(w, h);
  }

  /** Register a fat-line material so its pixel width follows resizes. */
  trackLineMaterial(m) {
    m.resolution.set(this.container.clientWidth || 1, this.container.clientHeight || 1);
    this.lineMaterials.add(m);
  }

  addTick(fn) {
    this.ticks.add(fn);
    return () => this.ticks.delete(fn);
  }

  /** Set the "home" camera (used by Reset and view presets). radius = scene size. */
  setHome({ position = [6, 4.5, 3.5], target = [0, 0, 0] } = {}) {
    this.home = { position: new THREE.Vector3(...position), target: new THREE.Vector3(...target) };
  }

  /** Smoothly fly the camera. `view` = {position,target} | 'home'|'iso'|'top'|'front'|'side' */
  flyTo(view, duration = 0.7) {
    const h = this.home;
    const dist = h.position.distanceTo(h.target);
    const t = h.target.clone();
    let pos, tgt;
    if (typeof view === 'string') {
      tgt = t;
      const d = dist;
      if (view === 'top') pos = t.clone().add(new THREE.Vector3(0, -0.001 * d, d));
      else if (view === 'front') pos = t.clone().add(new THREE.Vector3(0, -d, 0));
      else if (view === 'side') pos = t.clone().add(new THREE.Vector3(d, 0, 0));
      else pos = h.position.clone();
    } else {
      pos = new THREE.Vector3(...view.position);
      tgt = new THREE.Vector3(...(view.target || [0, 0, 0]));
    }
    if (duration <= 0) {
      this.camera.position.copy(pos);
      this.controls.target.copy(tgt);
      this.controls.update();
      return;
    }
    this.camTween = {
      p0: this.camera.position.clone(), t0: this.controls.target.clone(), p1: pos, t1: tgt, u: 0, dur: duration,
    };
  }

  clearContent() {
    this.ticks.clear();
    for (const m of [...this.lineMaterials]) this.lineMaterials.delete(m);
    disposeTree(this.root);
    this.root.clear();
  }

  _loop() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.time += dt;
    if (this.camTween) {
      const tw = this.camTween;
      tw.u = Math.min(1, tw.u + dt / tw.dur);
      const e = tw.u < 0.5 ? 2 * tw.u * tw.u : 1 - Math.pow(-2 * tw.u + 2, 2) / 2;
      this.camera.position.lerpVectors(tw.p0, tw.p1, e);
      this.controls.target.lerpVectors(tw.t0, tw.t1, e);
      if (tw.u >= 1) this.camTween = null;
    }
    this._occlusion(dt);
    for (const f of this.ticks) {
      try { f(dt, this.time); } catch (err) { console.error(err); this.ticks.delete(f); }
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  }

  /**
   * Labels created with {occlude: true} are hidden while an opaque mesh is between them and the
   * camera (CSS labels are otherwise always drawn on top). Throttled to ~8 checks per second.
   */
  _occlusion(dt) {
    this._occT = (this._occT ?? 0) + dt;
    if (this._occT < 0.12 && !this.camTween) return;
    this._occT = 0;
    const labels = [], occluders = [];
    const visibleChain = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    this.root.traverse((o) => {
      if (o.isCSS2DObject && o.userData.occlude) labels.push(o);
      else if (o.isMesh && !o.isLineSegments2 && !o.isLine2 && !o.userData.noOcclude) {
        const m = o.material;
        if (m && !Array.isArray(m) && m.colorWrite !== false && !m.transparent && (m.opacity ?? 1) > 0.95) occluders.push(o);
      }
    });
    if (!labels.length) return;
    const occ = occluders.filter(visibleChain);
    const ray = this._ray ?? (this._ray = new THREE.Raycaster());
    const cam = this.camera.position;
    const p = new THREE.Vector3(), dir = new THREE.Vector3();
    for (const L of labels) {
      L.getWorldPosition(p);
      dir.copy(p).sub(cam);
      const dist = dir.length();
      dir.normalize();
      ray.set(cam, dir);
      ray.far = dist - 0.02;
      ray.camera = this.camera;
      const ign = L.userData.ignore;
      const hit = ray.intersectObjects(occ, false).find((h) => h.object !== ign && !clippedAway(h));
      L.element.style.visibility = hit ? 'hidden' : '';
    }
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    this.ro.disconnect();
    this.clearContent();
    this.controls.dispose();
    this.envMap?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss?.();
    this.container.innerHTML = '';
  }
}

/** True if the hit point lies in the part of a mesh removed by its clipping planes (k.section). */
function clippedAway(h) {
  const m = h.object.material;
  const planes = m?.clippingPlanes;
  if (!planes?.length) return false;
  const out = planes.map((pl) => pl.distanceToPoint(h.point) < 0);
  return m.clipIntersection ? out.every(Boolean) : out.some(Boolean);
}

export function disposeTree(obj) {
  obj.traverse((o) => {
    if (o.geometry && !o.geometry.userData?.shared) o.geometry.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    if (o.isCSS2DObject && o.element?.parentNode) o.element.parentNode.removeChild(o.element);
  });
}
