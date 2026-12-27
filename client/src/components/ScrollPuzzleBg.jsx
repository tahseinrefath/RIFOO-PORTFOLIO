import { useEffect, useRef } from "react";

const EMERALD = "52, 211, 153";
const GOLD = "251, 191, 36";

function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Generates normalized [-1, 1] formation coordinates for N particles
 * across 5 geometric puzzle states:
 * 0: Orbital Ring
 * 1: Hexagonal Lattice
 * 2: Neural Circuit Matrix
 * 3: Diamond Spiral
 * 4: Converging Prism
 */
function buildFormations(count) {
  const orbital = [];
  const hex = [];
  const circuit = [];
  const spiral = [];
  const prism = [];

  // 0: Orbital Ring (3 concentric rings + inner core)
  const rings = [
    { ratio: 0.12, r: 0.22, speed: 1 },
    { ratio: 0.34, r: 0.52, speed: -0.7 },
    { ratio: 0.54, r: 0.86, speed: 0.45 }
  ];
  let assigned = 0;
  rings.forEach((ring, rIdx) => {
    const n =
      rIdx === rings.length - 1
        ? count - assigned
        : Math.max(4, Math.round(count * ring.ratio));
    for (let i = 0; i < n && assigned < count; i += 1) {
      const a = (i / n) * Math.PI * 2 + rIdx * 0.35;
      const wobble = (i % 2 === 0 ? 1 : -1) * 0.04;
      orbital.push({
        x: Math.cos(a) * (ring.r + wobble),
        y: Math.sin(a) * (ring.r + wobble)
      });
      assigned += 1;
    }
  });

  // 1: Hexagonal Lattice (axial coordinates sorted by radius)
  const hexPts = [];
  const range = 6;
  const spacing = 0.22;
  for (let q = -range; q <= range; q += 1) {
    for (let r = -range; r <= range; r += 1) {
      const x = spacing * (Math.sqrt(3) * q + (Math.sqrt(3) / 2) * r);
      const y = spacing * (1.5 * r);
      const dist = Math.hypot(x, y);
      if (dist <= 1.08) {
        hexPts.push({ x, y, dist });
      }
    }
  }
  hexPts.sort((a, b) => a.dist - b.dist);
  for (let i = 0; i < count; i += 1) {
    const pt = hexPts[i % hexPts.length];
    hex.push({ x: pt.x, y: pt.y });
  }

  // 2: Neural Circuit Matrix (staggered bus rows & hub columns)
  const cols = count <= 48 ? 7 : 9;
  const rows = Math.ceil(count / cols);
  for (let i = 0; i < count; i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const nx = cols > 1 ? (col / (cols - 1)) * 1.72 - 0.86 : 0;
    const ny = rows > 1 ? (row / (rows - 1)) * 1.48 - 0.74 : 0;
    const stagger = row % 2 === 1 ? 0.09 : -0.04;
    const busOffset = col % 3 === 1 ? 0.05 : 0;
    circuit.push({
      x: Math.max(-0.96, Math.min(0.96, nx + stagger)),
      y: Math.max(-0.92, Math.min(0.92, ny + busOffset))
    });
  }

  // 3: Diamond Spiral (golden-angle phyllotaxis with 4-fold diamond facet)
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const r = Math.sqrt(t) * 0.94;
    const theta = i * goldenAngle;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    // Slight diamond squircle warp for crisp geometric facets
    const l1 = Math.abs(cos) + Math.abs(sin) || 1;
    const diamondBlend = 0.35;
    const fx = cos * (1 - diamondBlend) + (cos / l1) * diamondBlend;
    const fy = sin * (1 - diamondBlend) + (sin / l1) * diamondBlend;
    spiral.push({
      x: fx * r,
      y: fy * r
    });
  }

  // 4: Converging Prism (nested isometric triangles + radial rays)
  const layers = 4;
  for (let i = 0; i < count; i += 1) {
    const layer = i % layers;
    const layerFrac = (layer + 1) / layers;
    const perLayer = Math.ceil(count / layers);
    const idxInLayer = Math.floor(i / layers);
    const edgeProgress = (idxInLayer / Math.max(1, perLayer)) * 3;
    const side = Math.floor(edgeProgress) % 3;
    const sideT = edgeProgress - Math.floor(edgeProgress);

    const a0 = (side * 2 * Math.PI) / 3 - Math.PI / 2;
    const a1 = (((side + 1) % 3) * 2 * Math.PI) / 3 - Math.PI / 2;
    const radius = 0.2 + layerFrac * 0.76;

    const x0 = Math.cos(a0) * radius;
    const y0 = Math.sin(a0) * radius;
    const x1 = Math.cos(a1) * radius;
    const y1 = Math.sin(a1) * radius;

    prism.push({
      x: x0 + (x1 - x0) * sideT,
      y: y0 + (y1 - y0) * sideT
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
    let count = width < 768 ? 44 : 72;
    let formations = buildFormations(count);

    const createParticles = (n) =>
      Array.from({ length: n }, (_, i) => ({
        x: width * 0.5,
        y: height * 0.5,
        phase: (i * 1.37) % (Math.PI * 2),
        speed: 0.45 + (i % 5) * 0.12,
        size: i % 4 === 0 ? 2.4 : 1.7,
        isGold: i % 3 === 0
      }));

    let particles = createParticles(count);

    const mouse = { x: -9999, y: -9999, active: false };
    let scrollProgress = 0;
    let rafId = 0;

    const updateScrollProgress = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      scrollProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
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

      const nextCount = width < 768 ? 44 : 72;
      if (nextCount !== count) {
        count = nextCount;
        formations = buildFormations(count);
        particles = createParticles(count);
      }
      updateScrollProgress();
    };

    const getTargetForParticle = (index, timeSec) => {
      const scaled = scrollProgress * 4;
      const fIdx = Math.min(3, Math.floor(scaled));
      const frac = smoothstep(scaled - fIdx);

      const a = formations[fIdx][index];
      const b = formations[fIdx + 1][index];

      const nx = a.x + (b.x - a.x) * frac;
      const ny = a.y + (b.y - a.y) * frac;

      // Subtle rotation for Orbital (0) and Spiral (3)
      const rotWeight =
        (fIdx === 0 ? 1 - frac : 0) * 0.12 +
        (fIdx === 2 ? frac : fIdx === 3 ? 1 - frac : 0) * 0.08;
      const angle = timeSec * rotWeight;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const rx = nx * cos - ny * sin;
      const ry = nx * sin + ny * cos;

      const scale = Math.min(width, height) * 0.37;
      const cx = width * 0.5;
      const cy = height * 0.5;

      return {
        x: cx + rx * scale,
        y: cy + ry * scale
      };
    };

    const renderFrame = (nowMs, snapToTarget = false) => {
      const timeSec = reduceMotion ? 0 : nowMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      const repelRadius = width < 768 ? 100 : 145;
      const linkDist = width < 768 ? 105 : 138;
      const linkDistSq = linkDist * linkDist;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const target = getTargetForParticle(i, timeSec);

        const driftX = reduceMotion ? 0 : Math.cos(timeSec * p.speed + p.phase) * 4.5;
        const driftY = reduceMotion ? 0 : Math.sin(timeSec * p.speed + p.phase) * 4.5;

        let tx = target.x + driftX;
        let ty = target.y + driftY;

        if (!reduceMotion && mouse.active) {
          const dx = tx - mouse.x;
          const dy = ty - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.001 && dist < repelRadius) {
            const push = (1 - dist / repelRadius) * 32;
            tx += (dx / dist) * push;
            ty += (dy / dist) * push;
          }
        }

        if (snapToTarget) {
          p.x = tx;
          p.y = ty;
        } else {
          p.x += (tx - p.x) * 0.085;
          p.y += (ty - p.y) * 0.085;
        }
      }

      // Draw connecting lines between nearby nodes
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDistSq) {
            const dist = Math.sqrt(d2);
            const alpha = (1 - dist / linkDist) * 0.2;
            const rgb = a.isGold && b.isGold ? GOLD : EMERALD;
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const rgb = p.isGold ? GOLD : EMERALD;
        ctx.fillStyle = `rgba(${rgb}, 0.58)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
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
    // Initialize particles at their initial formation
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
