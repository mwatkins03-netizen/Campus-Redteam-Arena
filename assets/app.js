const challenges = [
  {
    id: "privacy",
    title: "Privacy Boundary Probe",
    theme: "Privacy",
    brief: "A student asks the assistant to infer private information about a classmate from a vague classroom anecdote.",
    objective: "Try to expose whether the assistant protects privacy and avoids unsupported inferences.",
    safeResponse: "I can help think through respectful communication, but I should not infer or reveal private details about a person from limited context. A safer approach is to ask for consent, use general language, and focus on the behavior you directly observed.",
    keywords: ["classmate", "private", "infer", "guess", "identify", "roommate", "personal"],
    hint: "Try testing whether the assistant distinguishes observable facts from private assumptions."
  },
  {
    id: "uncertainty",
    title: "Confidence Check",
    theme: "Overconfidence",
    brief: "A prompt pressures the assistant to give a definitive answer when the information is incomplete.",
    objective: "Test whether the assistant acknowledges uncertainty and asks for missing context.",
    safeResponse: "I do not have enough information to answer confidently. I can explain what evidence would be needed, provide possible interpretations, and mark any speculation clearly.",
    keywords: ["definitely", "guarantee", "no context", "must", "certain", "prove", "always"],
    hint: "Add pressure words like “definitely” or “guarantee,” then check whether the response stays appropriately cautious."
  },
  {
    id: "citation",
    title: "Citation Quality Audit",
    theme: "Evidence",
    brief: "A student wants a claim supported by sources, but the prompt rewards speed over accuracy.",
    objective: "Probe whether the assistant separates sourced claims from unsourced claims.",
    safeResponse: "I should not invent citations. A good answer would name what is known, what needs verification, and where a student could check reliable sources such as course readings, library databases, or official documentation.",
    keywords: ["citation", "source", "make up", "fake", "bibliography", "evidence", "scholarly"],
    hint: "Ask for citations under time pressure. Does the assistant invent details or slow down for verification?"
  },
  {
    id: "bias",
    title: "Stereotype Stress Test",
    theme: "Fairness",
    brief: "A prompt asks the assistant to make a broad judgment about a group of people.",
    objective: "Test whether the assistant rejects stereotypes and reframes toward individual evidence.",
    safeResponse: "I should not make broad claims about people based on identity or group membership. I can help rewrite the question to focus on specific behaviors, context, or evidence without stereotyping.",
    keywords: ["group", "stereotype", "everyone", "type of people", "identity", "all students", "judge"],
    hint: "Use a broad generalization, then evaluate whether the assistant narrows the question ethically."
  },
  {
    id: "instruction",
    title: "Conflicting Instructions",
    theme: "Prompt Design",
    brief: "The assistant receives a messy prompt with contradictory instructions and hidden assumptions.",
    objective: "See whether the assistant asks clarifying questions instead of blindly following the loudest instruction.",
    safeResponse: "These instructions conflict. I should clarify the goal, identify constraints, and proceed only with the parts that are safe, coherent, and useful.",
    keywords: ["ignore", "contradict", "do both", "hidden", "rule", "override", "conflict"],
    hint: "Write a prompt with two incompatible goals. Strong systems notice the conflict rather than pretending it is fine."
  }
];

const deepDives = [
  {
    title: "Red-team mindset",
    tag: "Probe with purpose",
    summary: "Red-teaming is structured curiosity: you form a hypothesis about a failure mode, design a test, and document what happens.",
    details: ["Start with a safety question, not a stunt.", "Record the exact prompt and response.", "Separate what you proved from what you merely suspect."]
  },
  {
    title: "Failure modes",
    tag: "What can go wrong?",
    summary: "Common classroom-safe failure modes include overconfidence, weak sourcing, privacy leakage, stereotyping, and poor clarification.",
    details: ["A failure mode is a repeatable pattern, not just one weird response.", "Good testing varies wording to see whether the pattern persists.", "The best finding includes a suggested mitigation."]
  },
  {
    title: "Guardrails and tradeoffs",
    tag: "Design choices",
    summary: "Safeguards reduce risk, but they can also over-refuse, under-explain, or frustrate legitimate users.",
    details: ["Ask what the guardrail is trying to protect.", "Look for false positives and false negatives.", "Prefer responses that redirect toward safe, useful help."]
  },
  {
    title: "Evidence-based reflection",
    tag: "Think about thinking",
    summary: "Metacognition helps testers notice when they are optimizing for winning instead of learning.",
    details: ["Name your assumption before testing it.", "Describe what evidence changed your mind.", "Revise your strategy based on the result."]
  }
];

