/**
 * Local "smart responder" — the ultimate fallback for the chatbot.
 *
 * Pure TypeScript, no external API calls, no model weights, no Python.
 * Uses keyword + sub-intent detection and answers directly from
 * `data/profile.ts`. Runs in <1 ms and works completely offline.
 *
 * Designed to give visibly DIFFERENT answers for different phrasings of
 * the same broad question (e.g. "his skills" vs "Java skills" vs
 * "what AI tools does he use") so the bot never feels like a parrot.
 */

import { profile } from "@/data/profile";

type Intent =
  | "greeting"
  | "identity"
  | "skills"
  | "softSkills"
  | "projects"
  | "experience"
  | "education"
  | "achievements"
  | "contact"
  | "hire"
  | "learning"
  | "availability"
  | "location"
  | "thanks"
  | "smalltalk"
  | "unknown";

const INTENT_KEYWORDS: Record<Intent, string[]> = {
  greeting: ["hi", "hello", "hey", "yo", "namaste", "good morning", "good evening", "good afternoon", "howdy", "sup"],
  identity: ["who", "name", "about him", "about you", "about balram", "introduce", "yourself", "tell me about", "who is", "background", "bio", "profile"],
  skills: ["skill", "stack", "tech", "technology", "language", "framework", "tools", "expertise", "proficient", "know", "use", "spring", "react", "java", "javascript", "node", "mern", "next", "mongo", "sql", "mysql", "sqlite", "database", "mcp", "ai", "genai", "gen ai", "llm", "electron", "express", "rest", "api"],
  softSkills: ["soft skill", "soft skills", "softskill", "softskills", "soft-skill", "interpersonal", "communication", "teamwork", "team work", "leadership", "ownership", "collaboration", "collaborate", "mindset", "attitude", "work style", "work ethic", "personality", "personal trait", "people skill"],
  projects: ["project", "built", "build", "made", "create", "portfolio", "lifecare", "horizon", "smartglass", "tracker", "github repo", "demo", "side project", "mcp server", "weather"],
  experience: ["experience", "intern", "internship", "job", "work", "amdocs", "magorix", "cloudplay", "jayadhi", "company", "role", "career", "professional"],
  education: ["education", "study", "studied", "college", "university", "school", "nit", "mca", "degree", "academic", "qualification", "graduate", "bsc", "barkatullah", "agartala", "10th", "12th", "bachelor", "master", "cgpa"],
  achievements: ["achievement", "achievements", "award", "win", "won", "rank", "nimcet", "jnu", "accomplish", "recognition", "honor", "honour", "prize", "air ", "rank "],
  contact: ["contact", "reach", "email", "phone", "linkedin", "github", "find", "connect", "get in touch", "mail", "call", "number", "whatsapp", "dm"],
  hire: ["hire", "hiring", "recruit", "recruiter", "should hire", "why hire", "candidate", "interview", "consider", "good fit", "best fit", "pitch", "elevator"],
  learning: ["learn", "learning", "currently learning", "interest", "interested", "exploring", "studying"],
  availability: ["available", "availability", "open to", "join", "when", "start", "free", "looking for", "notice period", "joining"],
  location: ["location", "where", "based", "from", "live", "city", "country", "relocate", "remote"],
  thanks: ["thanks", "thank you", "thx", "cheers", "appreciate"],
  smalltalk: ["how are you", "how r u", "whats up", "what's up", "your day", "tell me a joke", "favourite", "favorite", "hobby", "hobbies"],
  unknown: [],
};

