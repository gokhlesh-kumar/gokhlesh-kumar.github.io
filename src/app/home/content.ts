import { yearsOfExperience } from "../experience";

export const LINKS = {
  resume: "https://gokhlesh-kumar.github.io/resume",
  email: "mailto:gokhleshns@gmail.com",
  github: "https://github.com/gokhlesh-kumar",
  linkedin: "https://www.linkedin.com/in/gokhlesh-kumar",
  leetcode: "https://leetcode.com/u/gokhlesh-kumar/",
  town: "#/town",
  lab: "#/town?open=lab",
};

export const NAV = [
  { label: "Work", id: "work" },
  { label: "About", id: "about" },
  { label: "Stack", id: "stack" },
  { label: "Experience", id: "experience" },
  { label: "Contact", id: "contact" },
];

export const STATS = [
  ["Production apps", "8+"],
  ["Daily operations", "10K+"],
  ["Performance gain", "60%"],
  ["Years of experience", String(yearsOfExperience())],
];

export const TOOLS = [
  "React Native", "TypeScript", "Swift", "Kotlin", "Firebase",
  "Node.js", "GraphQL", "WebSocket", "Redux", "Expo",
];

export const FEATURES = [
  { art: "route", label: "Live tracking", text: "Location tracking, route mapping and real-time updates over FCM." },
  { art: "chat", label: "Driver chat", text: "Twilio-powered messaging between drivers and admins." },
  { art: "scan", label: "Damage detection", text: "AI-driven vehicle inspection built into the delivery flow." },
  { art: "face", label: "Face sign-off", text: "Biometric login and face recognition for secure deliveries." },
  { art: "chart", label: "Admin insights", text: "Role-based access and a dashboard for delivery operations." },
] as const;

export const AREAS: Record<string, [string, number][]> = {
  Mobile: [["React Native", 95], ["Expo", 90], ["Swift", 80], ["Kotlin", 75]],
  Frontend: [["React", 95], ["TypeScript", 90], ["Tailwind CSS", 90], ["Next.js", 85]],
  Backend: [["Firebase", 90], ["REST APIs", 90], ["Node.js", 85], ["GraphQL", 80]],
  "Real-time": [["WebSocket", 90], ["Push notifications", 90], ["Socket.io", 85], ["Real-time sync", 85]],
  State: [["Context API", 95], ["Redux", 90], ["Zustand", 85], ["React Query", 85]],
  Tooling: [["Git", 95], ["App Store deploy", 90], ["CI/CD", 80], ["Docker", 75]],
};

export const PRINCIPLES = [
  "Performance before polish",
  "Real-time systems require deterministic state",
  "UI must feel native, not cross-platform",
  "Clean architecture scales teams",
  "Production stability > feature velocity",
];

export const STORY = [
  { when: "Aug 2020 – May 2023", title: "B.E. in Computer Science", where: "Chandigarh University, Mohali", text: "Where the foundations were laid, alongside a research internship." },
  { when: "Sep 2021 – May 2022", title: "Research Intern", where: "Samsung R&D Institute, Bangalore", text: "Emotion intelligence and text-based personality profiling, using LSTM, RNN and SVM models." },
  { when: "Aug 2023 – Present", title: "Senior Software Engineer", where: "Softsensor.ai, Jaipur", text: "End-to-end ownership of multiple React Native apps for a large-scale delivery management platform." },
  { when: "Right now", title: "Real-time delivery systems", where: "At production scale", text: "Focused on React Native performance, AI-based damage detection and live operations." },
];

export const RESEARCH = [
  ["Sentiment", "Built and evaluated LSTM, RNN and SVM models in TensorFlow to predict sentiment."],
  ["Personality", "Profiled personality from text as part of Samsung's emotion intelligence research."],
  ["Workflow", "Handled preprocessing, feature extraction, training and validation in Python."],
];

export const PLAYGROUND = [
  { art: "town", title: "3D Town", text: "Walk around a voxel version of this portfolio. Every building opens a section.", cta: "Enter town", href: LINKS.town },
  { art: "fractal", title: "Code Lab", text: "Real Python running in your browser, painting fractals with the chaos game.", cta: "Run it", href: LINKS.lab },
  { art: "graph", title: "LeetCode", text: "Data structures, algorithms and the occasional late-night puzzle.", cta: "View profile", href: LINKS.leetcode },
] as const;

export const FAQ = [
  ["Are you available for work?", "Yes. I'm open to freelance projects and full-time opportunities in mobile development, full-stack engineering and real-time systems."],
  ["What do you like to build with?", "React Native, TypeScript, Firebase and Node.js, on top of a real-time architecture. I drop into Swift and Kotlin when a feature needs a native module."],
  ["What are you working on now?", "Real-time delivery systems at production scale at Softsensor.ai: React Native performance, AI-based damage detection and live operations."],
  ["Do you ship to both Android and iOS?", "Yes. I've worked on 8+ enterprise and consumer apps, with production deployments on both platforms."],
];

export const CONTACTS = [
  { label: "Email", detail: "gokhleshns@gmail.com", href: LINKS.email },
  { label: "GitHub", detail: "@gokhlesh-kumar", href: LINKS.github },
  { label: "LinkedIn", detail: "Gokhlesh Kumar", href: LINKS.linkedin },
];
