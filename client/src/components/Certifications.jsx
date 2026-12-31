import { motion } from "framer-motion";
import Tilt3DCard from "./Tilt3DCard";

const FIRST_PRIZE = {
  title: "Celestra '26 Software Expo — 1st Prize Winner",
  issuer: "Nehru Arts and Science College",
  date: "March 2026",
  detail: "Awarded First Prize for designing and building the full-stack Nehru Canteen Management System with digital token ordering."
};

const CERTIFICATIONS = [
  {
    title: "Certified Python Associate (CPA)",
    issuer: "Accredion.org (MISAC, California - USA)",
    date: "Lifetime",
    detail: "Demonstrated understanding of Python's core concepts and programming paradigms."
  },
  {
    title: "Python for Data Science, AI & Development",
    issuer: "IBM / Coursera",
    date: "2024",
    detail: "Python fundamentals, data structures, Pandas, NumPy, and API integration for data science workflows."
  },
  {
    title: "IoT Edge Computing & IoT Analytics",
    issuer: "Infosys Springboard",
    date: "2025",
    detail: "Edge device data processing, telemetry pipelines, and real-time IoT analytics architectures."
  },
  {
    title: "R Programming",
    issuer: "Spoken Tutorial, IIT Bombay",
    date: "2025",
    detail: "Statistical computing, data manipulation, scripting, and visualization workflows in R."
  },
  {
    title: "Full Stack Development using MERN",
    issuer: "Nehru Arts and Science College",
    date: "2025",
    detail: "End-to-end web application development with MongoDB, Express.js, React, and Node.js."
  }
];

export default function Certifications() {
  return (
    <section id="certifications" className="section">
      <div className="container">
        <motion.div
          className="sec-head"
          initial={{ opacity: 0, y: 40, rotateX: 12 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformPerspective: 1000 }}
        >
          <span className="kicker"><i /> CREDENTIALS &amp; HONORS</span>
          <h2 className="sec-title">
            Certifications &amp; <span className="grad-text">Achievements</span>
          </h2>
        </motion.div>

        {/* Highlighted First Prize Card with Star Design */}
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.96, rotateX: 14 }}
          whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformPerspective: 1000 }}
        >
          <Tilt3DCard className="cert-winner-card" maxTilt={5}>
            <div className="cert-winner-top">
              <span className="cert-star-badge">
                <span className="star-icon" aria-hidden="true">&#9733;</span> FIRST PRIZE WINNER
              </span>
              <span className="cert-winner-date">{FIRST_PRIZE.date}</span>
            </div>
            <h3 className="cert-winner-title">{FIRST_PRIZE.title}</h3>
            <p className="cert-winner-issuer">{FIRST_PRIZE.issuer}</p>
            <p className="cert-winner-detail">{FIRST_PRIZE.detail}</p>
          </Tilt3DCard>
        </motion.div>

        {/* Consistent Grid for the Other 5 Certifications */}
        <div className="cert-grid">
          {CERTIFICATIONS.map((cert, idx) => (
            <motion.div
              key={cert.title}
              initial={{ opacity: 0, y: 44, scale: 0.95, rotateX: 14 }}
              whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.7, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -4 }}
              style={{ transformPerspective: 1000 }}
            >
              <Tilt3DCard className="glass-card cert-card" maxTilt={5}>
                <div className="cert-card-top">
                  <span className="cert-issuer-pill">{cert.issuer}</span>
                  <span className="cert-date">{cert.date}</span>
                </div>
                <h3 className="cert-title">{cert.title}</h3>
                <p className="cert-detail">{cert.detail}</p>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
