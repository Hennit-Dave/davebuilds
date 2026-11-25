// Project content lives here. Featured work appears on the homepage;
// only entries with a real storyUrl appear on the DaveBuilds index.
/* exported PROJECTS */
const LEGACY_STORIES = [
  {
    slug: "portfolio",
    featured: false,
    name: "This Portfolio",
    description: "The site you are on right now — built with AI-assisted development as a place to show finished work and document the process behind it.",
    storyTeaser: "The reasoning behind the terminal-meets-canvas identity, why Projects and DaveBuilds had to stay structurally separate, and what I would still change.",
    stack: ["HTML", "CSS", "JavaScript"],
    cover: ["#283542", "#3E4A59"],
    badges: ["AI-assisted"],
    liveDemo: "https://www.davebuilds.design",
    dateCompleted: "June 2026",
    readingTime: "6 min read",
    storyUrl: "davebuilds-portfolio.html"
  },
  {
    slug: "taskflow",
    featured: false,
    badges: ["AI-assisted"],
    name: "TaskFlow",
    description: "A full-stack task management app with list and calendar views, subtasks, priorities, and an activity feed — built end to end on a real REST API.",
    storyTeaser: "The real stack behind a full-stack build — Express, SQLite, and JWT auth — plus the future features already scaffolded in the codebase and waiting to be wired up.",
    stack: ["Node.js", "Express", "SQLite", "JWT"],
    cover: ["#0E7490", "#155E75"],
    thumbnail: "assets/taskflow/dashboard-1000.webp",
    thumbnailWidth: 1000, thumbnailHeight: 573,
    thumbnailAlt: "TaskFlow dashboard with task stats, analytics and a new task form",
    liveDemo: "https://taskflow-fqay.onrender.com/html/index.html",
    github: "https://github.com/Hennit-Dave/TaskFlow",
    dateCompleted: "July 4, 2026",
    readingTime: "8 min read",
    storyUrl: "davebuilds-taskflow.html"
  },
  {
    slug: "lumiere",
    featured: false,
    name: "Lumière",
    description: "A luxury beauty and jewelry brand concept — a fully designed landing page built visually in Framer, no code involved.",
    storyTeaser: "A freestyle exploration in pure visual design — the brand, the palette, the type pairing, and an honest look at what's still unfinished.",
    stack: ["Framer"],
    cover: ["#C0617A", "#2A1A1E"],
    thumbnail: "assets/lumiere/hero-1000.webp",
    thumbnailWidth: 1000, thumbnailHeight: 479,
    thumbnailAlt: "Lumière landing page with a Beauty Crafted for You headline and lifestyle photo",
    liveDemo: "https://happier-shortbread-762754.framer.app/",
    dateCompleted: "July 15, 2026",
    readingTime: "6 min read",
    storyUrl: "davebuilds-lumiere.html"
  }
];

