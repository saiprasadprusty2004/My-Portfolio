import type { Scene } from "./projects";

type Guide = {
  instruction: string;
  options: string[];
  messages: (choice: number) => [string, string, string, string];
};
export const amounts = [500, 1000, 2000];
export const targets = [2, 5, 8, 12, 17, 23, 31];
export const cards = [
  ["HTTP", "Hypertext Transfer Protocol"],
  ["DNS", "Domain Name System"],
  ["API", "Application Programming Interface"],
];
export const keyNames = ["React", "Python", "Neovim"];
export const guides: Record<Scene, Guide> = {
  rivet: {
    instruction: "Choose a calculator bug to review the patch and its test.",
    options: ["Add", "Multiply"],
    messages: (i) => [
      i ? "2 × 3 returns 5" : "2 + 3 returns −1",
      i ? "Replace + with *" : "Replace − with +",
      i ? "Test passed · 2 × 3 = 6" : "Test passed · 2 + 3 = 5",
      "Approved · calculator.js updated",
    ],
  },
  practice: {
    instruction: "Pick an exercise to resume a draft and reveal a hint.",
    options: ["Two sum", "Rate limiter"],
    messages: (i) => [
      "Today · 2 exercises",
      i ? "Draft · track request times" : "Draft · compare every pair",
      i ? "Hint · refill a token bucket" : "Hint · look up the complement",
      i
        ? "Review · revisit burst limits"
        : "Review · explain the O(n) solution",
    ],
  },
  llvm: {
    instruction: "Choose an expression to see how LLVM simplifies it.",
    options: ["Fold constants", "Remove identity"],
    messages: (i) => [
      i ? "Input · x × 1" : "Input · 6 × 7",
      i ? "IR · mul i32 %x, 1" : "IR · mul i32 6, 7",
      i ? "The multiply is redundant" : "6 × 7 → 42 at compile time",
      i ? "Check · x = 9 gives 9" : "Check · both return 42",
    ],
  },
  keydock: {
    instruction: "Choose how to restore laptop input.",
    options: ["Unplug", "Ctrl + Alt + K"],
    messages: (i) => [
      "Laptop keys active",
      "Saved keyboard found",
      "Laptop keys paused",
      i ? "Both keyboards active" : "Laptop keys restored",
    ],
  },
  energy: {
    instruction: "Tap a building to compare power use with occupancy.",
    options: ["Lab A", "Library B"],
    messages: (i) => [
      i ? "Library B · 32 kWh" : "Lab A · 42 kWh",
      "Classes end at 18:00",
      i ? "12 readers · 18 kWh" : "Empty lab · 18 kWh",
      i ? "Occupied · normal use" : "Idle load flagged in Lab A",
    ],
  },
  loan: {
    instruction: "Tap an item to lend it to Mugu and track its return.",
    options: ["Calculator", "Book"],
    messages: (i) => [
      i ? "Book available" : "Calculator available",
      "Lent to Mugu",
      "Local reminder · due today",
      "Returned · loan closed",
    ],
  },
  support: {
    instruction: "Tap a ticket to see when the AI needs human approval.",
    options: ["Refund", "Sign-in"],
    messages: (i) => [
      i ? "I can’t sign in" : "I was charged twice",
      i ? "Agent checks account" : "Agent matches both charges",
      i ? "Reset link sent" : "Owner approves ₹499",
      "Salesforce case updated",
    ],
  },
  comic: {
    instruction: "Tap a panel to switch stories and build a new strip.",
    options: ["Moon rover", "Pine forest"],
    messages: (i) => [
      i ? "Prompt · a hidden forest" : "Prompt · a lost rover",
      i ? "Scene 1 · a clearing" : "Scene 1 · the landing",
      i ? "Scene 2 · sunset" : "Scene 2 · a signal",
      i ? "Scene 3 · nightfall" : "Scene 3 · two moons",
    ],
  },
  market: {
    instruction: "Tap a product to put it in the bag and preview checkout.",
    options: ["Headphones", "Watch"],
    messages: (i) => [
      "Choose a product",
      "1 item in bag",
      i ? "Checkout · ₹2,499" : "Checkout · ₹3,499",
      i ? "Watch ordered" : "Headphones ordered",
    ],
  },
  tasks: {
    instruction: "Tap a quadrant to set the urgency and importance of a task.",
    options: ["Do now", "Schedule", "Delegate", "Drop"],
    messages: (i) => [
      "Inbox · prepare slides",
      [
        "Urgent and important",
        "Important, not urgent",
        "Urgent, less important",
        "Low priority",
      ][i],
      "Priority assigned",
      [
        "Start now",
        "Friday · 10:00",
        "Assigned to a teammate",
        "Removed from plan",
      ][i],
    ],
  },
  cube: {
    instruction: "Tap a row to turn it. Watch the solver reverse the move.",
    options: ["Top", "Middle", "Bottom"],
    messages: (i) => [
      "Solved cube",
      ["Top layer +90°", "Middle layer +90°", "Bottom layer +90°"][i],
      "Inverse move −90°",
      "All faces restored",
    ],
  },
  sentiment: {
    instruction: "Tap the stars to swap reviews and compare model predictions.",
    options: ["Good review", "Bad review"],
    messages: (i) => [
      i ? "“The sound is muddy.”" : "“The sound is clear.”",
      i ? "Key word · muddy" : "Key word · clear",
      "MLP · TextCNN · BiLSTM",
      i ? "3 negative predictions" : "3 positive predictions",
    ],
  },
  whiteboard: {
    instruction: "Draw on the left board to sync your stroke, or try a preset.",
    options: ["Mountain", "Heart"],
    messages: () => [
      "Two browsers connected",
      "Sai draws a stroke",
      "Socket.IO sends points",
      "Mugu’s board is in sync",
    ],
  },
  ledger: {
    instruction:
      "Tap the coin to change the amount and follow both ledger entries.",
    options: ["₹500", "₹1,000", "₹2,000"],
    messages: (i) => [
      "Savings → Mugu",
      "Kafka sends ₹" + amounts[i],
      "Debit and credit posted",
      "Balanced · ₹9,000 total",
    ],
  },
  cluster: {
    instruction: "Tap a server to simulate a fault and watch it recover.",
    options: ["Node 1", "Node 2", "Node 3"],
    messages: (i) => [
      "All 3 nodes online",
      "Node " + (i + 1) + " stopped responding",
      "Second health check fails",
      "Node " + (i + 1) + " restored",
    ],
  },
  access: {
    instruction: "Tap the ID badge to switch roles and test the same policy.",
    options: ["Analyst", "Guest"],
    messages: (i) => [
      "Request · read reports",
      i ? "Role · guest" : "Role · analyst",
      "Check report permissions",
      i ? "Access denied" : "Read access granted",
    ],
  },
  flashcards: {
    instruction: "Tap the card to reveal the answer. Tap again to review it.",
    options: ["HTTP", "DNS", "API"],
    messages: (i) => [
      "What does " + cards[i][0] + " mean?",
      cards[i][1],
      "Marked as remembered",
      "Next card · " + cards[(i + 1) % 3][0],
    ],
  },
  call: {
    instruction: "Tap the left phone for a call or the right for a timeout.",
    options: ["Answer", "No answer"],
    messages: (i) => [
      "Call from browser",
      "Plivo · ringing",
      i ? "Waiting for pickup" : "Audio connected",
      i ? "No answer · timed out" : "Call ended",
    ],
  },
  chat: {
    instruction: "Tap the chat bubbles to change the reply and see its tone.",
    options: ["Happy", "Frustrated"],
    messages: (i) => [
      "How was the launch?",
      "Mugu is typing…",
      i ? "“It failed again.”" : "“It went great!”",
      i ? "Negative sentiment" : "Positive sentiment",
    ],
  },
  search: {
    instruction: "Tap a number to follow the comparisons in binary search.",
    options: targets.map(String),
    messages: (i) => {
      const value = targets[i],
        mid = i < 3 ? 1 : i > 3 ? 5 : 3;
      return [
        "Find " + value + " in 7 values",
        i === 3
          ? "12 matches"
          : i < 3
            ? "12 > " + value + " · keep left"
            : "12 < " + value + " · keep right",
        mid === i
          ? "Match · " + value
          : targets[mid] + (mid > i ? " > " : " < ") + value,
        "Found at index " + i,
      ];
    },
  },
  portfolio: {
    instruction: "Tap a lit key or press E, Q or Y to reveal a skill.",
    options: keyNames,
    messages: (i) => [
      "Keyboard ready",
      ["E pressed", "Q pressed", "Y pressed"][i],
      keyNames[i] + " selected",
      [
        "Interactive dashboards",
        "AI and automation",
        "Keyboard-driven editing",
      ][i],
    ],
  },
};

const steps: Partial<Record<Scene, string[]>> = {
  energy: ["Readings", "After hours", "Occupancy", "Verdict"],
  cube: ["Start", "Turn", "Reverse", "Restored"],
  comic: ["Prompt", "Panel 1", "Panel 2", "Panel 3"],
  tasks: ["Inbox", "Review", "Priority", "Action"],
  whiteboard: ["Connect", "Draw", "Relay", "Synced"],
  portfolio: ["Ready", "Press", "Select", "Skill"],
  call: ["Dial", "Ringing", "Pickup", "End call"],
  support: ["Ticket", "AI agent", "Action", "Salesforce"],
};
export function demoSteps(scene: Scene, fallback: string[]) {
  return steps[scene] ?? fallback;
}
