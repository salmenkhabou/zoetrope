// The work shown on the walls. Screens live in assets/screens/<id>.jpg (wall),
// assets/screens-hd/<id>.jpg (floating screen) and assets/full/<id>.jpg (full page, "Step inside").
// `featured: true` projects come off the wall one by one, in this order.
// `story` is the short case study shown when someone steps inside.
export const STUDIO = {
  name: "Salmen Khabou",
  title: "Zoetrope",
  contact: "mailto:salmenkhabou3@gmail.com",
  github: "https://github.com/salmenkhabou",
};

export const PROJECTS = [
  {
    id: "arabikid", name: "ArabiKid", featured: true, glow: "#ff8a1f",
    kind: "Arabic for kids, with live teachers or self-paced lessons",
    quote: "A little curiosity. A whole new language.",
    tags: "React · Node.js · PostgreSQL · LiveKit · Docker · GitLab CI",
    url: "https://arabikid.app", linkLabel: "Visit arabikid.app",
    story: {
      role: "Sole engineer, end to end", when: "Jun – Aug 2026", status: "Live",
      brief: "An Arabic learning app for French-speaking children aged 3 to 12, with live classes taught by real teachers or self-paced lessons, built for families who need it to be safe.",
      built: [
        "React (Vite) front end and a Node/Express + PostgreSQL API, moved from design exports into a reusable component system",
        "JWT sign-in with TOTP two-factor, role-based access and rate limiting, plus COPPA and GDPR-K measures for a children's product",
        "Live classes over WebRTC with LiveKit",
        "An n8n pipeline that turns story ideas into AI-narrated Arabic videos with Veo 3 and FFmpeg",
        "Linux hosting with Nginx production and staging, Docker, GitLab CI/CD, and Grafana, Prometheus and Loki monitoring",
      ],
    },
  },
  {
    id: "mtc", name: "MTC Académie", featured: true, glow: "#3fd09a",
    kind: "Bilingual French–Chinese medical e-learning platform",
    quote: "Two languages. One place to learn.",
    tags: "Next.js · NestJS · Prisma · PostgreSQL · Nginx",
    url: "https://mtc-accademy.com", linkLabel: "Visit mtc-accademy.com",
    story: {
      role: "Software engineer", status: "Live",
      brief: "A bilingual French and Chinese platform for training in Traditional Chinese Medicine, with a student portal and an administration back office.",
      built: [
        "Next.js (App Router) front end, NestJS REST API, PostgreSQL with Prisma",
        "Tuition billing by nationality: TND for local candidates and EUR for international ones, with RIB or IBAN/SWIFT routing and payment-proof checks",
        "Live virtual classrooms with Tencent VooV Meeting, and course files on Tencent Cloud Object Storage",
        "An admin space for applications, learners, courses, sessions, payments, invoices and certificates, emails and an audit log",
        "A five-container Docker Compose stack (Next.js, NestJS, PostgreSQL, Redis, Nginx) on a Linux VPS with Let's Encrypt and GitLab CI/CD",
      ],
    },
  },
  {
    id: "kohinoor", name: "Kohinoor Kebab", featured: true, glow: "#f6b23c",
    kind: "Website for a kebab house in Lublin, in Polish, English and French",
    quote: "Smak, który zostaje na dłużej.",
    tags: "HTML · CSS · Vanilla JS · Python build · Netlify",
    url: "https://kohinoor-kebab-lublin.netlify.app", linkLabel: "Visit the site",
    story: {
      role: "Design and development", status: "Live",
      brief: "A website for a kebab house on Krakowskie Przedmieście in Lublin, in Polish, English and French.",
      built: [
        "Plain HTML, CSS and JavaScript, with no framework and no runtime dependencies",
        "A Python build that generates the three language versions and the privacy pages from one template",
        "Menu tabs with photo sets, a gallery with a lightbox and a looping hero video",
        "No cookies, no analytics and no third-party requests on load; Google Maps loads only after a click",
        "A logo set, favicons and a brand sheet generated from the site's fonts",
      ],
    },
  },
  {
    id: "medidesk", name: "MediDesk", featured: true, glow: "#3ea2ff",
    kind: "Practice software for Tunisian clinics and patients",
    quote: "One desk for the whole practice.",
    tags: "React · Vite · Express · Docker · GitLab CI",
    url: "https://github.com/salmenkhabou/Medidesk", linkLabel: "View on GitHub",
    story: {
      role: "Full-stack development", status: "Prototype, in development",
      brief: "Practice software for Tunisian clinics: patients find a doctor and book, while doctors and secretaries run the agenda, records and billing.",
      built: [
        "React (Vite) front end and an Express API",
        "Separate spaces for patients, doctors, secretaries and platform admins",
        "A shared doctor and secretary agenda, a live waiting-room queue and an SMS alert when two patients are left ahead",
        "Prescriptions with drug-interaction and allergy alerts, medical documents, and a filter for CNAM-affiliated doctors",
        "Doctor subscriptions, with access suspended when a subscription expires",
        "A written security audit; demo data is off by default and the app is not yet used with real patient data",
      ],
    },
  },
  {
    id: "ampdefend", name: "AMPDefend", featured: true, glow: "#ff3b5c",
    kind: "Cyber-deception platform for smart grids and EV chargers",
    quote: "A deception-based shield for energy infrastructure.",
    tags: "Next.js · TypeScript · Python · Raspberry Pi · Flutter",
    url: "https://github.com/salmenkhabou/AMPDEFEND_WEBSITE", linkLabel: "View on GitHub",
    story: {
      role: "Software engineer", status: "Archived project",
      brief: "A security product for energy infrastructure: Raspberry Pi honeypots that detect, log and block attacks on smart grids and EV chargers, as a plug-and-play, offline defence.",
      built: [
        "Raspberry Pi honeypots in Python, using Modbus/TCP and OCPP",
        "A Next.js and TypeScript dashboard with a live attack map, alerts and threat analytics",
        "A Flutter companion app",
      ],
    },
  },
  {
    id: "opus", name: "Athena", featured: true, glow: "#e2c27a",
    kind: "An interactive gallery of classical philosophy",
    quote: "Ideas, hung like paintings.",
    tags: "React · Vite · GSAP",
    url: "https://github.com/salmenkhabou/athena", linkLabel: "View on GitHub",
    story: {
      role: "Design and development", status: "Personal project",
      brief: "A gallery of classical philosophy told through famous paintings, where each figure on the canvas leads to the ideas behind it.",
      built: [
        "React and Vite, animated with GSAP",
        "Hotspots on each painting that open the figures and their schools of thought",
        "A philosopher quiz, a Socrates oracle, a wisdom wheel and a debate arena",
        "A paint-restorer canvas, a magnifying lens, a scavenger hunt and four colour themes",
      ],
    },
  },
  {
    id: "streaks", name: "Streaks", featured: true, glow: "#a78bfa",
    kind: "Habit tracker for Android and iOS",
    quote: "Don't break the chain.",
    tags: "React · Capacitor · Local notifications",
    url: "https://github.com/salmenkhabou/HABITS", linkLabel: "View on GitHub",
    story: {
      role: "Design and development", status: "Android build",
      brief: "A habit tracker that rewards keeping a streak, packaged as a mobile app.",
      built: [
        "React and Vite, packaged for Android and iOS with Capacitor",
        "Local notifications and on-device storage",
        "XP levels, habit templates, a calendar view and a vacation mode",
      ],
    },
  },
  {
    id: "lapalma", name: "La Palma AR Menu", featured: true, glow: "#5ee0c8",
    kind: "A restaurant menu you can point your phone at",
    quote: "See the dish before you order it.",
    tags: "WebAR · MindAR · three.js",
    url: "https://github.com/salmenkhabou/AR-Menu", linkLabel: "View on GitHub",
    story: {
      role: "Development", status: "Prototype",
      brief: "A restaurant menu that shows each dish in 3D when you point your phone at the printed menu.",
      built: [
        "Runs in the phone's browser over HTTPS, with no app to install",
        "MindAR image tracking anchored to the printed menu",
        "3D dish models in glTF",
        "A web menu with starters, mains, desserts and drinks",
      ],
    },
  },
  {
    id: "lifetracker", name: "LifeTracker", featured: true, glow: "#ff6fae",
    kind: "Daily planner and life tracker",
    quote: "Build your best day.",
    tags: "Angular · Supabase",
    url: "https://github.com/salmenkhabou/DAILY", linkLabel: "View on GitHub",
    story: {
      role: "Design and development", status: "Personal project",
      brief: "A daily planner for building habits and planning the week.",
      built: [
        "Angular front end with Supabase for sign-in and data",
        "A dashboard, today's habits, a weekly planner and progress tracking",
      ],
    },
  },
  {
    id: "coffee", name: "Coffee Shop", featured: false, glow: "#d9a066",
    kind: "Ordering site for a coffee shop", quote: "",
    tags: "React · Supabase · Tailwind",
    url: "https://github.com/salmenkhabou/version-mixte", linkLabel: "View on GitHub",
  },
];