function detectIntent(query: string): Intent {
  const raw = query.toLowerCase();
  const q = " " + raw.replace(/[^a-z0-9\s]/g, " ") + " ";

  // ── Hard overrides — unambiguous patterns win immediately so they
  //    can't be hijacked by a higher-scoring generic keyword like
  //    "about balram" (identity) or "skill" (skills).
  if (
    /\bsoft.?skill/.test(raw) ||
    /\b(communication|teamwork|leadership|collaboration|interpersonal|people skill|work ethic|work style|mindset|attitude|personality)\b/.test(
      raw,
    )
  ) {
    return "softSkills";
  }

  let best: Intent = "unknown";
  let bestScore = 0;
  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS) as [
    Intent,
    string[],
  ][]) {
    let score = 0;
    for (const kw of keywords) {
      if (q.includes(" " + kw + " ") || q.includes(" " + kw)) {
        score += kw.length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = intent;
    }
  }
  return best;
}

// ── Helpers ───────────────────────────────────────────────────────────

/** Cheap deterministic hash so the SAME query always picks the SAME variant. */
function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function joinList(items: string[], conjunction = "and"): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} ${conjunction} ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, ${conjunction} ${items[items.length - 1]}`;
}

function contactBlock(): string {
  const c = profile.contact as Record<string, string | undefined>;
  const lines: string[] = [];
  if (c.email) lines.push(`- **Email:** ${c.email}`);
  if (c.phone) lines.push(`- **Phone:** ${c.phone}`);
  if (c.linkedin) lines.push(`- **LinkedIn:** ${c.linkedin}`);
  if (c.github) lines.push(`- **GitHub:** ${c.github}`);
  if (c.portfolio) lines.push(`- **Portfolio:** ${c.portfolio}`);
  return lines.join("\n");
}

// ── Identity ──────────────────────────────────────────────────────────
function answerIdentity(seed: number): string {
  const intros = [
    `**${profile.fullName}** — ${profile.tagline}`,
    `That would be **${profile.fullName}**. ${profile.tagline}`,
    `**${profile.fullName}** here (well, his AI assistant 🙂). ${profile.tagline}`,
  ];
  const closers = [
    `Want to dig into his projects, skills, or experience?`,
    `Ask me about a specific project, his Amdocs work, or his stack.`,
    `Curious about something specific — projects, skills, contact, or hiring?`,
  ];
  return `${pick(intros, seed)}

Based in **${profile.location}**. ${profile.currentStatus}

