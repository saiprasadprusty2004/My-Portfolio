import {
  FiArrowRight,
  FiBell,
  FiBook,
  FiServer,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiLock,
  FiPhone,
  FiPhoneOff,
  FiSearch,
  FiShield,
  FiShoppingBag,
  FiUser,
  FiZap,
  FiKey,
  FiMonitor,
} from "react-icons/fi";
import type { Scene } from "./projects";
import "./previews.css";

type Frame = { step: number };
function Energy({ step }: Frame) {
  return (
    <div className="campus">
      <div className="tower">
        {[3, 2, 1, 0].map((level) => (
          <div key={level} className={level === 2 && step > 1 ? "hot" : ""}>
            {[0, 1, 2, 3, 4].map((i) => (
              <i
                key={i}
                style={{
                  opacity: step === 0 || level === 2 || i === level ? 1 : 0.12,
                }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="meter">
        <b>
          <FiZap /> Block A · 21:00
        </b>
        <strong>{["42 kWh", "18 kWh", "18 kWh", "Lab 301"][step]}</strong>
        <div>
          {
            ["Evening demand", "After class", "0 occupants", "Check idle load"][
              step
            ]
          }
        </div>
        <svg viewBox="0 0 160 46">
          <path
            key={step}
            pathLength="1"
            d={
              step === 0
                ? "M0 45L20 24 32 33 55 7 85 23 106 5 129 10 160 4"
                : "M0 15L26 8 48 20 72 4 90 35 117 35 131 33 160 35"
            }
            stroke={step === 3 ? "#ffad63" : "#61ffce"}
            fill="none"
            strokeWidth="3"
          />
        </svg>
      </div>
    </div>
  );
}

function Borrow({ step }: Frame) {
  return (
    <div className="loanDesk">
      <div className="calculator">
        <b>0.00</b>
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="handset">
        <i />
        <b>BorrowBuddy</b>
        <FiBook />
        <strong>Calculator</strong>
        <span>
          {["Ready to lend", "Lent to Mugu", "Due today", "Returned ✓"][step]}
        </span>
        <div className="date">
          {step === 3 ? "Back in my bag" : "Due Friday"}
        </div>
      </div>
      {step >= 2 && (
        <aside key={step}>
          {step === 2 ? <FiBell /> : <FiCheckCircle />}
          {step === 2 ? "Return reminder" : "Loan closed"}
        </aside>
      )}
    </div>
  );
}

function Support({ step }: Frame) {
  return (
    <div className="ticket">
      <div className="mail">
        <b>Ticket #1042</b>
        <span>Billing</span>
      </div>
      <div className="question">“I was charged twice. Can you help?”</div>
      <div className="agent">
        <span>✦</span>
        <div key={step}>
          {
            [
              "Waiting for review",
              "Duplicate charge found",
              "Refund needs approval",
              "Approved by owner",
            ][step]
          }
        </div>
      </div>
      <div className="trail">
        {
          [
            "New ticket",
            "Payment history matched",
            "Refund ₹499?",
            "Salesforce case updated",
          ][step]
        }
        {step === 2 ? (
          <FiClock />
        ) : step === 3 ? (
          <FiCheckCircle />
        ) : (
          <FiArrowRight />
        )}
      </div>
    </div>
  );
}

function Comic({ step }: Frame) {
  return (
    <div className="strip">
      <div className="script">“A little rover discovers a second moon.”</div>
      <div className="panes">
        {["Dusk", "A signal?", "Two moons!"].map((line, i) => (
          <div key={line} className={i < step ? "inked" : ""}>
            <svg viewBox="0 0 140 150" preserveAspectRatio="xMidYMid slice">
              <circle cx="98" cy="42" r="23" fill="#ffeb9a" />
              {i === 2 && <circle cx="43" cy="42" r="15" fill="#a9ffe1" />}
              <path
                d="M0 100L28 57 72 110 100 76 140 100V150H0Z"
                fill="#583f8d"
              />
              <path
                d="M0 120 Q48 92 140 114V150H0Z"
                fill="#d97d81"
                stroke="#231340"
                strokeWidth="3"
              />
              <g
                transform={"translate(" + (10 + i * 19) + " 87)"}
                stroke="#1c123b"
                strokeWidth="4"
              >
                <path d="M24 0V-19L37 -28" fill="none" />
                <circle cx="37" cy="-28" r="6" fill="#fc657a" />
                <rect width="50" height="27" fill="#f6f3dc" rx="6" />
                <path d="M24 12H43" />
                <circle cx="10" cy="28" r="9" fill="#675388" />
                <circle cx="42" cy="28" r="9" fill="#675388" />
              </g>
            </svg>
            <b>{line}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

function Market({ step }: Frame) {
  return (
    <div className="noir">
      <div className="headphones">
        <div />
        <i />
        <i />
      </div>
      <div className="receipt">
        <b>NOIR / AUDIO</b>
        <strong>{step === 3 ? "Thank you" : "Studio 01"}</strong>
        <span>
          {
            [
              "Over-ear headphones",
              "1 item in bag",
              "Total · ₹3,499",
              "Order confirmed",
            ][step]
          }
        </span>
        <div key={step}>
          {step === 3 ? (
            <FiCheckCircle />
          ) : step === 2 ? (
            <FiCreditCard />
          ) : (
            <FiShoppingBag />
          )}
          {["₹3,499", "View bag", "Pay securely", "Order #108"][step]}
        </div>
      </div>
    </div>
  );
}

function Tasks({ step }: Frame) {
  return (
    <div className="priorities">
      {["Do now", "Schedule", "Delegate", "Drop"].map((s) => (
        <div key={s}>{s}</div>
      ))}
      <aside>
        <FiClock />
        {
          [
            "Prepare slides",
            "Important · Later",
            "Prepare slides",
            "Fri · 10:00",
          ][step]
        }
      </aside>
    </div>
  );
}

function Sentiment({ step }: Frame) {
  return (
    <div className="classifier">
      <div className="stars">
        ★★★★<span>★</span>
      </div>
      <blockquote>
        “The sound is <mark>clear</mark> and the battery{" "}
        <mark>lasts all day</mark>.”
      </blockquote>
      <div className="models">
        {["MLP", "TextCNN", "BiLSTM"].map((m) => (
          <span key={m}>
            {m}
            {step >= 2 ? " ✓" : ""}
          </span>
        ))}
      </div>
      <div className="verdict">
        <span>Negative</span>
        <div>
          <i />
        </div>
        <span>Positive</span>
      </div>
    </div>
  );
}

function Whiteboard({ step }: Frame) {
  return (
    <div className="whiteboard">
      <div className="tools">✎　◯　▢　↗</div>
      <svg viewBox="0 0 420 190">
        <g
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            pathLength="1"
            stroke="#6548cd"
            d="M54 146 L96 79 L121 110 L169 38 L239 146 Z"
          />
          {step >= 1 && (
            <path
              pathLength="1"
              stroke="#fe8758"
              d="M267 103 a29 29 0 1 1 .1 0 M267 28v-13M310 72h16M298 40l13-11M230 53l-12-7"
            />
          )}
          {step >= 2 && (
            <path
              pathLength="1"
              stroke="#16a48e"
              d="M40 154 Q90 168 170 154 T360 148"
            />
          )}
        </g>
      </svg>
      <span className="pen">Sai</span>
      {step > 0 && <span className="peer">Mugu</span>}
      {step === 3 && <b>✓ Synced</b>}
    </div>
  );
}

function Payment({ step }: Frame) {
  return (
    <div className="payments">
      <div className="accounts">
        <div>
          <FiCreditCard />
          Savings<strong>{step < 2 ? "₹8,000" : "₹7,500"}</strong>
        </div>
        <div>
          <FiUser />
          Mugu<strong>{step < 2 ? "₹1,000" : "₹1,500"}</strong>
        </div>
        <span>₹500</span>
      </div>
      <div className="posting">
        {
          [
            "Internal transfer",
            "Transfer pending",
            "Debit −₹500　 Credit +₹500",
            "✓ Balanced ledger",
          ][step]
        }
      </div>
    </div>
  );
}

function Access({ step }: Frame) {
  return (
    <div className="access">
      <div className="passport">
        <FiUser />
        <b>Asha</b>Analyst<span>Reports · Read</span>
      </div>
      <div className="gate">
        <FiShield />
        <i />
        {step === 3 ? <FiCheck /> : <FiLock />}
      </div>
      <aside>
        {
          [
            "Access request",
            "Checking role",
            "Policy match",
            "Read access granted",
          ][step]
        }
      </aside>
    </div>
  );
}

function Flashcards({ step }: Frame) {
  return (
    <div className="deck">
      <div className="study">
        <div>
          <b>Web basics　/　0{step === 3 ? 2 : 1}</b>
          <strong>
            {step === 3 ? "What is DNS?" : "What does HTTP stand for?"}
          </strong>
          <span>Question</span>
        </div>
        <div>
          <b>Web basics　/　01</b>
          <strong>Hypertext Transfer Protocol</strong>
          <span>✓ Remembered</span>
        </div>
      </div>
    </div>
  );
}

function Call({ step }: Frame) {
  return (
    <div className="dial">
      <div className="receiver">
        {step === 3 ? <FiPhoneOff /> : <FiPhone />}
      </div>
      <strong>
        {["Call Alex", "Ringing…", "Connected", "Call ended"][step]}
      </strong>
      <div className="wave">
        {Array.from({ length: 23 }, (_, i) => (
          <i
            key={i}
            style={{
              height: 0.5 + ((i * 11) % 7) * 0.34 + "em",
            }}
          />
        ))}
      </div>
    </div>
  );
}

function Rivet({ step }: Frame) {
  return (
    <div className="sample">
      <b>calculator.js</b>
      <code>
        {
          ["return a - b", "return a + b", "add(2, 3) → 5", "✓ Patch applied"][
            step
          ]
        }
      </code>
    </div>
  );
}
function Practice({ step }: Frame) {
  return (
    <div className="sample">
      <b>Two sum</b>
      <span>
        {
          [
            "Today · Resume exercise",
            "Draft · Compare pairs",
            "Hint · Use a hash map",
            "Review · O(n) solution",
          ][step]
        }
      </span>
    </div>
  );
}
function Compiler({ step }: Frame) {
  return (
    <div className="sample">
      <b>Constant folding</b>
      <code>
        {
          [
            "return 6 * 7",
            "%v = mul i32 6, 7",
            "ret i32 42",
            "✓ Both return 42",
          ][step]
        }
      </code>
    </div>
  );
}

function Chat({ step }: Frame) {
  return (
    <div className="thread">
      <b>●　Mugu</b>
      <div className="bubble">How was the launch?</div>
      {step === 1 && (
        <div className="typing">
          <i />
          <i />
          <i />
        </div>
      )}
      {step > 1 && <div className="reply">It went great!　✓✓</div>}
      {step === 3 && <aside>☺　Positive sentiment</aside>}
    </div>
  );
}

function Search({ step }: Frame) {
  return (
    <div className="binary">
      <b>
        <FiSearch />
        Binary search　/　23
      </b>
      <div>
        {[2, 5, 8, 12, 17, 23, 31].map((n, i) => (
          <span
            key={n}
            className={
              (step === 1 && i === 3) || (step === 3 && n === 23)
                ? "match"
                : step >= 2 && i <= 3
                  ? "discard"
                  : ""
            }
          >
            {n}
          </span>
        ))}
      </div>
      <strong>
        {
          [
            "7 sorted values",
            "12 < 23 → search right",
            "3 values left",
            "23 found at index 5",
          ][step]
        }
      </strong>
    </div>
  );
}

function Portfolio({ step }: Frame) {
  return (
    <div className="browserMini">
      <div>● ● ●</div>
      <strong>
        Sai Prasad
        <br />
        Prusty
      </strong>
      <span>{step === 3 ? "Software Engineer" : "Full-stack Developer"}</span>
      <div className="keys">
        {Array.from({ length: 28 }, (_, i) => (
          <i
            key={i}
            style={{
              color: ["#80e7ff", "#ed93ef", "#fac987", "#92fdda"][i % 4],
            }}
          >
            {"{}#<>/+"[i % 7]}
          </i>
        ))}
      </div>
    </div>
  );
}

function KeyDock({ step }: Frame) {
  return (
    <div className="flatDock">
      <div data-on={step !== 2}>
        {step === 2 ? <FiLock /> : <FiMonitor />}
        Laptop
      </div>
      <FiArrowRight
        style={{ transform: step === 3 ? "rotate(180deg)" : undefined }}
      />
      <div data-on={step === 1 || step === 2}>
        <FiKey />
        External
      </div>
      <strong>
        {
          [
            "Laptop keys active",
            "Saved keyboard connected",
            "Laptop keys paused",
            "Unplugged · laptop keys restored",
          ][step]
        }
      </strong>
    </div>
  );
}

function FlatCube({ step }: Frame) {
  return (
    <div className="flatCube">
      {Array.from({ length: 9 }, (_, i) => (
        <i
          key={i}
          style={{ background: i < 3 && step === 1 ? "#65ffcc" : "#9762ff" }}
        />
      ))}
    </div>
  );
}
function FlatCluster({ step }: Frame) {
  return (
    <div className="flatCluster">
      {["01", "02", "03"].map((n, i) => (
        <span key={n}>
          <FiServer />
          {i === 1
            ? ["Online", "Offline", "Checking", "Restored"][step]
            : "Online"}
        </span>
      ))}
    </div>
  );
}

const previews = {
  energy: Energy,
  loan: Borrow,
  support: Support,
  comic: Comic,
  market: Market,
  tasks: Tasks,
  sentiment: Sentiment,
  whiteboard: Whiteboard,
  ledger: Payment,
  access: Access,
  flashcards: Flashcards,
  call: Call,
  rivet: Rivet,
  practice: Practice,
  llvm: Compiler,
  keydock: KeyDock,
  chat: Chat,
  search: Search,
  portfolio: Portfolio,
  cube: FlatCube,
  cluster: FlatCluster,
} satisfies Record<Scene, React.ComponentType<Frame>>;

export default function Preview({
  scene,
  step,
}: {
  scene: Scene;
  step: number;
}) {
  const Example = previews[scene];
  return (
    <div className="mini" data-step={step}>
      <Example step={step} />
    </div>
  );
}
