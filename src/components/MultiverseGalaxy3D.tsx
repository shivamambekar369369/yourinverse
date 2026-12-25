import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ExternalLink, Hand, Maximize2, Minimize2, Minus, Orbit, Plus, RotateCcw, Sparkles } from 'lucide-react';
import { usePortalTransition } from '../context/PortalTransitionContext';
import type { UpcomingProject, URPortal } from '../types/academic';
import {
  classifyTouchGesture,
  dampAlpha,
  getGalaxyCameraPose,
  getPlanetClickAction,
  isPlanetClickGesture,
  shouldEnableGalaxyTouchOrbit,
  stepOrbitInertia,
  type GalaxyTargetItem,
  type TouchGestureKind,
} from '../utils/galaxyInteraction';
import { inferGlowColor } from '../utils/glowStyles';

interface MultiverseGalaxy3DProps {
  portals: URPortal[];
  upcomingProjects: UpcomingProject[];
  selectedId?: string | null;
  onSelectPortal?: (portal: URPortal) => void;
  onSelectUpcoming?: (project: UpcomingProject) => void;
  heightClass?: string;
}

type GalaxyTarget = GalaxyTargetItem;

interface OrbitNodeRecord {
  id: string;
  target: GalaxyTarget;
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  hitMesh: THREE.Mesh;
  radiusA: number;
  radiusB: number;
  baseAngle: number;
  speed: number;
  direction: 1 | -1;
  planeQuat: THREE.Quaternion;
  bobPhase: number;
  bobAmp: number;
  baseScale: number;
}