const PROJECTS = [
  {
    slug: "matinee",
    featured: true,
    name: "Matinee",
    description: "A cinema ticket-booking app built to survive opening night: thousands of people trying to grab the same seats in the same minute without ever selling one twice.",
    role: "Did the research and set the design and requirements, then used AI to build the React Native app, Node/Express backend and deployment; reviewed and tested the output.",
    note: "Payments run in Stripe test mode (the real flow, no real money). Identity uses an anonymous per-device key rather than cross-device accounts.",
    stack: ["React Native", "Expo", "Node.js", "Express", "TypeScript", "PostgreSQL (Neon)", "Redis (Railway)", "BullMQ", "Stripe"],
    badges: ["Live API", "Android build", "AI-assisted"],
    links: [
      { label: "Android build", url: "https://expo.dev/accounts/hennit_dave/projects/matinee/builds/ef7c7345-80bd-43cf-a9bf-1d5f534817e7" },
      { label: "App code", url: "https://github.com/Hennit-Dave/matinee-mobile" },
      { label: "Backend code", url: "https://github.com/Hennit-Dave/matinee-server" },
      { label: "Figma", url: "https://figma.com/design/76VKO0l9gGt5YMNYtH8yvM" }
    ],
    images: [{
      src: "assets/projects/matinee-home-360.jpg",
      srcset: "assets/projects/matinee-home-360.jpg 360w, assets/projects/matinee-home-720.jpg 720w",
      width: 720, height: 1600,
      alt: "Matinee mobile home screen showing a featured film, See showtimes button, Now playing posters and floating bottom navigation",
      caption: "Home screen",
      portrait: true
    }, {
      src: "assets/projects/matinee-tickets-360.jpg",
      srcset: "assets/projects/matinee-tickets-360.jpg 360w, assets/projects/matinee-tickets-720.jpg 720w",
      width: 720, height: 1600,
      alt: "Matinee Tickets screen listing upcoming bookings with Ready and Confirming status badges",
      caption: "Tickets: Ready and Confirming states",
      portrait: true
    }],
    storyUrl: "davebuilds-matinee.html",
    storyTeaser: "Designing a 19-component Figma token system and a Redis, Postgres and BullMQ booking backend load-tested to 500 concurrent users with zero double bookings.",
    storyImageIndex: 0,
    storyBadges: ["Live API", "Android build", "AI-assisted"],
    storyStack: ["React Native", "Expo", "Express", "PostgreSQL", "Redis", "BullMQ", "Stripe"],
    readingTime: "6 min read"
  },
  {
    slug: "rota",
    featured: true,
    name: "Rota",
    description: "A shift-scheduling mobile app for small teams like cafés, clinics and shops, with role-based permissions, shift swaps, offline schedules and server-prorated per-seat billing.",
    role: "Designed in Figma and built end to end in about four weeks as my bootcamp graduation project, directing AI coding agents from one shared rules file and reviewing every slice.",
    note: "Stripe integration runs in test mode only; live-payment eligibility has not been verified. Runs live on Northflank with an Android release build.",
    stack: ["React Native", "Expo", "TypeScript", "TanStack Query", "Node.js", "Express", "Prisma", "PostgreSQL (Neon)", "Valkey", "BullMQ", "Stripe"],
    badges: ["Live API", "Android build", "AI-assisted"],
    links: [
      { label: "Android build", url: "https://expo.dev/accounts/hennitdave/projects/rota/builds/a7d7a16c-6699-493a-b139-c7ce640d1c9f" },
      { label: "GitHub", url: "https://github.com/Hennit-Dave/rota" },
      { label: "Demo video", url: "https://lnkd.in/p/dn2k73bD" }
    ],
    images: [{
      src: "assets/projects/rota-team-360.jpg",
      srcset: "assets/projects/rota-team-360.jpg 360w, assets/projects/rota-team-720.jpg 720w",
      width: 720, height: 1600,
      alt: "Rota mobile app Team screen for Dave's Cafe listing three active members with Owner and Staff roles",
      caption: "Team roster showing Owner and Staff roles",
      portrait: true
    }],
    storyUrl: "davebuilds-rota.html",
    storyTeaser: "Server-calculated proration, Postgres-first background jobs, two Neon database shards with read-your-own-writes, and 200-user load testing on free infrastructure.",
    storyImageIndex: 0,
    storyBadges: ["Live API", "Android build", "AI-assisted"],
    storyStack: ["React Native", "Expo", "Express", "Prisma", "PostgreSQL", "Valkey", "BullMQ", "Stripe"],
    dateCompleted: "Nov 10, 2026",
    readingTime: "6 min read"
  },
  {
    slug: "freelance-marketplace-api",
    featured: true,
    name: "Freelance Marketplace API",
    description: "A public REST API for a freelance marketplace with five resources, validation and rate limiting.",
    role: "Designed the API and directed an AI agent to build it; reviewed and tested the output.",
    stack: ["Next.js 14", "strict TypeScript", "Prisma", "PostgreSQL (Neon)", "Zod", "Upstash Redis", "Vercel"],
    badges: ["Live"],
    liveDemo: "https://freelancemarketplaceapi.vercel.app/consumer",
    github: "https://github.com/Hennit-Dave/freelancemarketplace-API",
    images: [{
      src: "assets/projects/api-consumer-640.jpg",
      srcset: "assets/projects/api-consumer-640.jpg 640w, assets/projects/api-consumer-1280.jpg 1280w",
      width: 2378, height: 1714,
      alt: "Gigs list with a category filter on the API's consumer page",
      caption: "Consumer page showing seeded sample data"
    }],
    storyUrl: "davebuilds-freelance-marketplace-api.html",
    storyTeaser: "From brief and data model to a deployed API: directing an agent, testing real services and reviewing the tradeoffs."
  },
  {
    slug: "order-confirmation-jobs",
    featured: false,
    name: "Order Confirmation Jobs",
    description: "A background job system that sends order confirmation emails, with retries, a dead-letter page and stuck-job recovery. Postgres is the queue.",
    role: "Designed the job flow and directed an AI agent to build it.",
    note: "Delivery is at-least-once with an idempotency guard. The email is sent before sentAt is written, so a retry can send it again.",
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL (FOR UPDATE SKIP LOCKED)", "Nodemailer"],
    badges: ["Runs locally, not deployed"],
    github: "https://github.com/Hennit-Dave/orderconfirmationjobs",
    images: [{
      src: "assets/projects/order-idempotency-640.jpg",
      srcset: "assets/projects/order-idempotency-640.jpg 640w, assets/projects/order-idempotency-1280.jpg 1280w",
      width: 2372, height: 1406,
      alt: "Terminal showing the same order posted twice and the same job id returned",
      caption: "Idempotency check: a repeated orderId returns the same job"
    }],
    storyUrl: "davebuilds-order-confirmation-jobs.html",
    storyTeaser: "Postgres as the queue: atomic claims, retries with backoff, a dead-letter page and stuck-job recovery, checked with screenshots of every failure path.",
    storyBadges: ["AI-assisted"],
    storyStack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Nodemailer"],
    readingTime: "3 min read"
  },
  {
    slug: "phunmix-delight",
    featured: false,
    name: "Phunmix Delight",
    description: "A promotional site for my sister's cocktail, mocktail and finger-food business in Lagos, built with AI-assisted development.",
    role: "Wrote the brief and prompts, gathered her logo, photos and contact details, reviewed and iterated on the output.",
    stack: ["React", "Vite", "React Three Fiber", "liquid-glass-js"],
    badges: ["Live", "Family business site", "AI-assisted"],
    liveDemo: "https://phunmix-delight.vercel.app/",
    github: "https://github.com/Hennit-Dave/phunmix-delight",
    images: [{
      src: "assets/projects/phunmix-mobile-480.jpg",
      srcset: "assets/projects/phunmix-mobile-480.jpg 480w, assets/projects/phunmix-mobile-960.jpg 960w",
      width: 1125, height: 2314,
      alt: "Phunmix Delight gallery on a phone with a 'Make an enquiry' button",
      caption: "Mobile gallery and enquiry button",
      portrait: true
    }, {
      src: "assets/projects/phunmix-desktop-640.jpg",
      srcset: "assets/projects/phunmix-desktop-640.jpg 640w, assets/projects/phunmix-desktop-1280.jpg 1280w",
      width: 3014, height: 1828,
      alt: "Phunmix Delight desktop homepage with a blue cocktail and enquiry links",
      caption: "Desktop homepage"
    }],
    storyUrl: "davebuilds-phunmix-delight.html",
    storyTeaser: "A promo site for my sister's cocktail and finger-food business: the glass effect that failed silently and the screenshot checks that caught the visual bugs.",
    storyImageIndex: 1,
    storyBadges: ["AI-assisted", "Family business site"],
    storyStack: ["React", "Vite", "React Three Fiber", "liquid-glass-js"],
    readingTime: "3 min read"
  },
  ...LEGACY_STORIES
];
