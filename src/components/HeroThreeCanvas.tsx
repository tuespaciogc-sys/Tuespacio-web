import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface HeroThreeCanvasProps {
  paused?: boolean;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    const software = /SwiftShader|llvmpipe|Mesa|Software/i.test(renderer);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return software;
  } catch {
    return true;
  }
}

/**
 * Generates a crisp procedural perforated studio-microphone grille texture
 * (metallic weave with micro-apertures and subtle specular depth).
 */
function createGrilleMeshTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (ctx && bCtx) {
    ctx.fillStyle = '#c8c8ce';
    ctx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#ffffff';
    bCtx.fillRect(0, 0, size, size);

    const step = 16;
    for (let y = 0; y < size; y += step) {
      const offset = (Math.floor(y / step) % 2) * (step / 2);
      for (let x = -step; x < size + step; x += step) {
        const cx = x + offset;
        const cy = y + step * 0.5;

        // Dark recessed acoustic aperture
        ctx.beginPath();
        ctx.arc(cx, cy, 4.7, 0, Math.PI * 2);
        ctx.fillStyle = '#0c0c0f';
        ctx.fill();

        // Crisp chrome chamfer rim
        ctx.beginPath();
        ctx.arc(cx - 0.6, cy - 0.6, 5.1, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Matching bump hole
        bCtx.beginPath();
        bCtx.arc(cx, cy, 4.9, 0, Math.PI * 2);
        bCtx.fillStyle = '#181818';
        bCtx.fill();
      }
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 3);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(6, 3);

  return { map, bumpMap };
}

export function HeroThreeCanvas({ paused = false }: HeroThreeCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const initialW = container.clientWidth || window.innerWidth || 1200;
    const initialH = container.clientHeight || window.innerHeight || 720;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(initialW, initialH, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0b0d, 0.036);

    const camera = new THREE.PerspectiveCamera(35, initialW / Math.max(1, initialH), 0.1, 80);
    camera.position.set(0, 0.15, 11.4);

    // Procedural Studio IBL via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.85;

    // 3-Point Monochrome Studio Lighting + Minimal Vivid-Red ON-AIR Edge Kick
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.7);
    keyLight.position.set(6.5, 8.5, 7.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf4f4f5, 1.55);
    rimLight.position.set(-7.5, 4.0, -5.0);
    scene.add(rimLight);

    const crimsonKick = new THREE.PointLight(0xe11d2e, 4.2, 18, 1.6);
    crimsonKick.position.set(2.8, -1.6, 3.0);
    scene.add(crimsonKick);

    // Procedural perforated acoustic grille textures
    const grilleTextures = createGrilleMeshTextures();

    // Shared PBR Materials — Dominant Obsidian Black & Brushed Titanium + Minimal Vivid Red
    const satinObsidianMat = new THREE.MeshStandardMaterial({
      color: 0x111114,
      roughness: 0.36,
      metalness: 0.68,
    });

    const matteBodyMat = new THREE.MeshStandardMaterial({
      color: 0x0c0c0e,
      roughness: 0.56,
      metalness: 0.42,
    });

    const brushedTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0xeaecef,
      roughness: 0.22,
      metalness: 0.92,
    });

    const perforatedGrilleMat = new THREE.MeshStandardMaterial({
      color: 0xdadce0,
      map: grilleTextures.map,
      bumpMap: grilleTextures.bumpMap,
      bumpScale: 0.045,
      roughness: 0.32,
      metalness: 0.86,
    });

    const vividOnAirMat = new THREE.MeshStandardMaterial({
      color: 0xe11d2e,
      roughness: 0.28,
      metalness: 0.2,
      emissive: 0xff2438,
      emissiveIntensity: 1.25,
    });

    const deepCrimsonMat = new THREE.MeshStandardMaterial({
      color: 0x9f1220,
      roughness: 0.45,
      metalness: 0.3,
    });

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [
      satinObsidianMat,
      matteBodyMat,
      brushedTitaniumMat,
      perforatedGrilleMat,
      vividOnAirMat,
      deepCrimsonMat,
    ];

    const segMult = isSoftwareGl ? 0.55 : 1;
    const radSeg = Math.round(64 * segMult);

    // Root Rig for Sculpted Pro Studio Broadcast Microphone (tilted hero silhouette)
    const micRig = new THREE.Group();
    micRig.rotation.set(0.14, -0.52, -0.18);
    scene.add(micRig);

    const micBody = new THREE.Group();
    micBody.rotation.z = -0.26;
    micRig.add(micBody);

    // 1. Turned Satin-Black Condenser/Broadcast Rear Chassis (precision chamfered lathe)
    const chassisProfile = [
      new THREE.Vector2(0.01, -2.35),
      new THREE.Vector2(0.46, -2.35),
      new THREE.Vector2(0.68, -2.18),
      new THREE.Vector2(0.92, -1.85),
      new THREE.Vector2(1.02, -1.45),
      new THREE.Vector2(1.04, -0.04),
      new THREE.Vector2(0.98, 0.04),
      new THREE.Vector2(0.92, 0.04),
    ];
    const chassisGeo = new THREE.LatheGeometry(chassisProfile, radSeg);
    geometriesToDispose.push(chassisGeo);
    micBody.add(new THREE.Mesh(chassisGeo, satinObsidianMat));

    // Machined titanium trim rings on the rear barrel
    const trimRingGeo = new THREE.TorusGeometry(1.035, 0.018, 14, radSeg);
    trimRingGeo.rotateX(Math.PI / 2);
    geometriesToDispose.push(trimRingGeo);
    [-1.42, -0.18].forEach((yPos) => {
      const tr = new THREE.Mesh(trimRingGeo, brushedTitaniumMat);
      tr.position.y = yPos;
      micBody.add(tr);
    });

    // 2. Razor-Thin Glowing Vivid-Red ON-AIR LED Ring (minimal, unmistakable signature)
    const onAirRingGeo = new THREE.TorusGeometry(1.025, 0.028, 16, radSeg);
    onAirRingGeo.rotateX(Math.PI / 2);
    geometriesToDispose.push(onAirRingGeo);
    const onAirRing = new THREE.Mesh(onAirRingGeo, vividOnAirMat);
    onAirRing.position.y = 0.04;
    micBody.add(onAirRing);

    // 3. Perforated Metallic Studio Capsule Dome (with procedural mesh texture)
    const capsuleProfile = [
      new THREE.Vector2(0.94, 0.08),
      new THREE.Vector2(0.97, 1.48),
      new THREE.Vector2(0.92, 1.78),
      new THREE.Vector2(0.75, 2.02),
      new THREE.Vector2(0.42, 2.16),
      new THREE.Vector2(0.01, 2.2),
    ];
    const capsuleGeo = new THREE.LatheGeometry(capsuleProfile, radSeg);
    geometriesToDispose.push(capsuleGeo);
    micBody.add(new THREE.Mesh(capsuleGeo, perforatedGrilleMat));

    // 4. Sculpted Protective Broadcast Cage Ribs (4 sleek anodized vertical bars + crown ring)
    const ribGeo = new THREE.BoxGeometry(0.075, 1.72, 0.095);
    geometriesToDispose.push(ribGeo);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const rib = new THREE.Mesh(ribGeo, satinObsidianMat);
      rib.position.set(Math.cos(a) * 0.96, 1.0, Math.sin(a) * 0.96);
      rib.rotation.y = -a;
      micBody.add(rib);
    }

    const midCageRingGeo = new THREE.TorusGeometry(0.985, 0.028, 14, radSeg);
    midCageRingGeo.rotateX(Math.PI / 2);
    geometriesToDispose.push(midCageRingGeo);
    [0.58, 1.24].forEach((yPos) => {
      const ring = new THREE.Mesh(midCageRingGeo, matteBodyMat);
      ring.position.y = yPos;
      micBody.add(ring);
    });

    const crownGeo = new THREE.TorusGeometry(0.73, 0.032, 14, radSeg);
    crownGeo.rotateX(Math.PI / 2);
    geometriesToDispose.push(crownGeo);
    const crown = new THREE.Mesh(crownGeo, brushedTitaniumMat);
    crown.position.y = 2.02;
    micBody.add(crown);

    // 5. Rear Balanced XLR Connector & Sleek Studio Cable
    const xlrCollarGeo = new THREE.CylinderGeometry(0.28, 0.31, 0.52, Math.round(28 * segMult));
    geometriesToDispose.push(xlrCollarGeo);
    const xlrCollar = new THREE.Mesh(xlrCollarGeo, brushedTitaniumMat);
    xlrCollar.position.y = -2.58;
    micBody.add(xlrCollar);

    const xlrStrainGeo = new THREE.CylinderGeometry(0.19, 0.13, 0.44, Math.round(20 * segMult));
    geometriesToDispose.push(xlrStrainGeo);
    const xlrStrain = new THREE.Mesh(xlrStrainGeo, matteBodyMat);
    xlrStrain.position.y = -3.02;
    micBody.add(xlrStrain);

    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -3.22, 0),
      new THREE.Vector3(-0.18, -3.82, -0.22),
      new THREE.Vector3(-0.98, -4.42, -0.68),
      new THREE.Vector3(-2.3, -4.9, -1.25),
    ]);
    const cableGeo = new THREE.TubeGeometry(cableCurve, Math.round(32 * segMult), 0.055, 10, false);
    geometriesToDispose.push(cableGeo);
    micBody.add(new THREE.Mesh(cableGeo, matteBodyMat));

    // 6. Articulated Broadcast Swivel U-Yoke Mount + Knurled Titanium Thumbscrews
    const yokeGroup = new THREE.Group();
    micRig.add(yokeGroup);

    const yokeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.64, 1.38),
      new THREE.Vector3(0, -1.78, 1.35),
      new THREE.Vector3(0, -2.52, 0.86),
      new THREE.Vector3(0, -2.72, 0),
      new THREE.Vector3(0, -2.52, -0.86),
      new THREE.Vector3(0, -1.78, -1.35),
      new THREE.Vector3(0, -0.64, -1.38),
    ]);
    const yokeGeo = new THREE.TubeGeometry(yokeCurve, Math.round(48 * segMult), 0.092, 12, false);
    geometriesToDispose.push(yokeGeo);
    yokeGroup.add(new THREE.Mesh(yokeGeo, satinObsidianMat));

    const knobGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.22, Math.round(24 * segMult));
    knobGeo.rotateX(Math.PI / 2);
    const washerGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.055, Math.round(24 * segMult));
    washerGeo.rotateX(Math.PI / 2);
    const dotGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.035, 16);
    dotGeo.rotateX(Math.PI / 2);
    geometriesToDispose.push(knobGeo, washerGeo, dotGeo);

    [-1, 1].forEach((side) => {
      const washer = new THREE.Mesh(washerGeo, brushedTitaniumMat);
      washer.position.set(0, -0.64, side * 1.36);
      yokeGroup.add(washer);

      const knob = new THREE.Mesh(knobGeo, matteBodyMat);
      knob.position.set(0, -0.64, side * 1.54);
      yokeGroup.add(knob);

      const capDot = new THREE.Mesh(dotGeo, deepCrimsonMat);
      capDot.position.set(0, -0.64, side * 1.66);
      yokeGroup.add(capDot);
    });

    // Studio Boom Arm Pivot & Angled Extension
    const baseMountGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.48, Math.round(28 * segMult));
    geometriesToDispose.push(baseMountGeo);
    const baseMount = new THREE.Mesh(baseMountGeo, brushedTitaniumMat);
    baseMount.position.set(0, -2.98, 0);
    yokeGroup.add(baseMount);

    const boomGeo = new THREE.CylinderGeometry(0.13, 0.15, 2.8, Math.round(20 * segMult));
    geometriesToDispose.push(boomGeo);
    const boom = new THREE.Mesh(boomGeo, matteBodyMat);
    boom.position.set(0.36, -4.45, 0);
    boom.rotation.z = 0.24;
    yokeGroup.add(boom);

    // 7. Minimalist Concentric Sound-Wave Rings (Crisp White dominant + 1 thin Vivid-Red wave)
    const waveRings: THREE.Mesh[] = [];
    const waveConfigs = [
      { radius: 2.35, tube: 0.016, color: 0xe11d2e, maxOpacity: 0.5 },
      { radius: 3.15, tube: 0.012, color: 0xffffff, maxOpacity: 0.28 },
      { radius: 3.95, tube: 0.01, color: 0xd4d4d8, maxOpacity: 0.18 },
    ];
    waveConfigs.forEach((cfg) => {
      const wGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, Math.round(80 * segMult));
      geometriesToDispose.push(wGeo);
      const wMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        roughness: 0.35,
        metalness: 0.5,
        transparent: true,
        opacity: cfg.maxOpacity,
      });
      materialsToDispose.push(wMat);
      const wMesh = new THREE.Mesh(wGeo, wMat);
      wMesh.position.set(0.28, 0.96, 0);
      wMesh.rotation.set(Math.PI * 0.44, 0.32, 0);
      wMesh.userData.maxOpacity = cfg.maxOpacity;
      micRig.add(wMesh);
      waveRings.push(wMesh);
    });

    // 8. Minimalist Orbiting Monochrome Audio-Equalizer Bars (tiny touch of vivid red)
    const barCount = isSoftwareGl ? 36 : 64;
    const barGeo = new THREE.BoxGeometry(0.036, 0.48, 0.036);
    geometriesToDispose.push(barGeo);
    const barMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.32,
      metalness: 0.6,
    });
    materialsToDispose.push(barMat);

    const spectrumBars = new THREE.InstancedMesh(barGeo, barMat, barCount);
    const dummy = new THREE.Object3D();
    const barColor = new THREE.Color();
    const barBaseAngles = new Float32Array(barCount);
    const barBaseRadii = new Float32Array(barCount);
    const barBaseY = new Float32Array(barCount);

    for (let i = 0; i < barCount; i++) {
      const angle = (i / barCount) * Math.PI * 2;
      const radius = 3.95 + (i % 3) * 0.38;
      const yPos = Math.sin(angle * 2) * 0.55 - 0.15;
      barBaseAngles[i] = angle;
      barBaseRadii[i] = radius;
      barBaseY[i] = yPos;

      dummy.position.set(Math.cos(angle) * radius, yPos, Math.sin(angle) * radius - 1.4);
      dummy.rotation.set(0, -angle, 0);
      dummy.scale.set(1, 0.4 + (i % 4) * 0.2, 1);
      dummy.updateMatrix();
      spectrumBars.setMatrixAt(i, dummy.matrix);

      // Predominantly crisp white & graphite — only 1 in 9 bars gets vivid crimson
      if (i % 9 === 0) {
        barColor.setHex(0xe11d2e);
      } else if (i % 2 === 0) {
        barColor.setHex(0xf4f4f5);
      } else {
        barColor.setHex(0x3f3f46);
      }
      spectrumBars.setColorAt(i, barColor);
    }
    spectrumBars.instanceMatrix.needsUpdate = true;
    if (spectrumBars.instanceColor) spectrumBars.instanceColor.needsUpdate = true;
    spectrumBars.computeBoundingSphere();
    scene.add(spectrumBars);

    // Responsive sizing via ResizeObserver
    const handleResize = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', handleResize);

    // Pre-allocated scalars (zero GC inside frame loop)
    let pointerX = 0;
    let pointerY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let scrollFactor = 0;
    let smoothScroll = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };

    const onScroll = () => {
      const h = container.offsetHeight || 1;
      scrollFactor = Math.min(1, Math.max(0, window.scrollY / h));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });

    const gl = renderer.getContext();
    let sync: WebGLSync | null = null;
    let rafId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(cb);
        return;
      }
      if (gl instanceof WebGL2RenderingContext) {
        if (sync) {
          gl.deleteSync(sync);
          sync = null;
        }
        sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          if (sync && gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.UNSIGNALED) {
            rafId = requestAnimationFrame(poll);
          } else {
            if (sync) {
              gl.deleteSync(sync);
              sync = null;
            }
            rafId = requestAnimationFrame(cb);
          }
        };
        rafId = requestAnimationFrame(poll);
      } else {
        rafId = requestAnimationFrame(cb);
      }
    };

    let elapsed = 0;
    let lastNow = performance.now();

    const renderFrame = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      if (!pausedRef.current && !prefersReduced && !document.hidden) {
        elapsed += dt;
      }

      smoothPtrX = THREE.MathUtils.damp(smoothPtrX, pointerX, 4.2, dt);
      smoothPtrY = THREE.MathUtils.damp(smoothPtrY, pointerY, 4.2, dt);
      smoothScroll = THREE.MathUtils.damp(smoothScroll, scrollFactor, 5.0, dt);

      // Refined floating studio microphone motion + smooth interactive rotation
      micRig.rotation.y = -0.5 + Math.sin(elapsed * 0.36) * 0.36 + smoothPtrX * 0.36;
      micRig.rotation.x = 0.14 + Math.cos(elapsed * 0.28) * 0.07 + smoothPtrY * 0.18;
      micRig.position.y = 0.22 + Math.sin(elapsed * 0.62) * 0.14 - smoothScroll * 0.85;
      micRig.position.z = smoothScroll * 2.2;

      // Subtle living ON-AIR pulse on the thin crimson ring
      vividOnAirMat.emissiveIntensity = 0.95 + Math.sin(elapsed * 2.4) * 0.45;

      // Expanding delicate acoustic halos
      for (let i = 0; i < waveRings.length; i++) {
        const ring = waveRings[i];
        const phase = (elapsed * 0.48 + i * 0.33) % 1;
        ring.scale.setScalar(0.86 + phase * 0.38);
        ring.rotation.z = elapsed * (i % 2 === 0 ? 0.15 : -0.11);
        const mat = ring.material as THREE.MeshStandardMaterial;
        const maxOp = (ring.userData.maxOpacity as number) || 0.28;
        mat.opacity = Math.sin(phase * Math.PI) * maxOp;
      }

      // Organic voice-envelope equalizer orbit
      spectrumBars.rotation.y = elapsed * 0.065 + smoothPtrX * 0.09;
      for (let i = 0; i < barCount; i++) {
        const angle = barBaseAngles[i];
        const radius = barBaseRadii[i];
        const env =
          0.35 +
          Math.abs(Math.sin(elapsed * 2.3 + i * 0.38)) *
            (0.65 + 0.55 * Math.sin(elapsed * 1.1 + i * 0.15));
        dummy.position.set(
          Math.cos(angle) * radius,
          barBaseY[i],
          Math.sin(angle) * radius - 1.4
        );
        dummy.rotation.set(0, -angle, 0);
        dummy.scale.set(1, env, 1);
        dummy.updateMatrix();
        spectrumBars.setMatrixAt(i, dummy.matrix);
      }
      spectrumBars.instanceMatrix.needsUpdate = true;

      camera.position.z = 11.4 - smoothScroll * 1.4;
      camera.lookAt(0, 0.12, 0);

      renderer.render(scene, camera);

      if (!prefersReduced) {
        afterDraw(renderFrame);
      }
    };

    renderFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (sync && gl instanceof WebGL2RenderingContext) {
        gl.deleteSync(sync);
        sync = null;
      }
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);

      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      grilleTextures.map.dispose();
      grilleTextures.bumpMap.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 z-[1] pointer-events-none opacity-80"
    />
  );
}
