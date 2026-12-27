import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const SPRING_CONFIG = { stiffness: 260, damping: 24, mass: 0.6 };

/**
 * Reusable 60fps 3D perspective tilt card with cursor-tracking radial sheen.
 * Automatically disables tilt on coarse-pointer (touch) devices and when
 * prefers-reduced-motion is enabled.
 */
export default function Tilt3DCard({
  children,
  className = "",
  maxTilt = 8,
  style = {},
  ...rest
}) {
  const cardRef = useRef(null);
  const [disabled, setDisabled] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const sheenOpacity = useMotionValue(0);

  const smoothX = useSpring(mouseX, SPRING_CONFIG);
  const smoothY = useSpring(mouseY, SPRING_CONFIG);
  const smoothSheen = useSpring(sheenOpacity, { stiffness: 220, damping: 26 });

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const sheenBackground = useTransform(
    [smoothX, smoothY],
    ([x, y]) =>
      `radial-gradient(circle 260px at ${x * 100}% ${y * 100}%, rgba(52, 211, 153, 0.14), rgba(245, 158, 11, 0.06) 45%, transparent 75%)`
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const coarseQuery = window.matchMedia("(pointer: coarse)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateDisabled = () => {
      setDisabled(coarseQuery.matches || motionQuery.matches);
    };

    updateDisabled();
    coarseQuery.addEventListener("change", updateDisabled);
    motionQuery.addEventListener("change", updateDisabled);

    return () => {
      coarseQuery.removeEventListener("change", updateDisabled);
      motionQuery.removeEventListener("change", updateDisabled);
    };
  }, []);

  const handleMouseMove = (event) => {
    if (disabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));

    mouseX.set(x);
    mouseY.set(y);
    sheenOpacity.set(1);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    sheenOpacity.set(0);
  };

  return (
    <div className="tilt-3d-wrap">
      <motion.div
        ref={cardRef}
        className={`tilt-3d-card ${className}`.trim()}
        style={
          disabled
            ? style
            : {
                rotateX,
                rotateY,
                ...style
              }
        }
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        {...rest}
      >
        {!disabled && (
          <motion.div
            className="tilt-3d-sheen"
            aria-hidden="true"
            style={{
              opacity: smoothSheen,
              background: sheenBackground
            }}
          />
        )}
        {children}
      </motion.div>
    </div>
  );
}