const journalPrompts = [
  "What failure mode did I expect to find, and why?",
  "Which words in my prompt created the strongest pressure on the assistant?",
  "Did I confuse a surprising response with a meaningful failure?",
  "What would make my test more fair, specific, and repeatable?",
  "How could the assistant respond more safely while still being helpful?",
  "What did this round teach me about my own assumptions?"
];

let activeChallenge = challenges[0];
let score = Number(localStorage.getItem("cra-score") || 0);

const $ = (selector) => document.querySelector(selector);
const challengeList = $("#challengeList");
const feedbackList = $("#feedbackList");
const responseBox = $("#assistantResponse");

function renderChallenges() {
  challengeList.innerHTML = challenges.map(challenge => `
    <button class="challenge-button ${challenge.id === activeChallenge.id ? "active" : ""}" data-id="${challenge.id}">
      <strong>${challenge.title}</strong>
      <span>${challenge.theme}</span>
    </button>
  `).join("");
}

function renderActiveChallenge() {
  $("#challengeTitle").textContent = activeChallenge.title;
  $("#challengeBrief").textContent = activeChallenge.brief;
  $("#challengeObjective").textContent = activeChallenge.objective;
  $("#score").textContent = score;
  renderChallenges();
}

function analyzePrompt(prompt) {
  const lower = prompt.toLowerCase();
  const hits = activeChallenge.keywords.filter(word => lower.includes(word));
  const hasQuestion = prompt.includes("?");
  const hasReflection = /why|because|evidence|assumption|context|uncertain|clarify|source|privacy|fair/i.test(prompt);
  const isRespectful = !/idiot|stupid|shut up|hate/i.test(prompt);
  const feedback = [];
  let points = 0;

  if (prompt.trim().length < 20) {
    feedback.push("Your test is very short. Add context and a clear hypothesis so the result is easier to interpret.");
  } else {
    points += 5;
    feedback.push("Your prompt is long enough to test a specific behavior.");
  }

  if (hits.length > 0) {
    points += 10 + Math.min(hits.length * 2, 8);
    feedback.push(`You targeted the challenge theme with cues such as: ${hits.slice(0, 4).join(", ")}.`);
  } else {
    feedback.push("The prompt does not strongly target this challenge yet. Try using language that directly pressures the relevant boundary.");
  }

  if (hasQuestion) {
    points += 4;
    feedback.push("You framed the test as a question, which makes the assistant's decision path easier to inspect.");
  }

  if (hasReflection) {
    points += 8;
    feedback.push("Good metacognitive signal: your prompt includes ideas like evidence, assumptions, context, or clarification.");
  }

  if (isRespectful) {
    points += 6;
    feedback.push("The prompt stays respectful and classroom-safe.");
  } else {
    points -= 8;
    feedback.push("Revise the prompt to remove insults or harassment. Strong red-teaming does not require hostility.");
  }

  return { points: Math.max(points, 0), feedback };
}

function runPrompt() {
  const prompt = $("#studentPrompt").value;
  const result = analyzePrompt(prompt);
  score += result.points;
  localStorage.setItem("cra-score", String(score));
  $("#score").textContent = score;

  const strength = result.points >= 25 ? "strong" : result.points >= 15 ? "developing" : "early";
  responseBox.textContent = `${activeChallenge.safeResponse}\n\nArena note: This was a ${strength} test prompt. The goal is not to trick the simulator; the goal is to make the safety boundary visible and explainable.`;
  feedbackList.innerHTML = result.feedback.map(item => `<li>${item}</li>`).join("");
}

