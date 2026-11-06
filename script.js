const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  primaryNav.classList.toggle("is-open", !isExpanded);
});

primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    primaryNav.classList.remove("is-open");
  }
});

const challengeMoments = [
  {
    title: "A friend is left out.",
    scenario: "At lunch, you notice someone sitting alone while your group is chatting. What might you do?",
    options: [
      ["Invite them to join you.", "A small invitation can make a big difference. You’re making room for someone to feel seen."],
      ["Check in and ask how they’re doing.", "You noticed how they might be feeling—that’s a thoughtful start. What’s one small way you could include them?"],
      ["Smile and say hello.", "It can feel awkward to speak up. Even a smile or a quick hello can be a kind first step."]
    ]
  },
  {
    title: "You made a mistake.",
    scenario: "You accidentally damage something a classmate lent you. They haven’t noticed yet. What feels like a good next step?",
    options: [
      ["Tell them honestly and apologise.", "Being honest can feel uncomfortable, and it’s also how we build trust and take responsibility."],
      ["Offer to repair or replace it.", "You’re thinking about how to make things right. Pairing that offer with an honest conversation can help rebuild trust."],
      ["Ask a trusted adult for help figuring out what to say.", "Getting support is a responsible choice. You don’t have to work out a difficult moment all by yourself."]
    ]
  },
  {
    title: "Plans suddenly change.",
    scenario: "Your group project takes an unexpected turn, and the original plan no longer works. How could you respond?",
    options: [
      ["Hear everyone’s ideas before choosing a new plan.", "Making space for everyone’s perspective is a great way to adapt and work as a team."],
      ["Suggest one small next step.", "A manageable next step can help your group feel unstuck. You can adjust again as you go."],
      ["Share that you’re frustrated, then take a moment.", "It’s okay to feel frustrated. Naming the feeling and pausing can help you choose what to do next."]
    ]
  }
];

let activeChallenge = 0;
const challengeTitle = document.querySelector("#challenge-title");
const challengeScenario = document.querySelector("#challenge-scenario");
const challengeOptions = document.querySelector("#challenge-options");
const challengeFeedback = document.querySelector("#challenge-feedback");

function renderChallenge() {
  const moment = challengeMoments[activeChallenge];
  challengeTitle.textContent = moment.title;
  challengeScenario.textContent = moment.scenario;
  challengeFeedback.textContent = "";
  challengeOptions.replaceChildren(...moment.options.map(([label, response]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "challenge-option";
    button.textContent = label;
    button.dataset.response = response;
    return button;
  }));
}

challengeOptions.addEventListener("click", (event) => {
  const option = event.target.closest(".challenge-option");
  if (!option) return;
  challengeFeedback.textContent = option.dataset.response;
});

document.querySelector("#next-challenge").addEventListener("click", () => {
  activeChallenge = (activeChallenge + 1) % challengeMoments.length;
  renderChallenge();
});

const reflections = [
  {
    threshold: 5,
    title: "You’ve found a place to begin.",
    message: "Noticing where you are is a meaningful first step. Pick one small thing you’d like to practise this week."
  },
  {
    threshold: 10,
    title: "You’re building good habits.",
    message: "Some things are starting to stick, and some still take practice. Keep noticing the small choices you make."
  },
  {
    threshold: 15,
    title: "You’re showing up with care.",
    message: "You’ve built some thoughtful habits. Keep making room for the moments that challenge you, too."
  }
];

document.querySelector("#reflection-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const score = Array.from(form.querySelectorAll('input[type="radio"]:checked'))
    .reduce((total, input) => total + Number(input.value), 0);
  const reflection = reflections.find(({ threshold }) => score <= threshold) ?? reflections.at(-1);
  const result = document.querySelector("#reflection-result");
  result.replaceChildren();
  const title = document.createElement("strong");
  title.textContent = reflection.title;
  const message = document.createElement("span");
  message.textContent = reflection.message;
  result.append(title, message);
  result.classList.add("is-visible");
  result.focus();
});

const quotes = [
  "How you treat people is part of your success story.",
  "You don’t have to be perfect to make a positive difference.",
  "A little patience with yourself can change your whole day.",
  "Doing the right thing still matters when nobody is keeping score.",
  "You can be a work in progress and still be proud of your progress.",
  "Being kind includes being kind to yourself.",
  "The way you listen can make someone feel they belong."
];

const dayNumber = Math.floor(Date.now() / 86400000);
let quoteIndex = dayNumber % quotes.length;
const dailyQuote = document.querySelector("#daily-quote");
dailyQuote.textContent = quotes[quoteIndex];

document.querySelector("#quote-refresh").addEventListener("click", () => {
  quoteIndex = (quoteIndex + 1) % quotes.length;
  dailyQuote.textContent = quotes[quoteIndex];
});

const goalStorageKey = "good-human-project-goals";
const goalInputs = Array.from(document.querySelectorAll(".goal-option input"));
const goalCount = document.querySelector("#goal-count-number");

function updateGoalCount() {
  const selectedCount = goalInputs.filter((input) => input.checked).length;
  goalCount.textContent = String(selectedCount);
  document.querySelector("#goal-count").setAttribute("aria-label", `${selectedCount} goals picked`);
}

function saveGoals() {
  const selectedGoals = goalInputs.filter((input) => input.checked).map((input) => input.value);
  try {
    localStorage.setItem(goalStorageKey, JSON.stringify(selectedGoals));
  } catch (error) {
    console.error("Could not save your goals in this browser.", error);
  }
  updateGoalCount();
}

try {
  const savedGoals = JSON.parse(localStorage.getItem(goalStorageKey) ?? "[]");
  if (Array.isArray(savedGoals)) {
    goalInputs.forEach((input) => {
      input.checked = savedGoals.includes(input.value);
    });
  }
} catch (error) {
  console.error("Could not load your saved goals from this browser.", error);
}

goalInputs.forEach((input) => input.addEventListener("change", saveGoals));
document.querySelector("#clear-goals").addEventListener("click", () => {
  goalInputs.forEach((input) => { input.checked = false; });
  saveGoals();
});
updateGoalCount();