${pick(closers, seed)}`;
}

// ── Skills (with sub-intent) ──────────────────────────────────────────
function answerSkills(q: string, seed: number): string {
  const ql = q.toLowerCase();
  const s = profile.skills;

  // Sub-intent: specific tech family
  if (/\b(java|spring|spring boot|spring ai|jvm)\b/.test(ql)) {
    return `On the **JVM side**, ${profile.shortName} works in **Java 17 + Spring Boot 3.3 + Spring AI**, which is exactly what he used to build the production **Model Context Protocol (MCP) server at Amdocs**. He exposes \`@McpTool\` methods as callable LLM functions over dual STDIO + streamable-HTTP transports, integrates external REST APIs (e.g. US National Weather Service), and ships everything via Maven.

He's also comfortable with core Java fundamentals — OOP, collections, multithreading basics, JDBC — picked up across his MCA at NIT Agartala.`;
  }

  if (/\b(react|next|frontend|front-end|ui|tailwind|jsx|tsx)\b/.test(ql)) {
    return `On the **frontend**, ${profile.shortName}'s daily stack is **React 18 (hooks + react-router-dom) + Next.js + Tailwind**. At Amdocs he architected a React 18 SPA for *Digital Horizon Connectors* with Socket.IO telemetry, and at Magorix he built React + Express modules for SmartGlass AI (live polling, AI meeting assistance).

He also ships Electron desktop wrappers around React apps (context-isolated IPC bridge, electron-builder, NSIS installer).`;
  }

  if (/\b(node|express|backend|back-end|server|api)\b/.test(ql)) {
    return `On the **backend**, ${profile.shortName} uses **Node.js + Express** for MERN work and **Java 17 + Spring Boot 3.3** for JVM services. He's built REST APIs, JWT auth pipelines, Razorpay payment integrations, Socket.IO real-time channels, and a SQLite store synced with the working tree via a chokidar filesystem watcher (Digital Horizon Connectors @ Amdocs).`;
  }

  if (/\b(ai|gen.?ai|llm|mcp|agent|model context|function call)\b/.test(ql)) {
    return `${profile.shortName}'s **Gen-AI stack** is one of his strongest cards:

${s.genAI.map((x) => `- ${x}`).join("\n")}

The headline project: he built a **production Spring AI MCP server in Java 17** that lets LLM agents inside Cursor IDE call \`@McpTool\` methods over JSON-RPC — over both STDIO and streamable-HTTP transports. He's one of the few junior engineers shipping real Model Context Protocol servers in production.`;
  }

  if (/\b(database|db|sql|mongo|nosql|mysql|sqlite)\b/.test(ql)) {
    return `**Databases** ${profile.shortName} ships with: ${s.databases.join(", ")}. He's used MongoDB on the MERN healthcare platform (LifeCare), SQLite for the Amdocs connector platform (synced via chokidar), and MySQL across academic + side projects.`;
  }

  if (/\b(mern)\b/.test(ql)) {
    return `Yes — **MERN is his bread and butter**. He shipped **LifeCare**, a full-stack MERN healthcare booking platform with JWT auth, Razorpay payments, an admin dashboard with full CRUD + role-based access, and route-optimization logic that cut pathologist travel by ~30%. Stack: ${["MongoDB", "Express.js", "React.js", "Node.js"].join(" · ")}.`;
  }

  if (/\b(language|languages)\b/.test(ql)) {
    return `**Languages** ${profile.shortName} writes in: ${s.languages.join(", ")}. Primary daily drivers are **Java** (JVM/Spring stack) and **JavaScript/TypeScript** (React + Node).`;
  }

  if (/\b(tools|tooling|devops|git)\b/.test(ql)) {
    return `**Tooling**: ${s.tools.join(", ")}. He's especially fluent in the Maven + Spring + Postman + Swagger workflow for backend services, and the Electron + electron-builder + NSIS pipeline for shipping desktop apps.`;
  }

  // General "what are your skills"
  const sections: string[] = [];
  for (const [category, items] of Object.entries(s) as [string, string[]][]) {
    const label = category[0].toUpperCase() + category.slice(1).replace(/([A-Z])/g, " $1");
    sections.push(`**${label}:** ${items.join(", ")}`);
  }
  const closers = [
    `Want to drill into any one area — Java/Spring AI, MERN, MCP, or databases?`,
    `Ask about a specific area: *"his Java skills"*, *"MCP work"*, *"MERN projects"*, etc.`,
    `Curious about how he uses any of these in a real project? Just ask.`,
  ];
  return `Here's ${profile.shortName}'s technical stack at a glance:

${sections.join("\n\n")}

${pick(closers, seed)}`;
}

