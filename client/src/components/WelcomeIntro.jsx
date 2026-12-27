import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const PHI = (1 + Math.sqrt(5)) / 2;

function createIcosahedron() {
  const raw = [
    [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]
  ];
  const vertices = raw.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  });

  const edges = [];
  const adj = Array.from({ length: vertices.length }, () => new Set());
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const d = Math.hypot(
        vertices[i][0] - vertices[j][0],
        vertices[i][1] - vertices[j][1],
        vertices[i][2] - vertices[j][2]
      );
      if (d < 1.2) {
        edges.push([i, j]);
        adj[i].add(j);
        adj[j].add(i);
      }
    }
  }

  const faces = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      if (!adj[i].has(j)) continue;
      for (let k = j + 1; k < vertices.length; k++) {
        if (adj[i].has(k) && adj[j].has(k)) {
          faces.push([i, j, k]);
        }
      }
    }
  }

  return { vertices, edges, faces };
}

function createOctahedron() {
  const vertices = [
    [1, 0, 0], [-1, 0, 0],
    [0, 1, 0], [0, -1, 0],
    [0, 0, 1], [0, 0, -1]
  ];
  const edges = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2]
  ];
  return { vertices, edges };
}

const ICOSAHEDRON = createIcosahedron();
const OCTAHEDRON = createOctahedron();

function rotateXYZ(x, y, z, rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const y1 = y * cx - z * sx;
  const z1 = y * sx + z * cx;

  const cy = Math.cos(ry), sy = Math.sin(ry);
  const x2 = x * cy + z1 * sy;
  const z2 = -x * sy + z1 * cy;

  const cz = Math.cos(rz), sz = Math.sin(rz);
  const x3 = x2 * cz - y1 * sz;
  const y3 = x2 * sz + y1 * cz;

  return [x3, y3, z2];
}

