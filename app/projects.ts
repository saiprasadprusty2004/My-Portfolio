export type Scene =
  | "energy"
  | "loan"
  | "support"
  | "comic"
  | "market"
  | "tasks"
  | "cube"
  | "sentiment"
  | "whiteboard"
  | "ledger"
  | "cluster"
  | "access"
  | "flashcards"
  | "call"
  | "calendar"
  | "chat"
  | "search"
  | "portfolio";

export type Project = {
  title: string;
  repo: string;
  summary: string;
  tags: string[];
  scene: Scene;
  action: string;
  stages: [string, string, string, string];
};

export const projects: Project[] = [
  {
    title: "Campus energy analysis",
    repo: "Energy-Wastage-Detection-in-Academic-Buildings",
    summary:
      "A notebook and dashboard for exploring wasted energy in academic buildings with K-means clustering and an ID3 decision tree.",
    tags: ["Python", "Pandas", "scikit-learn"],
    scene: "energy",
    action: "Check energy use",
    stages: ["Readings", "After hours", "Occupancy", "Flag waste"],
  },
  {
    title: "BorrowBuddy",
    repo: "Borrowbuddy",
    summary:
      "An offline campus lending app that helps students track borrowed items, due dates and returns with local reminders.",
    tags: ["React Native", "Expo", "SQLite"],
    scene: "loan",
    action: "Track a loan",
    stages: ["Item", "Borrowed", "Reminder", "Returned"],
  },
  {
    title: "SupportPilot AI",
    repo: "SupportPilot-AI",
    summary:
      "LangGraph agents route support tickets through Salesforce and ask a human to approve sensitive actions. The platform completed 100 of 100 simulated tasks across 20 concurrent clients.",
    tags: ["FastAPI", "React", "PostgreSQL", "LangGraph"],
    scene: "support",
    action: "Route a ticket",
    stages: ["Request", "AI agent", "Approval", "Salesforce"],
  },
  {
    title: "ComicCraft AI",
    repo: "Comic-Craft-AI",
    summary:
      "A comic strip generator built during my research at Ganpat University. It turns a story into illustrated panels using Stable Diffusion, ControlNet and LoRA.",
    tags: ["Python", "Stable Diffusion", "ControlNet", "LoRA"],
    scene: "comic",
    action: "Build a strip",
    stages: ["Prompt", "Dusk", "Signal", "Discovery"],
  },
  {
    title: "Noir Market · E-commerce",
    repo: "E-Commerce-Platform",
    summary:
      "A React storefront with indexed product searches, authenticated accounts and transactional checkout.",
    tags: ["React", "Express", "PostgreSQL"],
    scene: "market",
    action: "Run checkout",
    stages: ["Catalog", "Cart", "Checkout", "Order"],
  },
  {
    title: "HowerFlow",
    repo: "HowerFlow",
    summary:
      "A task planner that turns inbox entries into structured tasks, sorts them by urgency and importance, and schedules work in Google Calendar.",
    tags: ["MongoDB", "Express", "React", "Node.js"],
    scene: "tasks",
    action: "Sort a task",
    stages: ["Inbox", "Review", "Priority", "Calendar"],
  },
  {
    title: "Rubik’s Cube solver",
    repo: "rubicsCubeSolver",
    summary:
      "A C++ puzzle solver with a cube model, scanner and pattern databases for exploring move sequences.",
    tags: ["C++", "CMake", "Search"],
    scene: "cube",
    action: "Turn the cube",
    stages: ["Start", "Top turn", "Reverse", "Restored"],
  },
  {
    title: "Review sentiment",
    repo: "Product_Review_Sentiment",
    summary:
      "Our team compared three deep learning models on 20,000 Amazon Polarity reviews to classify positive and negative feedback.",
    tags: ["MLP", "TextCNN", "BiLSTM"],
    scene: "sentiment",
    action: "Animate classification",
    stages: ["Reviews", "Features", "Models", "Sentiment"],
  },
  {
    title: "Collaborative whiteboard",
    repo: "realTimeCollaborativeWhiteboard",
    summary:
      "A shared drawing canvas that uses a Socket.IO backend to relay updates between connected browsers.",
    tags: ["JavaScript", "Express", "Socket.IO"],
    scene: "whiteboard",
    action: "Sync a stroke",
    stages: ["Sketch", "Sun", "Landscape", "Synced"],
  },
  {
    title: "Banking & Payments",
    repo: "Event-Driven-Banking-Payments-Platform",
    summary:
      "Idempotent APIs and a double-entry ledger keep concurrent payments consistent. Kafka handles retries and duplicate events. All 34 automated backend tests passed.",
    tags: ["Node.js", "Kafka", "Redis", "PostgreSQL"],
    scene: "ledger",
    action: "Send a payment",
    stages: ["Accounts", "Transfer", "Posting", "Balanced"],
  },
  {
    title: "ClusterGuard",
    repo: "ClusterGuard-Linux-Cluster-Monitoring-Auto-Remediation-System",
    summary:
      "Three Linux nodes report health every 15 seconds. Two-stage checks validate failures before recovery, tested across five fault-injection scenarios.",
    tags: ["Python", "Bash", "Prometheus", "Grafana"],
    scene: "cluster",
    action: "Simulate failure",
    stages: ["Healthy", "Fault detected", "Validating", "Recovered"],
  },
  {
    title: "AccessGuard",
    repo: "AccessGuard",
    summary:
      "An identity governance platform for employees and service accounts. It models access requests, policy checks, role changes and periodic reviews.",
    tags: ["Java", "RBAC", "ABAC"],
    scene: "access",
    action: "Trace a request",
    stages: ["Identity", "Role", "Policy", "Decision"],
  },
  {
    title: "CogniDeck",
    repo: "CongniDeck",
    summary:
      "A browser-based learning project built with HTML, JavaScript and CSS.",
    tags: ["HTML", "CSS", "JavaScript"],
    scene: "flashcards",
    action: "Flip the deck",
    stages: ["Question", "Answer", "Review", "Next card"],
  },
  {
    title: "Plivo calling app",
    repo: "Plivo-API-Assignment",
    summary:
      "A web interface for starting a phone call through the Plivo API, backed by a JavaScript server.",
    tags: ["JavaScript", "Plivo"],
    scene: "call",
    action: "Visualize a call",
    stages: ["Dial", "Ringing", "Talking", "End call"],
  },
  {
    title: "HowerFlow · Spring Boot",
    repo: "howerflow-springboot",
    summary:
      "A Java implementation of an Eisenhower Matrix planner with AI-assisted task classification, focus blocks and daily reviews.",
    tags: ["Spring Boot", "Java", "React", "TypeScript"],
    scene: "calendar",
    action: "Plan a focus block",
    stages: ["Task", "Classify", "Schedule", "Review"],
  },
  {
    title: "Real-time chat",
    repo: "rtchat",
    summary:
      "A chat application combining live messages and sentiment analysis.",
    tags: ["JavaScript", "Sentiment analysis"],
    scene: "chat",
    action: "Send a message",
    stages: ["Message", "Typing", "Reply", "Sentiment"],
  },
  {
    title: "Algorithms notebook",
    repo: "DSA",
    summary:
      "My study notes on binary search, trees, graphs, dynamic programming and other problem-solving techniques.",
    tags: ["DSA", "Study notes"],
    scene: "search",
    action: "Find 23",
    stages: ["Array", "Midpoint", "Narrow", "Found"],
  },
  {
    title: "My Portfolio",
    repo: "My-Portfolio",
    summary:
      "The site you’re browsing. Interactive keyboard shortcuts and 3D project scenes run alongside a lightweight mode for reduced motion.",
    tags: ["Next.js", "Three.js", "TypeScript"],
    scene: "portfolio",
    action: "Explore the layers",
    stages: ["Layout", "Keyboard", "Lights", "Render"],
  },
];

export const otherRepos = [
  {
    repo: "AWS-Infrastructure-Automation-Monitoring",
    title: "AWS infrastructure automation",
  },
  {
    repo: "Linux-Systems-Performance-Profiler",
    title: "Linux performance profiler",
  },
  { repo: "LLVM-Compiler-Optimizer", title: "LLVM compiler optimizer" },
  { repo: "GPU-Accelerated-Compute-Engine", title: "GPU compute engine" },
  { repo: "react", title: "React learning" },
  { repo: "MagiskOnWSA", title: "MagiskOnWSA", fork: true },
];