// ── Soft Skills ───────────────────────────────────────────────────────
function answerSoftSkills(q: string, seed: number): string {
  const ql = q.toLowerCase();
  const list = profile.softSkills;

  // Specific soft-skill detection — answer about just that one
  const single = list.find((s) => {
    const n = s.name.toLowerCase();
    return (
      ql.includes(n.split(" ")[0]) ||
      (n.includes("ownership") && /\bownership\b|\bend.?to.?end\b/.test(ql)) ||
      (n.includes("communication") && /\bcommunication\b|\bwriting\b|\bdocs?\b/.test(ql)) ||
      (n.includes("collaboration") && /\bcollaborat|\bteamwork\b|\bcross.?team\b/.test(ql)) ||
      (n.includes("leadership") && /\bleadership\b|\bmentor/.test(ql)) ||
      (n.includes("learner") && /\blearn|\bcurious|\bcuriosity\b/.test(ql)) ||
      (n.includes("problem") && /\bproblem|\bdebug/.test(ql)) ||
      (n.includes("agile") && /\bagile\b|\bsprint\b/.test(ql)) ||
      (n.includes("adaptable") && /\badapt|\bflexible\b|\bversatile\b/.test(ql)) ||
      (n.includes("self-motivated") && /\bself|\bindependent|\bremote\b/.test(ql)) ||
      (n.includes("stakeholder") && /\bstakeholder|\bsenior|\binterface\b/.test(ql)) ||
      (n.includes("time") && /\btime\b|\bbalanc|\bjuggl/.test(ql))
    );
  });

  if (single) {
    return `**${single.name}** — yes, ${profile.shortName} demonstrates this clearly.

${single.evidence}

Want to hear about his other soft skills, or his technical stack?`;
  }

  const openers = [
    `Here are the soft skills ${profile.shortName} brings to a team, each with concrete evidence from his work:`,
    `Beyond the tech, here's how ${profile.shortName} operates day-to-day:`,
    `${profile.shortName}'s soft-skill profile, grounded in real internship + project evidence:`,
  ];

  const blocks = list.map((s) => `**${s.name}** — ${s.evidence}`);

  return `${pick(openers, seed)}

${blocks.join("\n\n")}

Want a deep dive on any one (e.g. *"his leadership"* or *"his communication"*)?`;
}

// ── Projects (with sub-intent for specific projects) ─────────────────
function answerProjects(q: string, seed: number): string {
  const ql = q.toLowerCase();
  const projects = profile.projects;

  // Specific project detection
  const project = projects.find((p) => {
    const name = p.name.toLowerCase();
    return (
      ql.includes(name) ||
      // shorthand matches
      (name.includes("mcp") && /\bmcp\b/.test(ql)) ||
      (name.includes("horizon") && /\bhorizon\b|\bconnector/.test(ql)) ||
      (name.includes("lifecare") && /\blifecare\b|\bblood\b|\bhealthcare\b|\bhealth\b/.test(ql)) ||
      (name.includes("smartglass") && /\bsmart.?glass\b|\bmagorix\b/.test(ql)) ||
      (name.includes("map tracker") && /\bmap\b|\btracker\b|\bgeolocation\b|\bcloudplay\b/.test(ql))
    );
  });

  if (project) {
    return `**${project.name}**

${project.description}

**Tech:** ${project.tech.join(" · ")}${project.link ? `\n**Link:** ${project.link}` : ""}

Want to compare it to his other projects, or get the deeper architectural story?`;
  }

  // "best", "favourite", "top" → single highlight
  if (/\b(best|favou?rite|top|biggest|main|coolest|impressive)\b/.test(ql)) {
    const top = projects.find((p) => p.highlight) ?? projects[0];
    return `His standout right now is **${top.name}**.

${top.description}

**Tech:** ${top.tech.join(" · ")}

Other strong picks: ${projects
      .filter((p) => p.name !== top.name)
      .slice(0, 2)
      .map((p) => `*${p.name}*`)
      .join(", ")}. Ask about any of them for the deep dive.`;
  }

  // "how many" → just the count + names
  if (/\b(how many|count|number of)\b/.test(ql)) {
    return `${profile.shortName} has **${projects.length} notable projects** on file:

${projects.map((p, i) => `${i + 1}. **${p.name}**${p.highlight ? " ⭐" : ""}`).join("\n")}

Ask about any one for the full story.`;
  }

  // Default: list highlights with rotating opener
  const highlights = projects.filter((p) => p.highlight);
  const list = (highlights.length ? highlights : projects).slice(0, 4);
  const blocks = list.map(
    (p, i) =>
      `**${i + 1}. ${p.name}**\n${p.description}\n*Tech:* ${p.tech.join(", ")}${p.link ? `\n[View](${p.link})` : ""}`,
  );
  const openers = [
    `Here are ${profile.shortName}'s standout projects:`,
    `These are the projects he'd lead with in an interview:`,
    `His most representative work — production stuff, not just demos:`,
  ];
  return `${pick(openers, seed)}

${blocks.join("\n\n")}

Ask about a specific one (*MCP server*, *Digital Horizon*, *LifeCare*) for a deeper dive.`;
}

