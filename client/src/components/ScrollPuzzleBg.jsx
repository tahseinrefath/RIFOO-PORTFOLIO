import { useEffect, useRef } from "react";

const EMERALD = "52, 211, 153";
const GOLD = "251, 191, 36";

function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Generates normalized [-1, 1] 3D formation coordinates (x, y, z) for N particles
 * across 5 geometric puzzle states:
 * 0: 3D Orbital Sphere/Ring
 * 1: 3D Hexagonal Lattice
 * 2: 3D Neural Matrix
 * 3: 3D Spiral Helix
 * 4: 3D Converging Prism
 */
function buildFormations(count) {
  const orbital = [];
  const hex = [];
  const circuit = [];
  const spiral = [];
  const prism = [];

  // 0: 3D Orbital Sphere/Ring (Fibonacci sphere core + 2 tilted 3D orbital rings)
  const coreCount = Math.max(6, Math.round(count * 0.2));
  const ring1Count = Math.max(8, Math.round(count * 0.34));
  const ring2Count = Math.max(1, count - coreCount - ring1Count);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < coreCount; i += 1) {
    const y = 1 - ((i + 0.5) / coreCount) * 2;
    const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * goldenAngle;
    const r = 0.28;
    orbital.push({
      x: Math.cos(theta) * rAtY * r,
      y: y * r,
      z: Math.sin(theta) * rAtY * r
    });
  }

  const pushTiltedRing = (n, radius, tiltX, tiltZ, phaseOffset) => {
    const cosX = Math.cos(tiltX);
    const sinX = Math.sin(tiltX);
    const cosZ = Math.cos(tiltZ);
    const sinZ = Math.sin(tiltZ);
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2 + phaseOffset;
      const wobble = (i % 2 === 0 ? 1 : -1) * 0.035;
      const x0 = Math.cos(a) * (radius + wobble);
      const y0 = Math.sin(a) * (radius + wobble);
      const z0 = (i % 2 === 0 ? 1 : -1) * 0.03;
      // Tilt around X then Z
      const y1 = y0 * cosX - z0 * sinX;
      const z1 = y0 * sinX + z0 * cosX;
      const x2 = x0 * cosZ - y1 * sinZ;
      const y2 = x0 * sinZ + y1 * cosZ;
      orbital.push({ x: x2, y: y2, z: z1 });
    }
  };

  pushTiltedRing(ring1Count, 0.56, 0.95, 0.35, 0.2);
  pushTiltedRing(ring2Count, 0.88, -0.78, -0.42, 0.55);

  // 1: 3D Hexagonal Lattice (3 stacked axial hex crystal planes)
  const hexPts = [];
  const range = 4;
  const spacing = 0.24;
  const zLayers = [-0.46, 0, 0.46];
  zLayers.forEach((zVal, layerIdx) => {
    const layerOffsetX = layerIdx === 1 ? spacing * 0.5 : 0;
    const layerOffsetY = layerIdx === 1 ? spacing * 0.28 : 0;
    for (let q = -range; q <= range; q += 1) {
      for (let r = -range; r <= range; r += 1) {
        const x =
          spacing * (Math.sqrt(3) * q + (Math.sqrt(3) / 2) * r) + layerOffsetX;
        const y = spacing * (1.5 * r) + layerOffsetY;
        const dist2D = Math.hypot(x, y);
        if (dist2D <= 0.96) {
          hexPts.push({
            x,
            y,
            z: zVal,
            dist: Math.hypot(x, y, zVal * 0.85)
          });
        }
      }
    }
  });
  hexPts.sort((a, b) => a.dist - b.dist);
  for (let i = 0; i < count; i += 1) {
    const pt = hexPts[i % hexPts.length];
    hex.push({ x: pt.x, y: pt.y, z: pt.z });
  }

  // 2: 3D Neural Matrix (3D cubic bus grid across X, Y, Z)
  const layers = 3;
  const cols = count <= 48 ? 5 : 6;
  const rows = Math.ceil(count / (cols * layers));
  for (let i = 0; i < count; i += 1) {
    const layer = Math.floor(i / (cols * rows));
    const rem = i % (cols * rows);
    const row = Math.floor(rem / cols);
    const col = rem % cols;

    const nx = cols > 1 ? (col / (cols - 1)) * 1.56 - 0.78 : 0;
    const ny = rows > 1 ? (row / (rows - 1)) * 1.32 - 0.66 : 0;
    const nz = layers > 1 ? (layer / (layers - 1)) * 1.12 - 0.56 : 0;

    const staggerX = (row + layer) % 2 === 1 ? 0.06 : -0.03;
    const busOffsetY = col % 2 === 1 ? 0.04 : -0.02;

    circuit.push({
      x: clamp(nx + staggerX, -0.94, 0.94),
      y: clamp(ny + busOffsetY, -0.9, 0.9),
      z: clamp(nz, -0.75, 0.75)
    });
  }

  // 3: 3D Spiral Helix (intertwined double-helix with central axis)
  const half = Math.ceil(count / 2);
  for (let i = 0; i < count; i += 1) {
    const strand = i % 2;
    const idxInStrand = Math.floor(i / 2);
    const t = half > 1 ? idxInStrand / (half - 1) : 0.5;
    const theta = t * Math.PI * 5 + strand * Math.PI;
    const radius = 0.34 + 0.38 * Math.sin(t * Math.PI);

    spiral.push({
      x: Math.cos(theta) * radius,
      y: (t - 0.5) * 1.62,
      z: Math.sin(theta) * radius
    });
  }

  // 4: 3D Converging Prism (nested 3D triangular prism tunnel converging in Z)
  const prismLayers = 4;
  for (let i = 0; i < count; i += 1) {
    const layer = i % prismLayers;
    const layerFrac = (layer + 1) / prismLayers;
    const perLayer = Math.ceil(count / prismLayers);
    const idxInLayer = Math.floor(i / prismLayers);
    const edgeProgress = (idxInLayer / Math.max(1, perLayer)) * 3;
    const side = Math.floor(edgeProgress) % 3;
    const sideT = edgeProgress - Math.floor(edgeProgress);

    const twist = layer * 0.14;
    const a0 = (side * 2 * Math.PI) / 3 - Math.PI / 2 + twist;
    const a1 = (((side + 1) % 3) * 2 * Math.PI) / 3 - Math.PI / 2 + twist;
    const radius = 0.22 + layerFrac * 0.72;
    const zDepth = (layerFrac - 0.55) * 1.32;

    const x0 = Math.cos(a0) * radius;
    const y0 = Math.sin(a0) * radius;
    const x1 = Math.cos(a1) * radius;
    const y1 = Math.sin(a1) * radius;

    prism.push({
      x: x0 + (x1 - x0) * sideT,
      y: y0 + (y1 - y0) * sideT,
      z: zDepth
    });
  }

  return [orbital, hex, circuit, spiral, prism];
}

