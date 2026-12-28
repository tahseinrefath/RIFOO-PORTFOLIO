<div align="center">

# Tahsein Refath M — Full-Stack MERN Portfolio

**Python Developer & Data Analyst • B.Sc. Computer Science with Data Science ('26)**

Interactive 3D-inspired full-stack portfolio built with **React 19**, **Vite**, **Framer Motion**, **Lenis**, **Node.js**, **Express**, and **MongoDB** (with automatic in-memory fallback and static GitHub Pages deployment).

<p>
  <img src="https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=000000" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-6.1-646CFF?style=for-the-badge&logo=vite&logoColor=FFFFFF" alt="Vite" />
  <img src="https://img.shields.io/badge/Framer_Motion-12.4-0055FF?style=for-the-badge&logo=framer&logoColor=FFFFFF" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/Lenis-1.1-10B981?style=for-the-badge" alt="Lenis Smooth Scroll" />
  <img src="https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=nodedotjs&logoColor=FFFFFF" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-4.21-000000?style=for-the-badge&logo=express&logoColor=FFFFFF" alt="Express" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose_8.9-47A248?style=for-the-badge&logo=mongodb&logoColor=FFFFFF" alt="MongoDB" />
  <img src="https://img.shields.io/badge/GitHub_Pages-Deployed-222222?style=for-the-badge&logo=githubpages&logoColor=FFFFFF" alt="GitHub Pages" />
</p>

<p>
  <a href="https://tahseinrefath.github.io/RIFOO-PORTFOLIO/"><strong>🌐 Live Portfolio</strong></a> &bull;
  <a href="https://linkedin.com/in/tahsein-refath-m"><strong>💼 LinkedIn</strong></a> &bull;
  <a href="https://github.com/tahseinrefath/RIFOO-PORTFOLIO"><strong>💻 GitHub</strong></a> &bull;
  <a href="mailto:m.tahseinrifath@gmail.com"><strong>✉️ Email</strong></a> &bull;
  <a href="https://wa.me/919789530496"><strong>💬 WhatsApp</strong></a>
</p>

</div>

---

## ✨ Highlighted Features

| Feature | Component | Description |
| :--- | :--- | :--- |
| **3D Holographic Crystal Intro** | `WelcomeIntro.jsx` | Interactive 3D icosahedron wireframe & facet crystal preloader before revealing the main experience. |
| **3D Scroll-Morphing Formations** | `ScrollPuzzleBg.jsx` | Canvas background morphing across 5 3D geometric formations on scroll: Orbital Sphere/Ring, Hexagonal Lattice, Neural Matrix, Spiral Helix, and Converging Prism. |
| **3D Depth Cards** | `Tilt3DCard.jsx` | Perspective-aware 3D tilt hover depth applied consistently across cards and islands in all sections. |
| **Interactive Hero Portrait** | `Hero.jsx` | Mouse-reactive 3D portrait stage with iris-aperture entrance, scroll parallax, and quick-action CTAs + CV download. |
| **Bento About** | `AboutIntro.jsx` | Scroll-scrubbed word-by-word biography paired with Bento stat cards (CGPA 7.1/10, Celestra '26 1st Prize, 2 ML Research Papers, NPRO Tech Internship). |
| **Spotlight Skills** | `TechStack.jsx` | Interactive category filtering (`All`, `Backend`, `Data & BI`, `Databases & AI`) with cursor-tracking spotlight cards and animated mastery bars. |
| **4 Featured Engineering Projects** | `FeaturedProjects.jsx` | Showcases **AI Business Detective**, **Digital Lost & Found**, **Nehru Canteen System**, and **R Programming & ML Research** with detailed case-study modals. |
| **Certifications & Achievements** | `Certifications.jsx` | Highlights the **Celestra '26 Software Expo — 1st Prize** alongside credentials from IBM, Infosys Springboard, IIT Bombay, and Nehru Arts & Science College. |
| **Break It If You Can (5x7 Arcade)** | `BreakItGame.jsx` | Playable brick-breaker arcade game that renders custom 5×7 pixel-font text into destructible bricks and saves high scores. |
| **Tahsein AI Chatbot** | `Chatbot.jsx` | Floating assistant powered by `/api/chat` (with smart local fallback) for instant Q&A on skills, projects, awards, education, and contact info. |

---

## 🗂️ Project Structure

```text
RIFOO-PORTFOLIO/
├── .github/
│   └── workflows/
│       └── static.yml                  # GitHub Actions workflow: builds client & deploys to GitHub Pages
├── client/
│   ├── public/
│   │   ├── images/                     # Portfolio portrait & static image assets
│   │   └── TAHSEIN_REFATH_M_RESUME.pdf # Downloadable CV / Resume
│   ├── src/
│   │   ├── components/
│   │   │   ├── AboutIntro.jsx          # Scroll-scrubbed bio + Bento stats
│   │   │   ├── BreakItGame.jsx         # 5x7 pixel-font brick-breaker arcade
│   │   │   ├── Certifications.jsx      # Celestra '26 First Prize & certifications
│   │   │   ├── Chatbot.jsx             # Tahsein AI assistant widget
│   │   │   ├── Contact.jsx             # Contact modal (MongoDB), WhatsApp, email copy & CV
│   │   │   ├── FeaturedProjects.jsx    # 4 engineering case studies & modal view
│   │   │   ├── Hero.jsx                # Hero section with 3D interactive portrait
│   │   │   ├── Navbar.jsx              # Smooth-scroll navigation bar
│   │   │   ├── ScrollPuzzleBg.jsx      # 5-state 3D scroll-morphing particle canvas
│   │   │   ├── Services.jsx            # Core engineering & analytics offerings
│   │   │   ├── TechStack.jsx           # Spotlight skills grid with mastery bars
│   │   │   ├── Tilt3DCard.jsx          # Reusable 3D perspective tilt wrapper
│   │   │   └── WelcomeIntro.jsx        # 3D holographic crystal preloader
│   │   ├── data/
│   │   │   └── fallbackData.js         # Client-side fallback data for static hosting
│   │   ├── styles/
│   │   │   └── portfolio.css           # Custom design system & responsive styling
│   │   ├── App.jsx                     # Root layout, Lenis smooth scroll & section orchestration
│   │   └── main.jsx                    # React 19 entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js                  # Vite config with /api proxy to localhost:5000
├── server/
│   ├── data/
│   │   └── seedProjects.js             # Default featured projects seed dataset
│   ├── models/
│   │   ├── ArcadeScore.js              # Mongoose schema for Break It If You Can scores
│   │   ├── ContactMessage.js           # Mongoose schema for contact form submissions
│   │   └── Project.js                  # Mongoose schema for portfolio projects
│   ├── .env.example                    # Example environment variables (PORT, MONGODB_URI)
│   ├── package.json
│   ├── seed.js                         # Standalone database seed script
│   └── server.js                       # Express API server + MongoDB/in-memory fallback + static dist serving
└── package.json                        # Root scripts (dev, build, start)
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v20+ / v22 recommended) & **npm**
- **MongoDB** (optional — the Express server automatically falls back to in-memory storage if MongoDB is not reachable)

### 1. Clone & Configure
```bash
git clone https://github.com/tahseinrefath/RIFOO-PORTFOLIO.git
cd RIFOO-PORTFOLIO
```

*(Optional)* Copy `server/.env.example` to `server/.env` to customize `PORT` (default `5000`) or `MONGODB_URI` (default `mongodb://127.0.0.1:27017/tahsein_portfolio`).

### 2. Install & Build
Installs both `client/` and `server/` dependencies and builds the React production bundle into `client/dist/`:
```bash
npm run build
```

### 3. Run in Development
Runs the Express API server (`http://localhost:5000`) and Vite dev server (`http://localhost:5173`, proxying `/api` requests) concurrently:
```bash
npm run dev
```

### 4. Run in Production
Starts the Express server, which serves the API and the built `client/dist/` bundle:
```bash
npm start
```

---

## 🔌 API Endpoints

All `POST` routes include IP-based rate limiting (20 requests per 60 seconds).

| Method | Endpoint | Description | Storage / Behavior |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Health check returning server status and database mode (`connected` or `fallback`). | Server / Mongoose |
| `GET` | `/api/projects` | Returns the 4 featured projects sorted by `order`. | MongoDB `Project` collection (auto-seeded) or `SEED_PROJECTS` fallback |
| `POST` | `/api/contact` | Validates and stores contact inquiries (`name`, `email`, `message`). | MongoDB `ContactMessage` collection or in-memory fallback |
| `POST` | `/api/chat` | Processes natural-language queries for the **Tahsein AI** chatbot (`message`). | Stateless rule-based responder |
| `POST` | `/api/arcade/score` | Saves a **Break It If You Can** score (`player`, `hits`, `totalBricks`, `customText`). | MongoDB `ArcadeScore` collection or in-memory fallback |
| `GET` | `/api/arcade/scores` | Returns the top 5 arcade leaderboard entries sorted by `hits`. | MongoDB `ArcadeScore` collection or in-memory fallback |

---

## 🌐 Deployment

- **GitHub Pages (Static Frontend):** Pushes to `main` trigger [`.github/workflows/static.yml`](.github/workflows/static.yml), which installs `client/` dependencies, runs `npm --prefix client run build`, and deploys `client/dist/` to GitHub Pages.
- **Full-Stack (MERN):** Run `npm run build` followed by `npm start` on any Node.js host with a `MONGODB_URI` environment variable.