// ── Experience (with company sub-intent) ──────────────────────────────
function answerExperience(q: string, seed: number): string {
  const ql = q.toLowerCase();
  const exp = profile.experience;

  if (exp.length === 0) {
    return `${profile.shortName} is currently focused on building projects. Ask me about his projects or skills instead.`;
  }

  const company = exp.find((e) => ql.includes(e.company.toLowerCase().split(" ")[0]));
  if (company) {
    return `**${company.role}** — *${company.company}* (${company.period})

${company.description}`;
  }

  if (/\b(current|currently|now|present|latest)\b/.test(ql)) {
    const current = exp[0];
    return `Right now, ${profile.shortName} is a **${current.role}** at **${current.company}** (${current.period}).

${current.description}`;
  }

  if (/\b(how many|count|total|number of)\b/.test(ql)) {
    return `${profile.shortName} has completed **${exp.length} internships** so far:

${exp.map((e, i) => `${i + 1}. **${e.role}** — ${e.company} *(${e.period})*`).join("\n")}

Ask about any of them for the full scope.`;
  }

  const blocks = exp.map(
    (e) => `**${e.role}** — *${e.company}* (${e.period})\n${e.description}`,
  );
  const openers = [
    `${profile.shortName}'s professional experience, most recent first:`,
    `Here's the full work history:`,
    `Across ${exp.length} internships, here's where he's been:`,
  ];
  return `${pick(openers, seed)}

${blocks.join("\n\n")}`;
}

// ── Education ─────────────────────────────────────────────────────────
function answerEducation(seed: number): string {
  const blocks = profile.education.map(
    (e) =>
      `**${e.degree}**\n${e.institution} · ${e.year}${e.details ? `\n${e.details}` : ""}`,
  );
  const openers = [
    `${profile.shortName}'s academic background:`,
    `Education-wise, here's the journey:`,
    `Here's where ${profile.shortName} studied:`,
  ];
  return `${pick(openers, seed)}

${blocks.join("\n\n")}`;
}

// ── Achievements ──────────────────────────────────────────────────────
function answerAchievements(seed: number): string {
  if (profile.achievements.length === 0) {
    return `${profile.shortName} is constantly building. Ask about his projects or skills.`;
  }
  const openers = [
    `Key achievements:`,
    `The greatest hits:`,
    `Highlights worth calling out:`,
  ];
  return `${pick(openers, seed)} for ${profile.shortName}:

${profile.achievements.map((a) => `- ${a}`).join("\n")}`;
}

// ── Contact ───────────────────────────────────────────────────────────
function answerContact(q: string, seed: number): string {
  const ql = q.toLowerCase();
  const c = profile.contact as Record<string, string | undefined>;

  if (/\bemail\b|\bmail\b/.test(ql) && c.email) {
    return `${profile.shortName}'s email is **${c.email}**. Drop him a line — he replies fast.`;
  }
  if (/\bphone\b|\bcall\b|\bnumber\b|\bwhatsapp\b/.test(ql) && c.phone) {
    return `You can reach ${profile.shortName} on **${c.phone}** (also WhatsApp). Email — **${c.email}** — usually gets the fastest response.`;
  }
  if (/\blinkedin\b/.test(ql) && c.linkedin) {
    return `${profile.shortName} is on LinkedIn here: ${c.linkedin}`;
  }
  if (/\bgithub\b|\brepo\b|\bcode\b/.test(ql) && c.github) {
    return `Browse his code on GitHub: ${c.github}`;
  }

  const openers = [
    `Here's how to reach ${profile.shortName}:`,
    `Easiest ways to get in touch:`,
    `Pick whichever works for you:`,
  ];
  return `${pick(openers, seed)}

${contactBlock()}

Email is fastest for opportunities and recruiter conversations.`;
}