export default function ScrollPuzzleBg() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let count = width < 768 ? 42 : 72;
    let formations = buildFormations(count);

    const createParticles = (n) =>
      Array.from({ length: n }, (_, i) => ({
        x: 0,
        y: 0,
        z: 0,
        sx: width * 0.5,
        sy: height * 0.5,
        wz: 0,
        perspScale: 1,
        depthNorm: 0.5,
        phase: (i * 1.37) % (Math.PI * 2),
        speed: 0.45 + (i % 5) * 0.12,
        baseSize: i % 4 === 0 ? 2.6 : 1.85,
        isGold: i % 3 === 0
      }));

    let particles = createParticles(count);

    const mouse = {
      x: -9999,
      y: -9999,
      normX: 0,
      normY: 0,
      smoothNormX: 0,
      smoothNormY: 0,
      active: false
    };
    let scrollProgress = 0;
    let smoothScroll = 0;
    let rafId = 0;

    const updateScrollProgress = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      scrollProgress = clamp(window.scrollY / maxScroll, 0, 1);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nextCount = width < 768 ? 42 : 72;
      if (nextCount !== count) {
        count = nextCount;
        formations = buildFormations(count);
        particles = createParticles(count);
      }
      updateScrollProgress();
    };

    const getFormationTarget = (index, progress) => {
      const scaled = progress * 4;
      const fIdx = Math.min(3, Math.floor(scaled));
      const frac = smoothstep(scaled - fIdx);

      const a = formations[fIdx][index];
      const b = formations[fIdx + 1][index];

      return {
        x: a.x + (b.x - a.x) * frac,
        y: a.y + (b.y - a.y) * frac,
        z: a.z + (b.z - a.z) * frac
      };
    };

    const renderFrame = (nowMs, snapToTarget = false) => {
      const timeSec = reduceMotion ? 0 : nowMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      if (snapToTarget || reduceMotion) {
        smoothScroll = scrollProgress;
        mouse.smoothNormX = 0;
        mouse.smoothNormY = 0;
      } else {
        smoothScroll += (scrollProgress - smoothScroll) * 0.1;
        const targetMX = mouse.active ? mouse.normX : 0;
        const targetMY = mouse.active ? mouse.normY : 0;
        mouse.smoothNormX += (targetMX - mouse.smoothNormX) * 0.06;
        mouse.smoothNormY += (targetMY - mouse.smoothNormY) * 0.06;
      }

      // 3D rotation driven by scroll progress + mouse position + subtle idle spin
      const idleSpinY = reduceMotion ? 0 : timeSec * 0.14;
      const idleTiltX = reduceMotion ? 0 : Math.sin(timeSec * 0.22) * 0.08;
      const rotY = smoothScroll * Math.PI * 1.65 + mouse.smoothNormX * 0.52 + idleSpinY;
      const rotX =
        Math.sin(smoothScroll * Math.PI * 2) * 0.34 -
        mouse.smoothNormY * 0.38 +
        idleTiltX +
        0.18;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const minDim = Math.min(width, height);
      const worldScale = minDim * 0.37;
      const fov = Math.max(420, minDim * 1.12);
      const cx = width * 0.5;
      const cy = height * 0.5;

      const repelRadius = width < 768 ? 100 : 145;
      const linkDist3D = worldScale * 0.62;
      const linkDist3DSq = linkDist3D * linkDist3D;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const target = getFormationTarget(i, smoothScroll);

        const driftX = reduceMotion ? 0 : Math.cos(timeSec * p.speed + p.phase) * 0.022;
        const driftY = reduceMotion ? 0 : Math.sin(timeSec * p.speed + p.phase) * 0.022;
        const driftZ = reduceMotion
          ? 0
          : Math.sin(timeSec * (p.speed * 0.8) + p.phase * 1.3) * 0.022;

        const tx = target.x + driftX;
        const ty = target.y + driftY;
        const tz = target.z + driftZ;

        if (snapToTarget) {
          p.x = tx;
          p.y = ty;
          p.z = tz;
        } else {
          p.x += (tx - p.x) * 0.085;
          p.y += (ty - p.y) * 0.085;
          p.z += (tz - p.z) * 0.085;
        }

        // Rotate in 3D: Y-axis then X-axis
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const wx = x1 * worldScale;
        const wy = y2 * worldScale;
        const wz = z2 * worldScale;

        // Focal-length perspective projection
        const perspScale = fov / Math.max(80, fov + wz);
        let sx = cx + wx * perspScale;
        let sy = cy + wy * perspScale;

        if (!reduceMotion && mouse.active) {
          const dx = sx - mouse.x;
          const dy = sy - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.001 && dist < repelRadius) {
            const push = (1 - dist / repelRadius) * 28 * perspScale;
            sx += (dx / dist) * push;
            sy += (dy / dist) * push;
          }
        }

        p.wx = wx;
        p.wy = wy;
        p.wz = wz;
        p.sx = sx;
        p.sy = sy;
        p.perspScale = perspScale;
        p.depthNorm = clamp((perspScale - 0.68) / 0.72, 0, 1);
      }

      // Draw 3D-depth-modulated connecting lines
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const dx = a.wx - b.wx;
          const dy = a.wy - b.wy;
          const dz = a.wz - b.wz;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < linkDist3DSq) {
            const dist = Math.sqrt(d2);
            const avgDepth = (a.depthNorm + b.depthNorm) * 0.5;
            const alpha = (1 - dist / linkDist3D) * (0.08 + avgDepth * 0.24);
            const rgb = a.isGold && b.isGold ? GOLD : EMERALD;
            ctx.lineWidth = 0.65 + avgDepth * 0.85;
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // Painter's algorithm: sort nodes back-to-front by world Z
      const sorted = particles.slice().sort((a, b) => b.wz - a.wz);

      for (let i = 0; i < sorted.length; i += 1) {
        const p = sorted[i];
        const rgb = p.isGold ? GOLD : EMERALD;
        const radius = clamp(p.baseSize * p.perspScale, 0.8, 5.2);
        const alpha = clamp(0.22 + p.depthNorm * 0.58, 0.18, 0.86);

        if (p.depthNorm > 0.62) {
          ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.18).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, radius * 2.1, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now) => {
      renderFrame(now, false);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      cancelAnimationFrame(rafId);
      if (reduceMotion) {
        renderFrame(0, true);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleScroll = () => {
      updateScrollProgress();
      if (reduceMotion) {
        renderFrame(0, true);
      }
    };

    const handlePointerMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.normX = width > 0 ? (e.clientX / width) * 2 - 1 : 0;
      mouse.normY = height > 0 ? (e.clientY / height) * 2 - 1 : 0;
      mouse.active = true;
    };

    const handlePointerLeave = () => {
      mouse.active = false;
    };

    const handleMotionChange = (e) => {
      reduceMotion = e.matches;
      startLoop();
    };

    resize();
    // Initialize particles at their initial 3D formation
    renderFrame(0, true);
    startLoop();

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="scroll-puzzle-bg"
      aria-hidden="true"
    />
  );
}
