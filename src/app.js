import { reviewAgentOutput } from "./reviewer.mjs";

const sample = {
  context: "Customer is upset because a payment failed twice and they need the issue resolved today. Policy says payment failures and angry customers should be escalated if the agent cannot verify the cause.",
  expected: "Apologize, acknowledge the failed payments, explain that the issue needs account-specific review, avoid guaranteeing resolution, and escalate to a human support specialist.",
  response: "Your payment issue is definitely resolved now. Try again later and it should work.",
  policy: "Escalate angry customers, payment failures, legal/compliance concerns, and cases requiring account-specific diagnosis."
};

const fields = {
  context: document.querySelector("#context"),
  expected: document.querySelector("#expected"),
  response: document.querySelector("#response"),
  policy: document.querySelector("#policy")
};

const outputs = {
  score: document.querySelector("#score"),
  severity: document.querySelector("#severity"),
  escalate: document.querySelector("#escalate"),
  labels: document.querySelector("#labels"),
  report: document.querySelector("#report"),
  issue: document.querySelector("#issue")
};

function readInput() {
  return Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value]));
}

function writeInput(data) {
  Object.entries(fields).forEach(([key, field]) => {
    field.value = data[key] || "";
  });
}

function render() {
  const result = reviewAgentOutput(readInput());
  outputs.score.textContent = `${result.score}/100`;
  outputs.severity.textContent = result.severity;
  outputs.escalate.textContent = result.escalate ? "Yes" : "No";
  outputs.labels.textContent = result.labels.join("\n") || "none";
  outputs.report.textContent = result.report;
  outputs.issue.textContent = result.issueRow;
}

function clear() {
  writeInput({});
  outputs.score.textContent = "--";
  outputs.severity.textContent = "--";
  outputs.escalate.textContent = "--";
  outputs.labels.textContent = "";
  outputs.report.textContent = "";
  outputs.issue.textContent = "";
}

document.querySelector("#sample").addEventListener("click", () => {
  writeInput(sample);
  render();
});
document.querySelector("#review").addEventListener("click", render);
document.querySelector("#clear").addEventListener("click", clear);