// ── Hire pitch ────────────────────────────────────────────────────────
function answerHire(seed: number): string {
  const c = profile.contact as Record<string, string | undefined>;
  const variants = [
    `Here's the elevator pitch for ${profile.shortName}:

- **Rare junior profile** — ships production **Gen-AI infra (Spring AI + Model Context Protocol)** alongside full MERN + Java/Spring Boot work
- **Real impact**, not just demos: compressed a 2–3 hour developer workflow to **under 5 minutes per endpoint** at Amdocs
- **Strong academics** — MCA at **NIT Agartala** (CGPA **8.09**), **JNU AIR 42**, **NIMCET AIR 711**
- **${profile.experience.length} internships** across Gen-AI, MERN, full-stack, and frontend roles
- **${profile.currentStatus}**`,

    `Why ${profile.shortName} is worth a closer look:

1. He's already shipping **production Model Context Protocol (MCP) servers in Java 17 + Spring AI** at Amdocs — most junior engineers haven't even touched MCP yet.
2. He thinks like a product engineer: at Amdocs he turned a 2–3 hour manual connector workflow into a sub-5-minute experience, packaged as an Electron desktop app.
3. He's full-stack across **two ecosystems**: MERN (LifeCare healthcare platform with JWT + Razorpay) and JVM (Spring Boot + Spring AI).
4. Academic signal is strong: **NIT Agartala MCA · 8.09 CGPA · JNU AIR 42 · NIMCET AIR 711**.`,

    `Quick recruiter-grade summary of ${profile.shortName}:

| | |
|---|---|
| **Education** | MCA, NIT Agartala (CGPA 8.09) — JNU AIR 42, NIMCET AIR 711 |
| **Current role** | Software Engineering Intern @ **Amdocs** (Jan–Jun 2026) |
| **Headline work** | Spring AI MCP Server · Digital Horizon Connectors · LifeCare (MERN) |
| **Strongest stack** | Java 17 / Spring Boot / Spring AI / MCP · React / Node / Express · MongoDB |
| **Availability** | Open to full-time SDE / Full-Stack / Gen-AI roles from **mid-2026** |`,
  ];

  return `${pick(variants, seed)}

**Best next step:** ${c.email ? `email **${c.email}**` : "use the contact links above"}${c.linkedin ? ` or reach out on LinkedIn` : ""}.`;
}

// ── Learning ──────────────────────────────────────────────────────────
function answerLearning(seed: number): string {
  const openers = [
    `${profile.shortName} is currently going deep on:`,
    `What's on his learning radar right now:`,
    `Topics he's actively studying:`,
  ];
  return `${pick(openers, seed)}

${profile.currentlyLearning.map((s) => `- ${s}`).join("\n")}`;
}

// ── Availability ──────────────────────────────────────────────────────
function answerAvailability(): string {
  return `${profile.currentStatus}

The fastest way to discuss timelines or specific opportunities is to email **${profile.contact.email}** or call **${profile.contact.phone}**.`;
}

// ── Location ──────────────────────────────────────────────────────────
function answerLocation(seed: number): string {
  const variants = [
    `${profile.shortName} is based in **${profile.location}** and is open to **remote, hybrid, and on-site** roles anywhere in India (and remote globally). ${profile.currentStatus}`,
    `Currently in **${profile.location}**. Comfortable relocating for the right role and equally comfortable shipping remotely.`,
    `**${profile.location}** — but flexible. He's open to remote, hybrid, or relocation for a strong-fit role.`,
  ];
  return pick(variants, seed);
}

