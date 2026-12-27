import { motion } from "framer-motion";
import Tilt3DCard from "./Tilt3DCard";
import { SERVICES } from "../data/fallbackData";

export default function Services() {
  return (
    <section id="services" className="section">
      <div className="container">
        <motion.div
          className="sec-head"
          initial={{ opacity: 0, y: 40, rotateX: 12 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformPerspective: 1000 }}
        >
          <span className="kicker"><i /> CAPABILITIES</span>
          <h2 className="sec-title">
            What I <span className="grad-text">Deliver</span>
          </h2>
        </motion.div>

        <div className="cap-grid">
          {SERVICES.map((svc, idx) => (
            <motion.div
              key={svc.num}
              initial={{ opacity: 0, y: 52, scale: 0.94, rotateX: 16 }}
              whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{
                type: "spring",
                stiffness: 115,
                damping: 18,
                delay: idx * 0.08
              }}
              whileHover={{ y: -6 }}
              style={{ transformPerspective: 1000 }}
            >
              <Tilt3DCard className="glass-card cap-card" maxTilt={7}>
                <span className="cap-num z-pop-sm">{svc.num}</span>
                <h3>{svc.title}</h3>
                <p>{svc.desc}</p>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
