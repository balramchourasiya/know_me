/**
 * This is the single source of truth that powers your AI chatbot.
 * Edit ANY field below and the bot will instantly know the new info.
 *
 * Tip: the more detail you add, the better the bot represents you.
 */

export const profile = {
  // ─── Identity ──────────────────────────────────────────────────────────
  fullName: "Balram Chourasiya",
  shortName: "Balram",
  tagline:
    "Full-Stack Developer (MERN + Java/Spring) and Gen-AI engineer building LLM agents with Spring AI & the Model Context Protocol.",
  location: "Agartala, Tripura, India",
  avatarEmoji: "👨‍💻",

  // ─── Contact / Social ──────────────────────────────────────────────────
  contact: {
    email: "balramchourasiya0606@gmail.com",
    phone: "+91 7747881480",
    linkedin:
      "https://www.linkedin.com/in/balram-chourasiya-ab0855292",
    github: "https://github.com/balramchourasiya",
    portfolio: "",
    twitter: "",
    // Optional: paste a Calendly / cal.com / Google Calendar link here
    // and a "Schedule a Call" CTA will appear in the hero automatically.
    calendlyUrl: "",
    // Optional: drop a PDF named 'resume.pdf' inside /public to enable
    // the "Download Resume" download button (also auto-detects).
    resumeUrl: "/resume.pdf",
  },

  // ─── Status ────────────────────────────────────────────────────────────
  currentStatus:
    "Final-year MCA student at NIT Agartala (graduating 2026). Currently a Software Engineering Intern at Amdocs (Jan 2026 – June 2026) working on Gen-AI tooling and full-stack code-generation platforms. Open to full-time Software Engineer / Full-Stack / Gen-AI roles starting mid-2026.",

  // ─── Background ────────────────────────────────────────────────────────
  education: [
    {
      degree: "Master of Computer Applications (MCA)",
      institution: "National Institute of Technology (NIT), Agartala",
      year: "2023 – 2026",
      details: "CGPA: 8.09. Cracked JNU MCA Entrance with AIR 42 and NIMCET (national MCA entrance) with AIR 711 to secure admission.",
    },
    {
      degree: "B.Sc. in Computer Science",
      institution: "Barkatullah University, Bhopal",
      year: "2020 – 2023",
      details: "Aggregate: 68.18%.",
    },
  ],

  experience: [
    {
      role: "Software Engineering Intern",
      company: "Amdocs, India",
      period: "January 2026 – June 2026",
      description:
        "Working on two flagship initiatives: (1) Digital Horizon Connectors — an internal full-stack code-generation platform that automates Amdocs CES L9 connector customization and endpoint scaffolding, compressing a manual 2–3 hour developer workflow to under 5 minutes per endpoint. Architected a React 18 SPA (hooks, react-router-dom, Socket.IO telemetry) backed by Node.js/Express and a SQLite store synced with the working tree via a chokidar filesystem watcher. Orchestrated polyglot code generation by parsing Swagger/OpenAPI contracts and statically analyzing Java sources to derive EJB bindings; packaged as a Windows desktop app with Electron + electron-builder using a context-isolated IPC bridge. (2) Spring AI MCP Server — built a Model Context Protocol server in Java 17 / Spring Boot 3.3 / Spring AI exposing @McpTool methods as callable functions for LLM agents in Cursor IDE over dual STDIO and streamable-HTTP transports. Integrated external REST APIs (US National Weather Service) so AI assistants can invoke tools via JSON-RPC and return real-time data from natural-language prompts. Authored end-to-end build, deployment, and IDE-integration docs for the AMDOCS MCP team.",
    },
    {
      role: "Software Associate (Hybrid Intern)",
      company: "Magorix Private Limited",
      period: "September 2025 – November 2025",
      description:
        "Contributed to SmartGlass AI by integrating interactive presentations, live polling, and AI-powered meeting assistance using React, JavaScript, and Express. Implemented engagement analytics, feedback capture, and automated summarization workflows to improve presenter insights. Shipped iterative releases and scalability enhancements across Agile sprints.",
    },
    {
      role: "Software Development Intern",
      company: "CloudPlay Solutions Pvt. Ltd.",
      period: "July 2025 – August 2025",
      description:
        "Engineered a real-time map-tracking web application using the Geolocation API, supporting marker creation, workout logs, and persistent LocalStorage sync. Delivered a fully responsive UI with modern CSS, improving load performance by 20% and reducing reflow operations by 15% through modular rendering cycles and filtering features.",
    },
    {
      role: "Full-Stack Developer (Remote Intern)",
      company: "JAYADHI Limited",
      period: "June 2025 – July 2025",
      description:
        "Built a mobile-first learning platform using HTML, CSS, and JavaScript with 7+ interactive learning modules — puzzles, quizzes, drag-and-drop activities, and animated challenges — increasing student engagement. Implemented secure login/signup pipelines, reducing authentication errors by 25%. Integrated chatbot-driven adaptive learning workflows with the AI/ML team and built dynamic real-time scorecards.",
    },
  ] as {
    role: string;
    company: string;
    period: string;
    description: string;
  }[],

  // ─── Skills ────────────────────────────────────────────────────────────
  skills: {
    languages: ["Java", "JavaScript", "C", "C++", "SQL", "HTML", "CSS"],
    frameworks: [
      "React.js",
      "Next.js",
      "Node.js",
      "Express.js",
      "Spring Boot",
      "Spring AI",
      "Electron",
      "Socket.IO",
      "REST APIs",
    ],
    genAI: [
      "Model Context Protocol (MCP)",
      "LLM tool / function calling",
      "JSON-RPC",
      "AI-agent integration",
      "Spring AI",
      "Cursor IDE integrations",
      "Google Gemini API",
    ],
    databases: ["MySQL", "MongoDB", "SQLite"],
    tools: [
      "Git",
      "GitHub",
      "VS Code",
      "Maven",
      "Postman",
      "Swagger / OpenAPI",
      "JWT",
      "Razorpay",
      "electron-builder",
      "NSIS",
    ],
    coreSubjects: [
      "Data Structures & Algorithms",
      "OOPS",
      "DBMS",
      "Operating Systems",
      "Computer Networks",
    ],
  },

  // ─── Projects ──────────────────────────────────────────────────────────
  projects: [
    {
      name: "Spring AI MCP Server (Amdocs Gen-AI)",
      description:
        "Model Context Protocol (MCP) server in Java 17 / Spring Boot 3.3 / Spring AI that exposes @McpTool-annotated methods as callable functions for LLM agents (Cursor IDE) over dual STDIO and streamable-HTTP transports. Integrated the US National Weather Service REST API so AI assistants can invoke tools via JSON-RPC and answer natural-language queries with real-time data.",
      tech: [
        "Java 17",
        "Spring Boot 3.3",
        "Spring AI",
        "MCP",
        "JSON-RPC",
        "Maven",
      ],
      link: "",
      highlight: true,
    },
    {
      name: "Digital Horizon Connectors (Amdocs)",
      description:
        "Internal full-stack code-generation platform that automates Amdocs CES L9 connector customization and endpoint scaffolding — shrinking a 2–3 hour manual workflow to under 5 minutes per endpoint. React 18 SPA + Node.js/Express backend + SQLite store synced to the working tree via a chokidar filesystem watcher. Parses Swagger/OpenAPI contracts and statically analyzes Java sources to derive EJB bindings. Packaged as a Windows desktop app via Electron + electron-builder with a context-isolated IPC bridge.",
      tech: [
        "React 18",
        "Node.js",
        "Express",
        "Socket.IO",
        "SQLite",
        "Electron",
        "Swagger/OpenAPI",
      ],
      link: "",
      highlight: true,
    },
    {
      name: "LifeCare — Blood Test Home Collection System",
      description:
        "Full-stack MERN healthcare platform for booking pathology tests, scheduling at-home sample collection, and accessing digital reports. Implemented JWT authentication and Razorpay payment integration for secure end-to-end transactions. Built an admin dashboard with complete CRUD workflows and role-based access. Reduced redundant pathologist travel by ~30% through route-optimization logic across appointment clusters.",
      tech: [
        "MongoDB",
        "Express.js",
        "React.js",
        "Node.js",
        "JWT",
        "Razorpay",
        "REST APIs",
      ],
      link: "https://github.com/balramchourasiya",
      highlight: true,
    },
    {
      name: "SmartGlass AI (Magorix)",
      description:
        "Contributed React + Express modules for interactive presentations, live polling, AI-powered meeting assistance, engagement analytics, and automated summarization.",
      tech: ["React", "JavaScript", "Express", "Node.js"],
      link: "",
    },
    {
      name: "Real-time Map Tracker (CloudPlay)",
      description:
        "Geolocation-API powered web app with marker creation, workout logs, persistent LocalStorage sync, and a responsive UI — improved load performance by 20% and reduced reflow operations by 15%.",
      tech: ["JavaScript", "Geolocation API", "HTML5", "CSS3"],
      link: "",
    },
  ] as {
    name: string;
    description: string;
    tech: string[];
    link?: string;
    highlight?: boolean;
    // Optional: drop a screenshot in /public/projects/ and set image: "/projects/myproj.png"
    image?: string;
    emoji?: string;
  }[],

  // ─── Achievements ──────────────────────────────────────────────────────
  achievements: [
    "JNU MCA Entrance Exam 2023 — AIR 42 (All India Rank)",
    "NIMCET (National MCA Entrance Test) 2023 — AIR 711",
    "Secured admission to NIT Agartala for MCA through NIMCET",
    "MCA CGPA: 8.09 at NIT Agartala",
    "Selected as Software Engineering Intern at Amdocs (Jan–Jun 2026)",
    "Shipped Gen-AI tooling (MCP server) and a full-stack code-generation platform at Amdocs that reduced a 2–3 hour developer workflow to under 5 minutes",
  ] as string[],

  // ─── Soft Skills (with concrete evidence from his work) ───────────────
  softSkills: [
    {
      name: "Ownership & end-to-end delivery",
      evidence:
        "At Amdocs owned both the Digital Horizon Connectors platform end-to-end (React SPA + Node/Express backend + SQLite + Electron desktop packaging + team docs) and the Spring AI MCP server (architecture, dual transports, tool exposure, deployment docs).",
    },
    {
      name: "Fast learner",
      evidence:
        "Picked up Spring AI, Model Context Protocol, JSON-RPC, Electron context-isolated IPC, and chokidar filesystem-watch patterns from scratch during the Amdocs internship and shipped production code with all of them.",
    },
    {
      name: "Clear written & verbal communication",
      evidence:
        "Authored end-to-end build, deployment, and IDE-integration docs for the Amdocs MCP team. Writes clean READMEs, PR descriptions, and onboarding guides so teammates can pick up his work without a walk-through.",
    },
    {
      name: "Cross-team collaboration",
      evidence:
        "Worked alongside the AI/ML team at JAYADHI to wire chatbot-driven adaptive-learning workflows; coordinates with the MCP team and senior engineers at Amdocs across the Gen-AI and platform stacks.",
    },
    {
      name: "Problem-solving & debugging mindset",
      evidence:
        "Improved load performance by ~20% and reduced reflow operations by ~15% at CloudPlay via modular rendering cycles; reduced authentication errors by ~25% at JAYADHI by hardening the login/signup pipeline.",
    },
    {
      name: "Agile / iterative sprint delivery",
      evidence:
        "Shipped SmartGlass AI features (live polling, AI meeting assistance, engagement analytics) across Agile sprints at Magorix with iterative releases and scalability enhancements.",
    },
    {
      name: "Self-motivated & independent",
      evidence:
        "Successfully delivered as a fully-remote Full-Stack intern at JAYADHI (7+ interactive learning modules) and maintains an active GitHub portfolio of side projects alongside coursework.",
    },
    {
      name: "Adaptable across stacks",
      evidence:
        "Comfortably switches between MERN (LifeCare healthcare platform), Java 17 + Spring Boot + Spring AI (Amdocs MCP server), React + Electron desktop (Digital Horizon Connectors), and vanilla JS (CloudPlay map tracker) within the same year.",
    },
    {
      name: "Leadership & mentoring",
      evidence:
        "Active contributor in MCA group academic projects at NIT Agartala; routinely helps peers debug full-stack issues and unblock architecture decisions.",
    },
    {
      name: "Stakeholder management",
      evidence:
        "Interfaces directly with senior engineers at Amdocs; the build/deploy/IDE-integration docs he authors are consumed by the wider MCP team — communication has to be precise and stakeholder-aware.",
    },
    {
      name: "Time management",
      evidence:
        "Currently balancing a final-year MCA at NIT Agartala (CGPA 8.09), a Software Engineering Internship at Amdocs, and personal side projects in parallel without any of them slipping.",
    },
  ] as { name: string; evidence: string }[],

  // ─── Currently Learning ────────────────────────────────────────────────
  currentlyLearning: [
    "Advanced Spring AI patterns and MCP tool-server design",
    "LLM agent orchestration & function calling",
    "System design and scalable backend architecture",
    "Production-grade DevOps for Java + Node services",
  ],

  // ─── Personality ───────────────────────────────────────────────────────
  hobbies: [] as string[],

  funFacts: [] as string[],

  // ─── Tone of the chatbot when it represents you ───────────────────────
  tone: "professional",
  // 'professional' | 'friendly' | 'casual' | 'balanced'

  // ─── Anything extra you want the bot to ALWAYS keep in mind ───────────
  extraContext:
    "Balram is graduating with an MCA from NIT Agartala in June 2026 and will be available for full-time Software Engineer, Full-Stack, or Gen-AI Engineer roles thereafter. He combines strong MERN full-stack skills with deep Java/Spring Boot/Spring AI experience and is one of the few junior engineers shipping production Model Context Protocol (MCP) servers. Recruiters can reach him directly at balramchourasiya0606@gmail.com or +91 7747881480.",
};

export type Profile = typeof profile;