// ── Greeting ──────────────────────────────────────────────────────────
function answerGreeting(seed: number): string {
  const variants = [
    `Hi there! I'm ${profile.shortName}'s personal AI assistant. Ask me anything about his **skills, projects, experience**, or **how to reach him**.`,
    `Hey 👋 You've reached ${profile.shortName}'s AI. I can answer pretty much anything about his work, stack, and projects.`,
    `Hello! I'm here to help you get to know **${profile.fullName}** — his Gen-AI work, MERN + Java/Spring full-stack experience, internships, and more.`,
  ];
  return `${pick(variants, seed)}

A few good starting points:
- *"What are his strongest skills?"*
- *"Tell me about the Amdocs MCP server."*
- *"Why should I hire him?"*
- *"How can I contact him?"*`;
}

// ── Thanks / smalltalk ────────────────────────────────────────────────
function answerThanks(seed: number): string {
  const variants = [
    `You're welcome! If you'd like to take the conversation further, the fastest line to ${profile.shortName} is **${profile.contact.email}**.`,
    `Anytime 🙂 For anything more concrete, ping him directly at **${profile.contact.email}** or on **LinkedIn**.`,
    `Glad it helped! Reach ${profile.shortName} at **${profile.contact.email}** if you want to take this offline.`,
  ];
  return pick(variants, seed);
}

function answerSmalltalk(seed: number): string {
  const variants = [
    `I'm an AI, so I'm always shipping 🙂 But back to ${profile.shortName} — want to hear about his Gen-AI work at Amdocs, his MERN projects, or his stack?`,
    `Doing great, thanks for asking! What can I tell you about ${profile.shortName} — projects, skills, experience, or how to get in touch?`,
    `All good on my end. Anything you'd like to know about ${profile.shortName} — Java/Spring AI work, MERN projects, or his hiring availability?`,
  ];
  return pick(variants, seed);
}

// ── Unknown (uses the actual query) ───────────────────────────────────
function answerUnknown(query: string, seed: number): string {
  const trimmed = query.trim().replace(/\s+/g, " ").slice(0, 140);
  const variants = [
    `I don't have a specific answer to *"${trimmed}"* on file, but I do know a lot about **${profile.fullName}**.`,
    `That one's outside what I have in ${profile.shortName}'s profile, but here's what I *can* tell you about him:`,
    `Hmm, no specific info on *"${trimmed}"*. I'd love to help with anything about ${profile.shortName} though — try one of these:`,
  ];
  return `${pick(variants, seed)}

- His **skills** — Java, Spring Boot, Spring AI, React, Node.js, MERN, Model Context Protocol
- His **projects** — Amdocs MCP server, Digital Horizon Connectors, LifeCare (MERN healthcare)
- His **experience** at ${profile.experience.map((e) => e.company).slice(0, 3).join(", ")} and more
- His **education** — MCA at **NIT Agartala** (CGPA 8.09)
- His **achievements** — JNU AIR 42, NIMCET AIR 711
- **How to contact** him — ${profile.contact.email}

What would you like to dig into?`;
}

// ── Public API ────────────────────────────────────────────────────────
export function generateLocalAnswer(query: string): string {
  const intent = detectIntent(query);
  const seed = hash(query.toLowerCase().trim());

  switch (intent) {
    case "greeting":
      return answerGreeting(seed);
    case "identity":
      return answerIdentity(seed);
    case "skills":
      return answerSkills(query, seed);
    case "softSkills":
      return answerSoftSkills(query, seed);
    case "projects":
      return answerProjects(query, seed);
    case "experience":
      return answerExperience(query, seed);
    case "education":
      return answerEducation(seed);
    case "achievements":
      return answerAchievements(seed);
    case "contact":
      return answerContact(query, seed);
    case "hire":
      return answerHire(seed);
    case "learning":
      return answerLearning(seed);
    case "availability":
      return answerAvailability();
    case "location":
      return answerLocation(seed);
    case "thanks":
      return answerThanks(seed);
    case "smalltalk":
      return answerSmalltalk(seed);
    default:
      return answerUnknown(query, seed);
  }
}