function createRadialGlowTexture(innerHex: string, midHex: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, innerHex);
    grad.addColorStop(0.28, midHex);
    grad.addColorStop(0.65, 'rgba(0,0,0,0.12)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createStarDiscTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.32, 'rgba(255,255,255,0.72)');
    grad.addColorStop(0.7, 'rgba(255,255,255,0.12)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPortalLabelTexture(name: string, subtitle: string, colorHex: string): THREE.CanvasTexture {
  const width = 320;
  const height = 88;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    // Subtle dark backing rounded plate for legible contrast against stars
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.strokeStyle = `${colorHex}88`;
    ctx.lineWidth = 2;
    const r = 14;
    ctx.beginPath();
    ctx.moveTo(r + 6, 8);
    ctx.lineTo(width - r - 6, 8);
    ctx.quadraticCurveTo(width - 6, 8, width - 6, 8 + r);
    ctx.lineTo(width - 6, height - 8 - r);
    ctx.quadraticCurveTo(width - 6, height - 8, width - r - 6, height - 8);
    ctx.lineTo(r + 6, height - 8);
    ctx.quadraticCurveTo(6, height - 8, 6, height - 8 - r);
    ctx.lineTo(6, 8 + r);
    ctx.quadraticCurveTo(6, 8, r + 6, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.shadowColor = colorHex;
    ctx.shadowBlur = 12;
    ctx.fillStyle = colorHex;
    ctx.font = '700 24px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(name, width / 2, 41);

    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    const shortSub = subtitle.length > 26 ? `${subtitle.slice(0, 24)}…` : subtitle;
    ctx.fillText(shortSub, width / 2, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const rendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

// Well-separated sparse 3D orbital planes & opposite directions so planets never clump or orbit uniformly
const SPARSE_3D_ORBITS: Array<{
  radiusA: number;
  radiusB: number;
  tiltX: number;
  tiltZ: number;
  yaw: number;
  baseAngle: number;
  direction: 1 | -1;
  speed: number;
  bobAmp: number;
}> = [
  { radiusA: 6.4, radiusB: 5.5, tiltX: 0.42, tiltZ: -0.26, yaw: 0.2, baseAngle: 0.4, direction: 1, speed: 0.11, bobAmp: 0.35 },
  { radiusA: 8.1, radiusB: 7.0, tiltX: -0.58, tiltZ: 0.34, yaw: 1.1, baseAngle: 2.3, direction: -1, speed: 0.095, bobAmp: 0.45 },
  { radiusA: 9.8, radiusB: 8.4, tiltX: 0.72, tiltZ: 0.45, yaw: 2.4, baseAngle: 4.1, direction: 1, speed: 0.085, bobAmp: 0.5 },
  { radiusA: 11.4, radiusB: 9.8, tiltX: -0.35, tiltZ: -0.68, yaw: 0.9, baseAngle: 5.3, direction: -1, speed: 0.075, bobAmp: 0.4 },
  { radiusA: 12.9, radiusB: 11.0, tiltX: 0.88, tiltZ: -0.32, yaw: 3.1, baseAngle: 1.5, direction: 1, speed: 0.068, bobAmp: 0.55 },
  { radiusA: 14.3, radiusB: 12.2, tiltX: -0.78, tiltZ: 0.52, yaw: 4.2, baseAngle: 3.6, direction: -1, speed: 0.062, bobAmp: 0.45 },
  { radiusA: 15.6, radiusB: 13.4, tiltX: 0.28, tiltZ: 0.84, yaw: 5.0, baseAngle: 0.95, direction: 1, speed: 0.056, bobAmp: 0.5 },
  { radiusA: 16.9, radiusB: 14.4, tiltX: -0.95, tiltZ: -0.25, yaw: 2.0, baseAngle: 2.9, direction: -1, speed: 0.052, bobAmp: 0.6 },
  { radiusA: 18.1, radiusB: 15.2, tiltX: 0.52, tiltZ: -0.78, yaw: 3.8, baseAngle: 4.85, direction: 1, speed: 0.048, bobAmp: 0.48 },
  // Outer sparse orbits for upcoming universes & hidden beta portals
  { radiusA: 19.0, radiusB: 15.6, tiltX: -0.45, tiltZ: 0.62, yaw: 1.6, baseAngle: 0.6, direction: -1, speed: 0.036, bobAmp: 0.55 },
  { radiusA: 19.9, radiusB: 16.2, tiltX: 0.68, tiltZ: 0.42, yaw: 4.6, baseAngle: 2.7, direction: 1, speed: 0.032, bobAmp: 0.55 },
  { radiusA: 20.7, radiusB: 16.8, tiltX: -0.64, tiltZ: -0.56, yaw: 2.9, baseAngle: 4.4, direction: -1, speed: 0.029, bobAmp: 0.55 },
  { radiusA: 21.5, radiusB: 17.5, tiltX: 0.36, tiltZ: -0.82, yaw: 5.5, baseAngle: 1.15, direction: 1, speed: 0.026, bobAmp: 0.58 },
  { radiusA: 22.3, radiusB: 18.1, tiltX: -0.52, tiltZ: 0.74, yaw: 0.85, baseAngle: 3.45, direction: -1, speed: 0.024, bobAmp: 0.56 },
  { radiusA: 13.6, radiusB: 11.8, tiltX: 0.94, tiltZ: 0.54, yaw: 1.9, baseAngle: 5.65, direction: 1, speed: 0.044, bobAmp: 0.62 },
  { radiusA: 16.2, radiusB: 13.9, tiltX: -0.86, tiltZ: -0.48, yaw: 3.3, baseAngle: 1.95, direction: -1, speed: 0.041, bobAmp: 0.62 },
];

export const MultiverseGalaxy3D: React.FC<MultiverseGalaxy3DProps> = ({
  portals,
  upcomingProjects,
  selectedId,
  onSelectPortal,
  onSelectUpcoming,
  heightClass = 'h-[500px] sm:h-[560px] lg:h-[620px]',
}) => {
  const { activePortal, launchPortal, handlePortalLinkClick } = usePortalTransition();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const autoRotateRef = useRef<boolean>(true);
  const isSoftwareGlRef = useRef<boolean>(false);
  const launchPortalRef = useRef(launchPortal);
  const activePortalRef = useRef(activePortal);
  launchPortalRef.current = launchPortal;
  activePortalRef.current = activePortal;

  const [hoveredTarget, setHoveredTarget] = useState<GalaxyTarget | null>(null);
  const [activeTarget, setActiveTarget] = useState<GalaxyTarget | null>(() =>
    portals[0] ? { kind: 'portal', item: portals[0] } : null
  );
  const [autoRotate, setAutoRotate] = useState(true);
  const [isMaximized, setIsMaximized] = useState(false);
  const [touchOrbitEnabled, setTouchOrbitEnabled] = useState(false);
  const [isCoarseOrMobile, setIsCoarseOrMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(pointer: coarse), (max-width: 768px)').matches;
  });
  const [contextLost, setContextLost] = useState(false);

  const isMaximizedRef = useRef(isMaximized);
  isMaximizedRef.current = isMaximized;
  const rendererDomRef = useRef<HTMLCanvasElement | null>(null);

  const canOrbit = shouldEnableGalaxyTouchOrbit({
    isMaximized,
    isCoarseOrMobile,
    touchOrbitEnabled,
  });
  const canOrbitRef = useRef(canOrbit);
  canOrbitRef.current = canOrbit;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: coarse), (max-width: 768px)');
    const sync = () => setIsCoarseOrMobile(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    window.addEventListener('resize', sync);
    return () => {
      mq.removeEventListener?.('change', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  useEffect(() => {
    const ctrl = controlsRef.current;
    const dom = rendererDomRef.current;
    if (ctrl) {
      ctrl.enabled = canOrbit;
      ctrl.enableRotate = canOrbit;
      ctrl.enableZoom = canOrbit;
    }
    if (dom) {
      dom.style.touchAction = canOrbit ? 'none' : 'pan-y';
    }
  }, [canOrbit]);

  useEffect(() => {
    if (!isMaximized) {
      setTouchOrbitEnabled(false);
    }
  }, [isMaximized]);

  useEffect(() => {
    const root = document.documentElement;
    if (isMaximized) {
      root.dataset.galaxyMaximized = 'true';
    } else {
      delete root.dataset.galaxyMaximized;
    }
    return () => {
      delete root.dataset.galaxyMaximized;
    };
  }, [isMaximized]);

  useEffect(() => {
    if (!isMaximized) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !activePortalRef.current) {
        setIsMaximized(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMaximized]);

  useEffect(() => {
    if (!selectedId) return;
    const p = portals.find((item) => item.id === selectedId);
    if (p) {
      setActiveTarget({ kind: 'portal', item: p });
      return;
    }
    const u = upcomingProjects.find((item) => item.id === selectedId);
    if (u) {
      setActiveTarget({ kind: 'upcoming', item: u });
    }
  }, [selectedId, portals, upcomingProjects]);

  const onSelectPortalRef = useRef(onSelectPortal);
  const onSelectUpcomingRef = useRef(onSelectUpcoming);
  onSelectPortalRef.current = onSelectPortal;
  onSelectUpcomingRef.current = onSelectUpcoming;

  const sceneSignature = useMemo(
    () =>
      [
        ...portals.map((p) => `${p.id}:${p.name}:${p.accentColor}`),
        ...upcomingProjects.map((u) => `${u.id}:${u.name}:${u.accentColor}`),
      ].join('|'),
    [portals, upcomingProjects]
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    const isSoftwareGl = probeGl ? detectSoftwareGl(probeGl) : false;
    isSoftwareGlRef.current = isSoftwareGl;
    if (isSoftwareGl) {
      autoRotateRef.current = false;
      setAutoRotate(false);
    }

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    rendererDomRef.current = renderer.domElement;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.FogExp2(0x000000, 0.0085);

    const initialPose = getGalaxyCameraPose(false);
    const camera = new THREE.PerspectiveCamera(initialPose.fov, width / height, 0.1, 240);
    camera.position.set(initialPose.x, initialPose.y, initialPose.z);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enabled = canOrbitRef.current;
    controls.enableRotate = canOrbitRef.current;
    controls.enableZoom = canOrbitRef.current;
    controls.minDistance = 10;
    controls.maxDistance = 56;
    controls.minPolarAngle = 0.15;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 0.32;
    controls.target.set(0, 0, 0);
    controls.update();
    // Override OrbitControls' forced `touch-action: none` so embedded mobile swipes scroll the page naturally
    renderer.domElement.style.touchAction = canOrbitRef.current ? 'none' : 'pan-y';
    controlsRef.current = controls;

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const starDiscTex = createStarDiscTexture();
    const violetNebulaTex = createRadialGlowTexture('rgba(233,213,255,1)', 'rgba(168,85,247,0.52)');
    const pinkNebulaTex = createRadialGlowTexture('rgba(251,207,232,0.85)', 'rgba(244,114,182,0.34)');
    const blueNebulaTex = createRadialGlowTexture('rgba(186,230,253,0.85)', 'rgba(56,189,248,0.3)');
    textures.push(starDiscTex, violetNebulaTex, pinkNebulaTex, blueNebulaTex);

    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    const corePoint = new THREE.PointLight(0xa855f7, 3.0, 52, 1.3);
    corePoint.position.set(0, 0, 0);
    const rimLightA = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLightA.position.set(18, 14, 12);
    const rimLightB = new THREE.DirectionalLight(0xc084fc, 0.85);
    rimLightB.position.set(-16, -8, -14);
    scene.add(ambient, corePoint, rimLightA, rimLightB);

    const galaxyGroup = new THREE.Group();
    scene.add(galaxyGroup);

    // 1. Volumetric 3D Spiral Galaxy + Violet Nebular Core Dust
    const starCount = isSoftwareGl ? 1900 : 3800;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const paletteHex = [
      '#ffffff',
      '#38bdf8',
      '#f9a8d4',
      '#fb923c',
      '#c084fc',
      '#34d399',
      '#facc15',
      '#e6d5b8',
      '#f87171',
      '#f43f8e',
      '#22d3ee',
    ];
    const paletteColors = paletteHex.map((hex) => new THREE.Color(hex));
    const coreViolet = new THREE.Color('#d8b4fe');

    const branches = 5;
    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      const radius = Math.pow(Math.random(), 1.15) * 26 + 0.6;
      const spinAngle = radius * 0.36;
      const branchAngle = ((i % branches) / branches) * Math.PI * 2;

      const spread = 0.75 + radius * 0.095;
      const randomX = (Math.random() - 0.5) * spread * 1.4;
      const randomY = (Math.random() - 0.5) * (1.8 + radius * 0.28);
      const randomZ = (Math.random() - 0.5) * spread * 1.4;

      positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
      positions[i3 + 1] = randomY;
      positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

      const chosen = paletteColors[i % paletteColors.length];
      const mixFactor = Math.min(1, radius / 11);
      const starColor = coreViolet.clone().lerp(chosen, mixFactor);
      colors[i3] = starColor.r;
      colors[i3 + 1] = starColor.g;
      colors[i3 + 2] = starColor.b;
    }

    const galaxyGeo = new THREE.BufferGeometry();
    galaxyGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    galaxyGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const galaxyMat = new THREE.PointsMaterial({
      size: 0.26,
      map: starDiscTex,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
    });
    const galaxyPoints = new THREE.Points(galaxyGeo, galaxyMat);
    galaxyGroup.add(galaxyPoints);
    geometries.push(galaxyGeo);
    materials.push(galaxyMat);

    // 2. Deep 3D Surrounding Star Sphere
    const bgCount = isSoftwareGl ? 650 : 1400;
    const bgPos = new Float32Array(bgCount * 3);
    for (let i = 0; i < bgCount; i++) {
      const i3 = i * 3;
      const r = 38 + Math.random() * 52;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      bgPos[i3] = r * Math.sin(phi) * Math.cos(theta);
      bgPos[i3 + 1] = r * Math.cos(phi);
      bgPos[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const bgGeo = new THREE.BufferGeometry();
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
    const bgMat = new THREE.PointsMaterial({
      size: 0.2,
      color: 0xffffff,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const bgStars = new THREE.Points(bgGeo, bgMat);
    scene.add(bgStars);
    geometries.push(bgGeo);
    materials.push(bgMat);

    // 3. Central Violet Nebular Core + Interactive Hit Sphere
    const centerGroup = new THREE.Group();
    const coreSphereGeo = new THREE.SphereGeometry(1.15, 28, 28);
    const coreSphereMat = new THREE.MeshBasicMaterial({ color: 0xe9d5ff });
    const coreMesh = new THREE.Mesh(coreSphereGeo, coreSphereMat);

    const haloSpriteMat = new THREE.SpriteMaterial({
      map: violetNebulaTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloSprite = new THREE.Sprite(haloSpriteMat);
    haloSprite.scale.set(8.8, 8.8, 1);

    // Nebula cloud wisps in violet/pink/blue
    const wispData: Array<{ tex: THREE.Texture; pos: [number, number, number]; scale: number }> = [
      { tex: violetNebulaTex, pos: [1.8, 0.7, -1.2], scale: 6.2 },
      { tex: pinkNebulaTex, pos: [-2.1, -0.6, 1.1], scale: 5.8 },
      { tex: blueNebulaTex, pos: [0.6, -0.9, 2.0], scale: 5.4 },
    ];
    wispData.forEach((w) => {
      const m = new THREE.SpriteMaterial({
        map: w.tex,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const s = new THREE.Sprite(m);
      s.position.set(w.pos[0], w.pos[1], w.pos[2]);
      s.scale.set(w.scale, w.scale, 1);
      centerGroup.add(s);
      materials.push(m);
    });

    const coreRingGeo = new THREE.TorusGeometry(2.25, 0.036, 12, 64);
    const coreRingMatA = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.78,
    });
    const coreRingMatB = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.62,
    });
    const coreRingA = new THREE.Mesh(coreRingGeo, coreRingMatA);
    coreRingA.rotation.x = Math.PI * 0.42;
    const coreRingB = new THREE.Mesh(coreRingGeo, coreRingMatB);
    coreRingB.rotation.x = -Math.PI * 0.35;
    coreRingB.rotation.y = Math.PI * 0.3;

    centerGroup.add(coreMesh, haloSprite, coreRingA, coreRingB);
    galaxyGroup.add(centerGroup);
    geometries.push(coreSphereGeo, coreRingGeo);
    materials.push(coreSphereMat, haloSpriteMat, coreRingMatA, coreRingMatB);

    // 4. Sparse Multi-Directional 3D Floating Universe Nodes (with floating 3D nameplates)
    const hitObjects: THREE.Object3D[] = [];
    const orbitRecords: OrbitNodeRecord[] = [];
    const sharedSphereGeo = new THREE.SphereGeometry(0.56, 24, 24);
    const sharedUpcomingGeo = new THREE.OctahedronGeometry(0.5, 1);
    const sharedHiddenGeo = new THREE.IcosahedronGeometry(0.58, 0);
    const sharedRingGeo = new THREE.TorusGeometry(0.92, 0.03, 10, 48);
    const sharedHitGeo = new THREE.SphereGeometry(1.65, 12, 12);
    geometries.push(sharedSphereGeo, sharedUpcomingGeo, sharedHiddenGeo, sharedRingGeo, sharedHitGeo);

    const _euler = new THREE.Euler();
    const _trackVec = new THREE.Vector3();

    const addOrbitNode = (
      target: GalaxyTarget,
      orbitIdx: number,
      nodeMode: 'portal' | 'upcoming'
    ) => {
      const item = target.item;
      const glow = inferGlowColor(item.glowTheme, item.accentColor);
      const nodeHex = glow.hex;
      const isUpcoming = nodeMode === 'upcoming';
      const isHidden = false;
      const spec = SPARSE_3D_ORBITS[orbitIdx % SPARSE_3D_ORBITS.length];
      const planeQuat = new THREE.Quaternion().setFromEuler(
        _euler.set(spec.tiltX, spec.yaw, spec.tiltZ, 'XYZ')
      );

      // Subtle 3D tilted orbit trajectory
      const trackPoints: THREE.Vector3[] = [];
      const segments = 76;
      for (let s = 0; s <= segments; s++) {
        const theta = (s / segments) * Math.PI * 2;
        _trackVec
          .set(Math.cos(theta) * spec.radiusA, 0, Math.sin(theta) * spec.radiusB)
          .applyQuaternion(planeQuat);
        trackPoints.push(_trackVec.clone());
      }
      const trackGeo = new THREE.BufferGeometry().setFromPoints(trackPoints);
      const trackMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(nodeHex),
        transparent: true,
        opacity: isHidden ? 0.24 : isUpcoming ? 0.08 : 0.14,
      });
      const trackLine = new THREE.Line(trackGeo, trackMat);
      galaxyGroup.add(trackLine);
      geometries.push(trackGeo);
      materials.push(trackMat);

      // Floating Planet Group
      const nodeGroup = new THREE.Group();
      const sphereMat = isHidden
        ? new THREE.MeshStandardMaterial({
            color: new THREE.Color(nodeHex),
            emissive: new THREE.Color(nodeHex),
            emissiveIntensity: 1.05,
            roughness: 0.28,
            metalness: 0.35,
            wireframe: true,
          })
        : isUpcoming
          ? new THREE.MeshBasicMaterial({
              color: new THREE.Color(nodeHex),
              wireframe: true,
              transparent: true,
              opacity: 0.88,
            })
          : new THREE.MeshStandardMaterial({
              color: new THREE.Color(nodeHex),
              emissive: new THREE.Color(nodeHex),
              emissiveIntensity: 0.9,
              roughness: 0.22,
              metalness: 0.18,
            });

      const orbMesh = new THREE.Mesh(
        isHidden ? sharedHiddenGeo : isUpcoming ? sharedUpcomingGeo : sharedSphereGeo,
        sphereMat
      );

      const nodeRingMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(nodeHex),
        transparent: true,
        opacity: isHidden ? 0.88 : isUpcoming ? 0.45 : 0.72,
      });
      const nodeRing = new THREE.Mesh(sharedRingGeo, nodeRingMat);
      nodeRing.rotation.x = Math.PI * 0.36;
      nodeRing.rotation.y = orbitIdx * 0.5;

      const nodeGlowTex = createRadialGlowTexture('#ffffff', `${nodeHex}cc`);
      textures.push(nodeGlowTex);
      const glowSpriteMat = new THREE.SpriteMaterial({
        map: nodeGlowTex,
        transparent: true,
        opacity: isHidden ? 0.95 : isUpcoming ? 0.62 : 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const glowSprite = new THREE.Sprite(glowSpriteMat);
      glowSprite.scale.set(isHidden ? 3.1 : 2.8, isHidden ? 3.1 : 2.8, 1);

      // Floating 3D Website Label Sprite
      const subText =
        target.kind === 'portal' ? target.item.subtitle : target.item.eta;
      const labelTex = createPortalLabelTexture(item.name, subText, nodeHex);
      textures.push(labelTex);
      const labelMat = new THREE.SpriteMaterial({
        map: labelTex,
        transparent: true,
        depthWrite: false,
      });
      const labelSprite = new THREE.Sprite(labelMat);
      labelSprite.position.set(0, -1.25, 0);
      labelSprite.scale.set(3.45, 0.95, 1);
      labelSprite.layers.enable(1);
      labelSprite.userData = { nodeId: item.id };

      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(sharedHitGeo, hitMat);
      hitMesh.layers.set(1);
      hitMesh.userData = { nodeId: item.id };
      hitObjects.push(hitMesh, labelSprite);

      nodeGroup.add(orbMesh, nodeRing, glowSprite, labelSprite, hitMesh);
      galaxyGroup.add(nodeGroup);
      materials.push(sphereMat, nodeRingMat, glowSpriteMat, labelMat, hitMat);

      orbitRecords.push({
        id: item.id,
        target,
        group: nodeGroup,
        coreMesh: orbMesh,
        ringMesh: nodeRing,
        hitMesh,
        radiusA: spec.radiusA,
        radiusB: spec.radiusB,
        baseAngle: spec.baseAngle,
        speed: spec.speed,
        direction: spec.direction,
        planeQuat,
        bobPhase: orbitIdx * 1.1,
        bobAmp: spec.bobAmp,
        baseScale: isUpcoming ? 0.92 : isHidden ? 1.05 : 1,
      });
    };

    portals.forEach((p, idx) => addOrbitNode({ kind: 'portal', item: p }, idx, 'portal'));
    upcomingProjects.forEach((u, idx) =>
      addOrbitNode({ kind: 'upcoming', item: u }, portals.length + idx, 'upcoming')
    );

    // Pre-allocated animation helpers (zero GC inside tick)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2(-99, -99);
    const cursorNdc = { x: 0, y: 0 };
    const _scaleVec = new THREE.Vector3();
    const _orbitPos = new THREE.Vector3();
    const _camOffset = new THREE.Vector3();
    const _spherical = new THREE.Spherical();
    let pointerInside = false;
    let hoveredRecord: OrbitNodeRecord | null = null;
    let lastRaycastMs = 0;

    // Embedded mobile simultaneous scroll + 3D orbit + pinch-zoom state
    let touchGesture: TouchGestureKind = 'undecided';
    let touchStartX = 0;
    let touchStartY = 0;
    let lastTouchX = 0;
    let lastTouchY = 0;
    let lastTouchTime = 0;
    let lastPinchDist = 0;
    let touchDidInteract = false;
    let lastTouchInteractEndMs = 0;
    let orbitDragCount = 0;
    let inertiaVel = { az: 0, pol: 0 };

    const rotateCameraSpherical = (deltaAz: number, deltaPol: number) => {
      _camOffset.copy(camera.position).sub(controls.target);
      _spherical.setFromVector3(_camOffset);
      _spherical.theta += deltaAz;
      _spherical.phi = THREE.MathUtils.clamp(_spherical.phi + deltaPol, 0.15, Math.PI * 0.85);
      _camOffset.setFromSpherical(_spherical);
      camera.position.copy(controls.target).add(_camOffset);
      camera.lookAt(controls.target);
    };

    const zoomCameraSpherical = (factor: number) => {
      _camOffset.copy(camera.position).sub(controls.target);
      const nextLen = THREE.MathUtils.clamp(_camOffset.length() * factor, 10, 56);
      _camOffset.setLength(nextLen);
      camera.position.copy(controls.target).add(_camOffset);
      camera.lookAt(controls.target);
    };

    const findRecordById = (nodeId: string): OrbitNodeRecord | null =>
      orbitRecords.find((r) => r.id === nodeId) || null;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointer.set(nx, ny);
      cursorNdc.x = nx;
      cursorNdc.y = ny;
      pointerInside = true;
    };

    const handlePointerLeave = () => {
      pointerInside = false;
      cursorNdc.x = 0;
      cursorNdc.y = 0;
      if (hoveredRecord) {
        hoveredRecord = null;
        renderer.domElement.style.cursor = 'grab';
        setHoveredTarget(null);
      }
    };

    let downPos = { x: 0, y: 0 };
    let downTarget: EventTarget | null = null;
    const handlePointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
      downTarget = e.target;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (downTarget !== renderer.domElement || e.target !== renderer.domElement) {
        downTarget = null;
        return;
      }
      downTarget = null;

      // Never trigger a planet click redirect immediately after a touch orbit/pinch gesture
      if (performance.now() - lastTouchInteractEndMs < 180) return;
      if (!isPlanetClickGesture(downPos, { x: e.clientX, y: e.clientY }, 6)) return;

      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitObjects, false);
      const portalHit = hits.find((h) => typeof h.object.userData?.nodeId === 'string');
      if (portalHit) {
        const record = findRecordById(portalHit.object.userData.nodeId);
        if (record) {
          setActiveTarget(record.target);
          const action = getPlanetClickAction(record.target);
          if (record.target.kind === 'portal') {
            onSelectPortalRef.current?.(record.target.item);
            if (action.action === 'launch') {
              launchPortalRef.current(action.portal);
            }
          } else if (record.target.kind === 'upcoming') {
            onSelectUpcomingRef.current?.(record.target.item);
          }
        }
      }
    };

    const getPinchDistance = (touches: TouchList): number => {
      const dx = touches[1].clientX - touches[0].clientX;
      const dy = touches[1].clientY - touches[0].clientY;
      return Math.hypot(dx, dy);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (canOrbitRef.current) return;
      // Stop residual momentum immediately on grab
      inertiaVel.az = 0;
      inertiaVel.pol = 0;

      if (e.touches.length === 2) {
        lastPinchDist = getPinchDistance(e.touches);
        touchGesture = 'orbit';
        touchDidInteract = true;
      } else if (e.touches.length === 1) {
        const t = e.touches[0];
        touchStartX = t.clientX;
        touchStartY = t.clientY;
        lastTouchX = t.clientX;
        lastTouchY = t.clientY;
        lastTouchTime = performance.now();
        lastPinchDist = 0;
        touchGesture = 'undecided';
        touchDidInteract = false;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (canOrbitRef.current) return;

      if (e.touches.length === 2) {
        const dist = getPinchDistance(e.touches);
        if (lastPinchDist > 8 && dist > 8) {
          const factor = THREE.MathUtils.clamp(lastPinchDist / dist, 0.82, 1.22);
          zoomCameraSpherical(factor);
        }
        lastPinchDist = dist;
        touchGesture = 'orbit';
        touchDidInteract = true;
        if (e.cancelable) e.preventDefault();
        return;
      }

      if (e.touches.length !== 1) return;
      if (touchGesture === 'scroll') return;

      const t = e.touches[0];
      if (touchGesture === 'undecided') {
        const nextGesture = classifyTouchGesture(t.clientX - touchStartX, t.clientY - touchStartY, 8);
        if (nextGesture === 'undecided') return;
        touchGesture = nextGesture;
        if (nextGesture === 'scroll') return;
        touchDidInteract = true;
        lastTouchX = t.clientX;
        lastTouchY = t.clientY;
        lastTouchTime = performance.now();
        return;
      }

      // Locked into smooth 3D orbit — prevent horizontal browser navigation drift
      if (e.cancelable) e.preventDefault();
      const now = performance.now();
      const dtMs = Math.max(now - lastTouchTime, 4);
      const dx = t.clientX - lastTouchX;
      const dy = t.clientY - lastTouchY;
      const rotScale = 0.0068;
      const deltaAz = -dx * rotScale;
      const deltaPol = -dy * rotScale;

      rotateCameraSpherical(deltaAz, deltaPol);
      inertiaVel.az = THREE.MathUtils.clamp((deltaAz / dtMs) * 1000, -5.5, 5.5);
      inertiaVel.pol = THREE.MathUtils.clamp((deltaPol / dtMs) * 1000, -4.0, 4.0);
      lastTouchX = t.clientX;
      lastTouchY = t.clientY;
      lastTouchTime = now;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchDidInteract && e.touches.length === 0) {
        lastTouchInteractEndMs = performance.now();
        orbitDragCount += 1;
        renderer.domElement.dataset.orbitMoves = String(orbitDragCount);
        _camOffset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_camOffset);
        renderer.domElement.dataset.orbitAzimuth = _spherical.theta.toFixed(3);
      }

      if (e.touches.length === 1) {
        const t = e.touches[0];
        lastTouchX = t.clientX;
        lastTouchY = t.clientY;
        lastTouchTime = performance.now();
        lastPinchDist = 0;
      } else if (e.touches.length === 0) {
        touchGesture = 'undecided';
        lastPinchDist = 0;
        touchDidInteract = false;
      }
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.dataset.orbitMoves = '0';
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('touchstart', handleTouchStart, { passive: true });
    renderer.domElement.addEventListener('touchmove', handleTouchMove, { passive: false });
    renderer.domElement.addEventListener('touchend', handleTouchEnd, { passive: true });
    renderer.domElement.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 280);
      const h = Math.max(entry.contentRect.height, 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let disposed = false;
    const startTimeMs = performance.now();
    let lastFrameMs = startTimeMs;

    const afterDraw = (cb: () => void) => {
      const glCtx = renderer.getContext();
      if ('fenceSync' in glCtx && typeof (glCtx as WebGL2RenderingContext).fenceSync === 'function') {
        const gl2 = glCtx as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          const check = () => {
            if (disposed) {
              gl2.deleteSync(sync);
              return;
            }
            const status = gl2.clientWaitSync(sync, 0, 0);
            if (status === gl2.TIMEOUT_EXPIRED) {
              rafId = requestAnimationFrame(check);
            } else {
              gl2.deleteSync(sync);
              cb();
            }
          };
          rafId = requestAnimationFrame(check);
          return;
        }
      }
      rafId = requestAnimationFrame(cb);
    };

    const updateOrbits = (elapsed: number, scaleAlpha: number, glowAlpha: number) => {
      for (let i = 0; i < orbitRecords.length; i++) {
        const rec = orbitRecords[i];
        const angle = rec.baseAngle + elapsed * rec.speed * rec.direction;
        _orbitPos
          .set(
            Math.cos(angle) * rec.radiusA,
            Math.sin(elapsed * 0.42 + rec.bobPhase) * rec.bobAmp,
            Math.sin(angle) * rec.radiusB
          )
          .applyQuaternion(rec.planeQuat);
        rec.group.position.copy(_orbitPos);
        rec.coreMesh.rotation.y = elapsed * 0.45 * rec.direction + i;
        rec.ringMesh.rotation.z = elapsed * 0.35 * -rec.direction + i;

        const isHovered = hoveredRecord?.id === rec.id;
        const targetScale = isHovered ? rec.baseScale * 1.32 : rec.baseScale;
        _scaleVec.set(targetScale, targetScale, targetScale);
        rec.group.scale.lerp(_scaleVec, scaleAlpha);
        const coreMat = rec.coreMesh.material;
        if (coreMat instanceof THREE.MeshStandardMaterial) {
          const desiredEmissive = isHovered ? 1.55 : 0.9;
          coreMat.emissiveIntensity += (desiredEmissive - coreMat.emissiveIntensity) * glowAlpha;
        }
        const ringMat = rec.ringMesh.material;
        if (ringMat instanceof THREE.MeshBasicMaterial) {
          const baseRingOpacity = rec.target.kind === 'upcoming' ? 0.45 : 0.72;
          const desiredOpacity = isHovered ? 1.0 : baseRingOpacity;
          ringMat.opacity += (desiredOpacity - ringMat.opacity) * glowAlpha;
        }
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(Math.max((now - lastFrameMs) * 0.001, 0), 0.05);
      lastFrameMs = now;
      const elapsed = (now - startTimeMs) * 0.001;

      // Refresh-rate independent exponential smoothing (identical feel at 60Hz and 120Hz)
      const tiltAlpha = dampAlpha(3.8, dt);
      const scaleAlpha = dampAlpha(10.5, dt);
      const glowAlpha = dampAlpha(12.0, dt);

      const targetRotX = cursorNdc.y * 0.08;
      const targetRotZ = -cursorNdc.x * 0.06;
      galaxyGroup.rotation.x += (targetRotX - galaxyGroup.rotation.x) * tiltAlpha;
      galaxyGroup.rotation.z += (targetRotZ - galaxyGroup.rotation.z) * tiltAlpha;

      galaxyPoints.rotation.y = elapsed * 0.022;
      coreRingA.rotation.z = elapsed * 0.34;
      coreRingB.rotation.z = -elapsed * 0.26;

      // Subtle breathing nebula core pulse
      const corePulse = 1 + Math.sin(elapsed * 1.15) * 0.055;
      haloSprite.scale.set(8.8 * corePulse, 8.8 * corePulse, 1);
      haloSpriteMat.opacity = 0.88 + Math.sin(elapsed * 1.15) * 0.08;

      updateOrbits(elapsed, scaleAlpha, glowAlpha);

      if (pointerInside && now - lastRaycastMs > 42) {
        lastRaycastMs = now;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitObjects, false);

        const portalHit = hits.find((h) => typeof h.object.userData?.nodeId === 'string');
        const nextHit = portalHit ? findRecordById(portalHit.object.userData.nodeId) : null;
        if (nextHit?.id !== hoveredRecord?.id) {
          hoveredRecord = nextHit;
          renderer.domElement.style.cursor = nextHit ? 'pointer' : 'grab';
          setHoveredTarget(nextHit ? nextHit.target : null);
        }
      }

      if (canOrbitRef.current) {
        controls.autoRotate = autoRotateRef.current;
        controls.update();
      } else {
        if (inertiaVel.az !== 0 || inertiaVel.pol !== 0) {
          rotateCameraSpherical(inertiaVel.az * dt, inertiaVel.pol * dt);
          inertiaVel = stepOrbitInertia(inertiaVel, dt, 5.2);
        } else if (autoRotateRef.current && touchGesture !== 'orbit') {
          rotateCameraSpherical(0.065 * dt, 0);
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      controls.update();
      updateOrbits(0, 1, 1);
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('touchstart', handleTouchStart);
      renderer.domElement.removeEventListener('touchmove', handleTouchMove);
      renderer.domElement.removeEventListener('touchend', handleTouchEnd);
      renderer.domElement.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [sceneSignature, portals, upcomingProjects]);

  const zoomCamera = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target);
    const nextLen = THREE.MathUtils.clamp(offset.length() * factor, 10, 56);
    offset.setLength(nextLen);
    cam.position.copy(ctrl.target).add(offset);
    ctrl.update();
  };

  const resetCamera = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const pose = getGalaxyCameraPose(isMaximizedRef.current);
    cam.position.set(pose.x, pose.y, pose.z);
    ctrl.target.set(0, 0, 0);
    ctrl.update();
  };

  const toggleAutoOrbit = () => {
    const next = !autoRotate;
    autoRotateRef.current = next;
    setAutoRotate(next);
  };

  const toggleMaximize = () => {
    setIsMaximized((prev) => !prev);
  };

  const toggleTouchOrbit = () => {
    setTouchOrbitEnabled((prev) => !prev);
  };

  const displayTarget = hoveredTarget || activeTarget;
  const displayGlow = displayTarget
    ? inferGlowColor(displayTarget.item.glowTheme, displayTarget.item.accentColor)
    : inferGlowColor('blue');
  const displayHex =
    displayTarget?.item.id === 'ur-tools' ? '#ef4444' : displayGlow.hex;

  return (
    <div
      data-testid="galaxy-container"
      data-maximized={isMaximized ? 'true' : 'false'}
      data-touch-orbit={canOrbit ? 'enabled' : 'scroll'}
      data-active-planet-id={displayTarget?.item.id ?? ''}
      className={
        isMaximized
          ? 'fixed inset-0 z-[60] w-screen h-screen rounded-none border-0 overflow-hidden bg-black select-none'
          : `relative w-full ${heightClass} rounded-2xl border overflow-hidden bg-black select-none`
      }
      style={isMaximized ? undefined : { borderColor: 'rgba(255,255,255,0.12)' }}
    >
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={mountRef}
        data-testid="multiverse-galaxy-canvas"
        className="absolute inset-0 w-full h-full"
        style={{ touchAction: canOrbit ? 'none' : 'pan-y' }}
      />

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-black text-xs text-white">
          Restoring 3D Galaxy renderer...
        </div>
      )}

      {/* Top HUD Bar */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
        <div
          className="px-2.5 sm:px-3 py-1.5 rounded-lg border text-[10px] sm:text-[11px] font-mono bg-black/85 truncate"
          style={{ borderColor: 'rgba(168, 85, 247, 0.34)', color: 'rgba(255,255,255,0.82)' }}
        >
          <span className="glow-text-violet font-semibold">3D GALAXY</span>
          <span className="hidden sm:inline"> · Drag to orbit · Click any planet to open portal</span>
          <span className="sm:hidden">
            {canOrbit ? ' · Full 3D Orbit' : ' · ↕ scroll · ↔ orbit'}
          </span>
        </div>

        <div className="pointer-events-auto shrink-0 flex items-center gap-1.5">
          {!isMaximized && isCoarseOrMobile && (
            <button
              type="button"
              onClick={toggleTouchOrbit}
              data-testid="galaxy-touch-orbit-toggle"
              aria-pressed={touchOrbitEnabled}
              aria-label={touchOrbitEnabled ? 'Switch to page scroll mode' : 'Enable touch orbit mode'}
              className="inline-flex items-center gap-1 whitespace-nowrap px-2 py-1.5 rounded-lg border text-[10px] font-mono bg-black/85 transition cursor-pointer"
              style={{
                borderColor: touchOrbitEnabled ? 'rgba(52,211,153,0.65)' : 'rgba(255,255,255,0.18)',
                color: touchOrbitEnabled ? '#6ee7b7' : 'rgba(255,255,255,0.82)',
              }}
            >
              {touchOrbitEnabled ? (
                <>
                  <Hand className="w-3.5 h-3.5" />
                  <span>Scroll</span>
                </>
              ) : (
                <>
                  <Orbit className="w-3.5 h-3.5" />
                  <span>Orbit</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={toggleAutoOrbit}
            className="hidden sm:inline-flex whitespace-nowrap px-2.5 py-1.5 rounded-lg border text-[10px] sm:text-[11px] font-mono bg-black/85 hover:bg-neutral-950 transition cursor-pointer"
            style={{
              borderColor: autoRotate ? 'rgba(168,85,247,0.5)' : 'rgba(255,255,255,0.14)',
              color: autoRotate ? '#c084fc' : 'rgba(255,255,255,0.68)',
            }}
          >
            {autoRotate ? 'Auto-Orbit ON' : 'Auto-Orbit OFF'}
          </button>

          <button
            type="button"
            onClick={toggleMaximize}
            data-testid="galaxy-maximize-btn"
            aria-label={isMaximized ? 'Exit fullscreen 3D Galaxy' : 'Maximize 3D Galaxy'}
            aria-pressed={isMaximized}
            title={isMaximized ? 'Exit fullscreen (Esc)' : 'Maximize to full screen'}
            className="inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 rounded-lg border text-[10px] sm:text-[11px] font-mono bg-black/85 hover:bg-neutral-950 transition cursor-pointer"
            style={{
              borderColor: isMaximized ? 'rgba(56,189,248,0.6)' : 'rgba(168,85,247,0.45)',
              color: isMaximized ? '#7dd3fc' : '#e9d5ff',
            }}
          >
            {isMaximized ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Maximize</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Zoom Controls (vertical top-right on mobile so they never overlap bottom dock; horizontal bottom-right on desktop) */}
      <div
        className={`pointer-events-auto absolute top-14 right-3 sm:top-auto sm:bottom-3 shrink-0 inline-flex flex-col sm:flex-row items-center gap-1 p-1 rounded-xl border bg-black/90 ${
          isMaximized ? 'sm:right-3' : 'sm:right-24'
        }`}
        style={{ borderColor: 'rgba(255,255,255,0.16)' }}
      >
        <button
          type="button"
          onClick={() => zoomCamera(0.8)}
          aria-label="Zoom in galaxy"
          className="p-1.5 rounded-lg text-neutral-200 hover:bg-neutral-900 cursor-pointer"
        >
          <Plus className="w-4 h-4 glow-icon-blue" />
        </button>
        <button
          type="button"
          onClick={() => zoomCamera(1.25)}
          aria-label="Zoom out galaxy"
          className="p-1.5 rounded-lg text-neutral-200 hover:bg-neutral-900 cursor-pointer"
        >
          <Minus className="w-4 h-4 glow-icon-pink" />
        </button>
        <button
          type="button"
          onClick={resetCamera}
          aria-label="Reset galaxy view"
          className="p-1.5 rounded-lg text-neutral-200 hover:bg-neutral-900 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 glow-icon-violet" />
        </button>
      </div>

      {/* Bottom Dock */}
      {displayTarget && (
        <div
          className={`pointer-events-none absolute bottom-3 left-3 flex items-end justify-start ${
            isMaximized ? 'right-3 sm:right-36' : 'right-22 sm:right-40'
          }`}
        >
          <div
            className="pointer-events-auto w-full sm:w-auto sm:max-w-md rounded-xl border px-3 sm:px-3.5 py-2 sm:py-2.5 bg-black/90 flex items-center justify-between gap-2 sm:gap-3"
            style={{
              borderColor: displayTarget.item.id === 'ur-tools' ? '#ef4444' : displayGlow.borderRgba,
              boxShadow:
                displayTarget.item.id === 'ur-tools'
                  ? '0 0 24px rgba(239, 68, 68, 0.35)'
                  : `0 0 24px ${displayGlow.shadowRgba}`,
            }}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider min-w-0">
                <Sparkles className={`w-3.5 h-3.5 shrink-0 ${displayGlow.iconClass}`} />
                <span className={`${displayGlow.textClass} truncate`} style={{ color: displayHex }}>
                  {displayTarget.kind === 'portal'
                    ? `${displayTarget.item.dimensionCode} · ${displayTarget.item.category}`
                    : `Upcoming · ${displayTarget.item.eta}`}
                </span>
              </div>
              <p
                className={`font-display text-sm sm:text-base font-bold truncate mt-0.5 ${displayGlow.textClass}`}
                style={{ color: displayHex }}
              >
                {displayTarget.item.name}
              </p>
              <p className="text-[11px] text-neutral-300 truncate">
                {displayTarget.kind === 'portal'
                  ? displayTarget.item.subtitle
                  : displayTarget.item.tagline}
              </p>
            </div>

            {displayTarget.kind === 'portal' ? (
              <a
                href={displayTarget.item.url}
                target="_blank"
                rel="noopener noreferrer"
                data-ur-portal-name={displayTarget.item.name}
                data-ur-portal-color={displayHex}
                onClick={(e) => handlePortalLinkClick(e, displayTarget.item)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold bg-black hover:bg-neutral-950 transition"
                style={{
                  borderColor: displayGlow.borderRgba,
                  color: displayHex,
                }}
              >
                Launch <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <span
                className="shrink-0 font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-lg border"
                style={{
                  borderColor: displayGlow.borderRgba,
                  color: displayHex,
                }}
              >
                {displayTarget.item.eta}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