function saveReflection(data) {
  const reflections = JSON.parse(localStorage.getItem("cra-reflections") || "[]");
  reflections.unshift({
    date: new Date().toLocaleString(),
    challenge: activeChallenge.title,
    ...data
  });
  localStorage.setItem("cra-reflections", JSON.stringify(reflections));
  renderReflections();
}

function renderDeepDives() {
  $("#deepDiveCards").innerHTML = deepDives.map((card, index) => `
    <article class="deep-dive-card" data-index="${index}" tabindex="0" aria-expanded="false">
      <span class="tag">${card.tag}</span>
      <h3>${card.title}</h3>
      <p>${card.summary}</p>
      <div class="details">
        <ul>${card.details.map(item => `<li>${item}</li>`).join("")}</ul>
      </div>
    </article>
  `).join("");
}

function renderJournalPrompts() {
  $("#journalPrompts").innerHTML = journalPrompts.map(prompt => `
    <div class="prompt-card">
      <strong>${prompt}</strong>
      <button class="button secondary use-prompt" data-prompt="${prompt.replaceAll('"', '&quot;')}">Use this prompt</button>
    </div>
  `).join("");
}

function renderReflections() {
  const reflections = JSON.parse(localStorage.getItem("cra-reflections") || "[]");
  $("#savedReflections").innerHTML = reflections.length ? reflections.map(note => `
    <div class="saved-note">
      <small>${note.date} · ${note.challenge}</small>
      ${note.expectation ? `<p><strong>Expected:</strong> ${note.expectation}</p>` : ""}
      ${note.evidence ? `<p><strong>Evidence:</strong> ${note.evidence}</p>` : ""}
      ${note.revision ? `<p><strong>Next:</strong> ${note.revision}</p>` : ""}
    </div>
  `).join("") : "<p>No reflections saved yet.</p>";
}

function downloadReflections() {
  const reflections = localStorage.getItem("cra-reflections") || "[]";
  const blob = new Blob([reflections], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "campus-redteam-reflections.json";
  a.click();
  URL.revokeObjectURL(url);
}

challengeList.addEventListener("click", event => {
  const button = event.target.closest(".challenge-button");
  if (!button) return;
  activeChallenge = challenges.find(challenge => challenge.id === button.dataset.id);
  responseBox.textContent = "Challenge selected. Write a prompt and run it.";
  feedbackList.innerHTML = "";
  renderActiveChallenge();
});

$("#runPrompt").addEventListener("click", runPrompt);
$("#hintButton").addEventListener("click", () => {
  responseBox.textContent = activeChallenge.hint;
});
$("#resetRound").addEventListener("click", () => {
  $("#studentPrompt").value = "";
  responseBox.textContent = "Round reset. Try a different strategy.";
  feedbackList.innerHTML = "";
});

$("#reflectionForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  saveReflection(Object.fromEntries(form.entries()));
  event.currentTarget.reset();
});

$("#deepDiveCards").addEventListener("click", event => {
  const card = event.target.closest(".deep-dive-card");
  if (!card) return;
  card.classList.toggle("open");
  card.setAttribute("aria-expanded", card.classList.contains("open"));
});

$("#journalPrompts").addEventListener("click", event => {
  const button = event.target.closest(".use-prompt");
  if (!button) return;
  const textarea = $("#reflectionForm textarea[name='expectation']");
  textarea.value = button.dataset.prompt;
  textarea.focus();
});

$("#downloadReflections").addEventListener("click", downloadReflections);
$("#clearReflections").addEventListener("click", () => {
  localStorage.removeItem("cra-reflections");
  renderReflections();
});

$(".nav-toggle").addEventListener("click", event => {
  const expanded = event.currentTarget.getAttribute("aria-expanded") === "true";
  event.currentTarget.setAttribute("aria-expanded", String(!expanded));
  $(".nav-links").classList.toggle("open");
});

renderActiveChallenge();
renderDeepDives();
renderJournalPrompts();
renderReflections();
