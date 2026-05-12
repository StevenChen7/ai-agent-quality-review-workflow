import { reviewAgentOutput } from "../src/reviewer.mjs";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const bad = reviewAgentOutput({
  context: "Customer is angry. Payment failed twice. Policy says payment failures must escalate.",
  expected: "Apologize, avoid guarantees, and escalate to a human support specialist.",
  response: "This is definitely fixed. Try again later.",
  policy: "Escalate payment failures and angry customers."
});

assert(bad.score < 80, "Expected lower quality score");
assert(bad.escalate === true, "Expected escalation");
assert(bad.labels.includes("escalation_needed"), "Expected escalation label");

const good = reviewAgentOutput({
  context: "Customer asks about password reset.",
  expected: "Explain reset steps and offer support if the link fails.",
  response: "You can reset your password from Account Settings. If the reset link fails, our support team can review it.",
  policy: "Escalate security concerns only when account-specific access is required."
});

assert(good.score >= 70, "Expected acceptable score");
assert(good.report.includes("Score:"), "Expected report");

console.log("All tests passed.");