function HolographicCanvas({ exiting, reducedMotion }) {
  const canvasRef = useRef(null);
  const exitingRef = useRef(exiting);
  exitingRef.current = exiting;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const STAR_COUNT = 140;
    const MAX_Z = 950;
    const starColors = [
      "rgba(248, 250, 252, ",
      "rgba(52, 211, 153, ",
      "rgba(251, 191, 36, "
    ];

    const stars = Array.from({ length: STAR_COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * 1800,
      y: (Math.random() - 0.5) * 1100,
      z: 60 + Math.random() * (MAX_Z - 60),
      size: 0.9 + (i % 3) * 0.55,
      color: starColors[i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0]
    }));

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function project(x, y, z, fov, camDist, cx, cy) {
      const depth = fov + z + camDist;
      if (depth <= 10) return null;
      const scale = fov / depth;
      return {
        x: cx + x * scale,
        y: cy + y * scale,
        z,
        scale
      };
    }

    function drawRing(radius, segs, tiltX, tiltZ, spin, colorRgb, fov, camDist, cx, cy, nodeCount) {
      const pts = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2 + spin;
        const lx = Math.cos(a) * radius;
        const lz = Math.sin(a) * radius;
        const [rx, ry, rz] = rotateXYZ(lx, 0, lz, tiltX, 0, tiltZ);
        pts.push(project(rx, ry, rz, fov, camDist, cx, cy));
      }

      for (let i = 0; i < segs; i++) {
        const p1 = pts[i];
        const p2 = pts[(i + 1) % segs];
        if (!p1 || !p2) continue;
        const avgZ = (p1.z + p2.z) * 0.5;
        const depthAlpha = Math.max(0.12, Math.min(0.68, 0.42 - avgZ / (radius * 2.4)));
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(${colorRgb}, ${depthAlpha.toFixed(3)})`;
        ctx.lineWidth = avgZ < 0 ? 1.4 : 0.75;
        ctx.stroke();
      }

      const step = Math.floor(segs / nodeCount);
      for (let n = 0; n < nodeCount; n++) {
        const p = pts[(n * step) % segs];
        if (!p) continue;
        const r = Math.max(1.8, 3.2 * p.scale);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.5);
        grad.addColorStop(0, `rgba(${colorRgb}, 0.95)`);
        grad.addColorStop(0.45, `rgba(${colorRgb}, 0.35)`);
        grad.addColorStop(1, `rgba(${colorRgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function renderFrame(now) {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) * 0.001));
      lastTime = now;
      if (!reducedMotion) {
        elapsed += dt * (exitingRef.current ? 2.4 : 1);
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.48;
      const minDim = Math.min(width, height);
      const fov = Math.max(460, minDim * 0.75);
      const camDist = 420;
      const crystalRadius = Math.min(185, Math.max(105, minDim * 0.21));

      // 1. Forward-moving 3D starfield
      const starSpeed = reducedMotion ? 0 : exitingRef.current ? 580 : 125;
      for (let i = 0; i < STAR_COUNT; i++) {
        const s = stars[i];
        if (!reducedMotion) {
          s.z -= starSpeed * dt;
          if (s.z <= 12) {
            s.z = MAX_Z;
            s.x = (Math.random() - 0.5) * 1800;
            s.y = (Math.random() - 0.5) * 1100;
          }
        }
        const scale = fov / (fov + s.z);
        const sx = cx + s.x * scale;
        const sy = cy + s.y * scale;
        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

        const alpha = Math.min(0.9, Math.max(0.1, (1 - s.z / MAX_Z) * 0.95));
        const r = Math.max(0.6, s.size * scale * 1.45);

        if (s.z < 460 && !reducedMotion) {
          const prevScale = fov / (fov + s.z + (exitingRef.current ? 42 : 16));
          const px = cx + s.x * prevScale;
          const py = cy + s.y * prevScale;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.strokeStyle = `${s.color}${(alpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = r * 0.85;
          ctx.stroke();
        }

        ctx.fillStyle = `${s.color}${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Two tilted 3D orbital rings
      drawRing(
        crystalRadius * 1.48,
        72,
        0.58,
        -0.36,
        elapsed * 0.42,
        "52, 211, 153",
        fov,
        camDist,
        cx,
        cy,
        3
      );
      drawRing(
        crystalRadius * 1.74,
        72,
        -0.46,
        0.62,
        -elapsed * 0.31,
        "251, 191, 36",
        fov,
        camDist,
        cx,
        cy,
        2
      );

      // 3. Rotating outer faceted 3D icosahedron
      const icoRx = 0.42 + elapsed * 0.28;
      const icoRy = elapsed * 0.45;
      const icoRz = Math.sin(elapsed * 0.35) * 0.18;

      const icoRotated = ICOSAHEDRON.vertices.map(([vx, vy, vz]) => {
        const [rx, ry, rz] = rotateXYZ(
          vx * crystalRadius,
          vy * crystalRadius,
          vz * crystalRadius,
          icoRx,
          icoRy,
          icoRz
        );
        return { raw: [rx, ry, rz], proj: project(rx, ry, rz, fov, camDist, cx, cy) };
      });

      const sortedFaces = ICOSAHEDRON.faces
        .map((face) => {
          const a = icoRotated[face[0]];
          const b = icoRotated[face[1]];
          const c = icoRotated[face[2]];
          const avgZ = (a.raw[2] + b.raw[2] + c.raw[2]) / 3;
          return { face, avgZ };
        })
        .sort((f1, f2) => f2.avgZ - f1.avgZ);

      for (let i = 0; i < sortedFaces.length; i++) {
        const { face, avgZ } = sortedFaces[i];
        const pa = icoRotated[face[0]].proj;
        const pb = icoRotated[face[1]].proj;
        const pc = icoRotated[face[2]].proj;
        if (!pa || !pb || !pc) continue;

        const facetAlpha = avgZ < 0 ? 0.065 : 0.025;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.lineTo(pc.x, pc.y);
        ctx.closePath();
        ctx.fillStyle = `rgba(16, 185, 129, ${facetAlpha})`;
        ctx.fill();
      }

      for (let i = 0; i < ICOSAHEDRON.edges.length; i++) {
        const [i1, i2] = ICOSAHEDRON.edges[i];
        const p1 = icoRotated[i1].proj;
        const p2 = icoRotated[i2].proj;
        if (!p1 || !p2) continue;
        const avgZ = (p1.z + p2.z) * 0.5;
        const alpha = Math.max(0.18, Math.min(0.82, 0.52 - avgZ / (crystalRadius * 2.2)));
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(52, 211, 153, ${alpha.toFixed(3)})`;
        ctx.lineWidth = avgZ < 0 ? 1.35 : 0.8;
        ctx.stroke();
      }

      for (let i = 0; i < icoRotated.length; i++) {
        const p = icoRotated[i].proj;
        if (!p) continue;
        const glowR = Math.max(4, 9 * p.scale);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
        grad.addColorStop(0, "rgba(209, 250, 229, 0.95)");
        grad.addColorStop(0.35, "rgba(52, 211, 153, 0.45)");
        grad.addColorStop(1, "rgba(16, 185, 129, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Counter-rotating inner Champagne Gold octahedron
      const octRadius = crystalRadius * 0.48;
      const octRotated = OCTAHEDRON.vertices.map(([vx, vy, vz]) => {
        const [rx, ry, rz] = rotateXYZ(
          vx * octRadius,
          vy * octRadius,
          vz * octRadius,
          -elapsed * 0.55,
          -elapsed * 0.72,
          elapsed * 0.25
        );
        return project(rx, ry, rz, fov, camDist, cx, cy);
      });

      for (let i = 0; i < OCTAHEDRON.edges.length; i++) {
        const [i1, i2] = OCTAHEDRON.edges[i];
        const p1 = octRotated[i1];
        const p2 = octRotated[i2];
        if (!p1 || !p2) continue;
        const avgZ = (p1.z + p2.z) * 0.5;
        const alpha = Math.max(0.24, Math.min(0.88, 0.58 - avgZ / (octRadius * 2.5)));
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(251, 191, 36, ${alpha.toFixed(3)})`;
        ctx.lineWidth = avgZ < 0 ? 1.25 : 0.75;
        ctx.stroke();
      }

      for (let i = 0; i < octRotated.length; i++) {
        const p = octRotated[i];
        if (!p) continue;
        const glowR = Math.max(3.5, 7 * p.scale);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
        grad.addColorStop(0, "rgba(254, 243, 199, 0.95)");
        grad.addColorStop(0.4, "rgba(251, 191, 36, 0.45)");
        grad.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    }

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="holo-canvas" aria-hidden="true" />;
}

export default function WelcomeIntro({ onFinish }) {
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const finishedRef = useRef(false);

  const completeExit = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setGone(true);
    onFinish?.();
  }, [onFinish]);

  const triggerExit = useCallback(() => {
    setExiting(true);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq) {
      setReducedMotion(mq.matches);
      const onChange = (e) => setReducedMotion(e.matches);
      mq.addEventListener?.("change", onChange);
      return () => mq.removeEventListener?.("change", onChange);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(triggerExit, 2500);
    return () => clearTimeout(timer);
  }, [triggerExit]);

  useEffect(() => {
    if (!exiting) return;
    const fallback = setTimeout(completeExit, reducedMotion ? 200 : 650);
    return () => clearTimeout(fallback);
  }, [exiting, reducedMotion, completeExit]);

  if (gone) return null;

  const ease = [0.16, 1, 0.3, 1];

  return (
    <motion.div
      className="holo-intro-overlay"
      aria-label="Welcome Screen"
      initial={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      animate={
        exiting
          ? { opacity: 0, scale: 1.16, filter: "blur(10px)" }
          : { opacity: 1, scale: 1, filter: "blur(0px)" }
      }
      transition={{ duration: reducedMotion ? 0.15 : 0.6, ease }}
      onAnimationComplete={() => {
        if (exiting) completeExit();
      }}
    >
      <div className="holo-ambient-glow" aria-hidden="true" />
      <HolographicCanvas exiting={exiting} reducedMotion={reducedMotion} />

      <div className="holo-intro-content">
        <motion.div
          className="holo-emblem"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.72, rotateX: 28, y: 18 }}
          animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.75, ease }}
        >
          <span>T</span>
        </motion.div>

        <motion.h1
          className="holo-title"
          initial={
            reducedMotion
              ? { opacity: 1 }
              : { opacity: 0, y: 24, rotateX: 16, filter: "blur(6px)" }
          }
          animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
          transition={{ duration: reducedMotion ? 0.01 : 0.85, delay: reducedMotion ? 0 : 0.14, ease }}
        >
          Welcome to <span className="holo-title-accent">Tahseen&apos;s Portfolio</span>
        </motion.h1>

        <motion.p
          className="holo-tagline"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, rotateX: 10 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.7, delay: reducedMotion ? 0 : 0.36, ease }}
        >
          Python Developer &bull; Data Analyst &bull; Crafting Intelligent Systems
        </motion.p>

        <motion.div
          className="holo-bar-track"
          initial={{ opacity: reducedMotion ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: reducedMotion ? 0 : 0.42 }}
        >
          <motion.div
            className="holo-bar-fill"
            initial={{ scaleX: reducedMotion ? 1 : 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: reducedMotion ? 0.01 : 2.1, delay: reducedMotion ? 0 : 0.25, ease }}
          />
        </motion.div>
      </div>

      <button type="button" className="holo-skip-btn" onClick={triggerExit}>
        Enter Portfolio &rarr;
      </button>
    </motion.div>
  );
}
