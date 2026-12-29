// Project content lives here. Featured work appears on the homepage, in this order.
// demo adds an interactive demo. Each featured slug also needs a picture in project-dots.js.
// The DaveBuilds index lists every entry with a real storyUrl.
/* exported PROJECTS */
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
      { label: "Android build", url: "https://expo.dev/accounts/hennit_dave/projects/matinee/builds/9e86029e-fe0d-4dbc-8475-f96b5473632b" },
      { label: "Landing page", url: "/matinee" },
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
      src: "assets/projects/matinee-seats-360.jpg",
      srcset: "assets/projects/matinee-seats-360.jpg 360w, assets/projects/matinee-seats-720.jpg 720w",
      width: 720, height: 1600,
      alt: "Matinee Pick your seats screen with seat map grid, wheelchair spaces, state legend and price bar",
      caption: "SeatMap with available, held, sold and wheelchair states",
      portrait: true
    }, {
      src: "assets/projects/matinee-tickets-saved-360.jpg",
      srcset: "assets/projects/matinee-tickets-saved-360.jpg 360w, assets/projects/matinee-tickets-saved-720.jpg 720w",
      width: 720, height: 1600,
      alt: "Matinee Tickets screen listing three upcoming bookings, each marked Ready and Saved on this phone",
      caption: "Tickets: saved on the phone, so they open without a signal",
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
    slug: "peerconnect",
    featured: true,
    demo: "request",
    name: "PeerConnect",
    description: "A peer-to-peer tutoring app for college and university students. Anyone can ask for help in a subject they struggle with, and tutor in a subject they're good at. One account does both.",
    role: "Built solo as a capstone project, in phases with an AI coding agent working under written build rules.",
    note: "Most rules are enforced in the database, not the UI. Everything runs on free tiers.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "TanStack Query", "Zustand", "Digital Samba", "Vercel"],
    liveDemo: "https://peer-connect-tau.vercel.app",
    github: "https://github.com/Hennit-Dave/PeerConnect",
    storyImage: {
      src: "assets/projects/peerconnect-home-640.jpg",
      srcset: "assets/projects/peerconnect-home-640.jpg 640w, assets/projects/peerconnect-home-1280.jpg 1280w",
      width: 1280,
      height: 680,
      alt: "PeerConnect landing page with the headline Peer-to-peer academic help across any school and a drawing of two people on a video call"
    },
    storyUrl: "davebuilds-peerconnect.html",
    storyTeaser: "The rules that matter are enforced in the database, not the interface, and backed by 858 database test assertions and 245 unit tests."
  },
  {
    slug: "rota",
    featured: true,
    demo: "swap",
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
    featured: false,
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
  }
];
