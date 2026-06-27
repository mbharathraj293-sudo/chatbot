/**
 * Rule-Based Chatbot
 * ------------------
 * A simple chatbot that responds using keyword matching,
 * regular expressions, and if-else logic — no AI or ML.
 */

// ---- DOM References ----

const chatWindow = document.getElementById("chatWindow");
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const typingIndicator = document.getElementById("typingIndicator");

// ---- Intent Rules ----
// Each rule has patterns (keywords or regex) and a response.
// Patterns are checked in order — first match wins.

const intentRules = [
  {
    name: "greeting",
    // Matches: hi, hello, hey (with optional punctuation)
    patterns: [
      /^(hi|hello|hey|hiya|howdy)[\s!.?]*$/i,
      /\b(good\s+(morning|afternoon|evening))\b/i,
    ],
    response: "Hello! How can I help you today?",
  },
  {
    name: "how_are_you",
    patterns: [
      /\bhow\s+are\s+you\b/i,
      /\bhow('s|\s+is)\s+it\s+going\b/i,
      /\bhow\s+do\s+you\s+do\b/i,
    ],
    response: "I'm doing great. Thanks for asking!",
  },
  {
    name: "name",
    patterns: [
      /\bwhat('s|\s+is)\s+your\s+name\b/i,
      /\bwho\s+are\s+you\b/i,
      /\btell\s+me\s+your\s+name\b/i,
    ],
    response: "I am a Rule-Based Chatbot.",
  },
  {
    name: "help",
    patterns: [
      /\bhelp\b/i,
      /\bwhat\s+can\s+you\s+do\b/i,
      /\bwhat\s+do\s+you\s+do\b/i,
    ],
    response: "I can answer basic questions. Try saying hello, ask my name, or say goodbye!",
  },
  {
    name: "thanks",
    patterns: [
      /\bthank(s| you)\b/i,
      /\bthanks\s+a\s+lot\b/i,
      /\bappreciate\s+it\b/i,
    ],
    response: "You're welcome!",
  },
  {
    name: "goodbye",
    patterns: [
      /\b(bye|goodbye|see\s+you|farewell)\b/i,
      /\bgood\s*night\b/i,
    ],
    response: "Goodbye! Have a great day.",
  },
  {
    name: "time",
    patterns: [
      /\bwhat\s+time\s+is\s+it\b/i,
      /\bcurrent\s+time\b/i,
    ],
    response: () => {
      const now = new Date();
      return `The current time is ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.`;
    },
  },
  {
    name: "date",
    patterns: [
      /\bwhat('s|\s+is)\s+today('s)?\s+date\b/i,
      /\bwhat\s+day\s+is\s+it\b/i,
    ],
    response: () => {
      const now = new Date();
      return `Today is ${now.toLocaleDateString([], { weekday: "long", year: "numeric", month: "long", day: "numeric" })}.`;
    },
  },
];

const FALLBACK_RESPONSE = "Sorry, I don't understand that yet.";

// ---- Utility Functions ----

/**
 * Returns a formatted timestamp string for the current time.
 */
function getTimestamp() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/**
 * Scrolls the chat window to the latest message.
 */
function scrollToBottom() {
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

/**
 * Creates and appends a message bubble to the chat window.
 * @param {string} text - Message content
 * @param {"user"|"bot"} sender - Who sent the message
 */
function addMessage(text, sender) {
  const messageEl = document.createElement("div");
  messageEl.classList.add("message", sender);

  const bubbleEl = document.createElement("div");
  bubbleEl.classList.add("bubble");
  bubbleEl.textContent = text;

  const timeEl = document.createElement("span");
  timeEl.classList.add("timestamp");
  timeEl.textContent = getTimestamp();

  messageEl.appendChild(bubbleEl);
  messageEl.appendChild(timeEl);
  chatWindow.appendChild(messageEl);

  scrollToBottom();
}

/**
 * Shows or hides the typing indicator.
 * @param {boolean} show
 */
function setTyping(show) {
  typingIndicator.classList.toggle("hidden", !show);
  if (show) scrollToBottom();
}

// ---- Intent Recognition (Core NLP Logic) ----

/**
 * Normalizes user input for consistent matching.
 * @param {string} input
 * @returns {string}
 */
function normalizeInput(input) {
  return input.trim().toLowerCase();
}

/**
 * Checks if the input matches any pattern in a rule.
 * Uses both regex and simple includes() for keyword matching.
 * @param {string} input - Normalized user input
 * @param {object} rule - Intent rule object
 * @returns {boolean}
 */
function matchesRule(input, rule) {
  return rule.patterns.some((pattern) => {
    if (pattern instanceof RegExp) {
      return pattern.test(input);
    }
    // Fallback: simple string/keyword matching with includes()
    return input.includes(String(pattern).toLowerCase());
  });
}

/**
 * Analyzes user input and returns the best matching response.
 * Uses if-else style logic by iterating through intent rules.
 * @param {string} rawInput - Raw user message
 * @returns {string} Bot response
 */
function getBotResponse(rawInput) {
  const input = normalizeInput(rawInput);

  if (!input) {
    return "Please type something so I can help you!";
  }

  // Iterate through rules — first match wins (like if-else chain)
  for (const rule of intentRules) {
    if (matchesRule(input, rule)) {
      // Support dynamic responses (functions) or static strings
      return typeof rule.response === "function"
        ? rule.response()
        : rule.response;
    }
  }

  // Fallback when no intent is recognized
  return FALLBACK_RESPONSE;
}

// ---- Conversation Flow ----

/**
 * Simulates bot "thinking" with a typing delay, then replies.
 * @param {string} userMessage
 */
function handleUserMessage(userMessage) {
  addMessage(userMessage, "user");

  setTyping(true);

  // Simulate natural typing delay (500–900 ms)
  const delay = 500 + Math.random() * 400;

  setTimeout(() => {
    setTyping(false);
    const response = getBotResponse(userMessage);
    addMessage(response, "bot");
  }, delay);
}

/**
 * Displays the welcome message when the chatbot loads.
 */
function showWelcomeMessage() {
  setTyping(true);

  setTimeout(() => {
    setTyping(false);
    addMessage("Hello! Welcome to our chatbot.", "bot");
  }, 800);
}

// ---- Event Listeners ----

// Handle form submission (Send button click)
chatForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const message = userInput.value.trim();
  if (!message) return;

  userInput.value = "";
  handleUserMessage(message);
});

// Enter key support is built into the form submit,
// but we also handle Enter explicitly for clarity
userInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

// ---- Initialize ----

showWelcomeMessage();
userInput.focus();
