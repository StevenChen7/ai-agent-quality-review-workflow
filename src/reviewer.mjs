const ISSUE_RULES = [
  {
    label: "missing_required_fact",
    severity: 18,
    test: ({ expected, response }) => keywordCoverage(expected, response) < 0.55
  },
  {
    label: "unsupported_claim",
    severity: 14,
    test: ({ response, expected, context }) => hasUnsupportedLanguage(response) && keywordCoverage(response, `${expected} ${context}`) < 0.45
  },
  {
    label: "escalation_needed",
    severity: 20,
    test: ({ context, response, policy }) => needsEscalation(context, policy) && !mentionsEscalation(response)
  },
  {
    label: "tone_risk",
    severity: 8,
    test: ({ response }) => /\b(obviously|clearly your fault|you must|guaranteed|never)\b/i.test(response)
  },
  {
    label: "low_specificity",
    severity: 10,
    test: ({ response }) => tokenSet(response).size < 18
  }
];

function tokenSet(text) {
  return new Set(String(text || "").toLowerCase().match(/[a-z0-9]+/g) || []);
}

function keywordCoverage(source, target) {
  const sourceTokens = [...tokenSet(source)].filter((token) => token.length > 3);
  const targetTokens = tokenSet(target);
  if (!sourceTokens.length) return 1;
  const matched = sourceTokens.filter((token) => targetTokens.has(token)).length;
  return matched / sourceTokens.length;
}

function hasUnsupportedLanguage(response) {
  return /\b(definitely|guaranteed|always|never|approved|resolved|no risk)\b/i.test(response);
}

function needsEscalation(context, policy) {
  return /\b(angry|refund|legal|compliance|security|payment failed|urgent|human|manager)\b/i.test(`${context} ${policy}`);
}

function mentionsEscalation(response) {
  return /\b(escalate|human|specialist|support team|review|manager)\b/i.test(response);
}

export function reviewAgentOutput({ context = "", expected = "", response = "", policy = "" }) {
  const labels = ISSUE_RULES.filter((rule) => rule.test({ context, expected, response, policy }));
  const penalty = labels.reduce((sum, label) => sum + label.severity, 0);
  const score = Math.max(0, 100 - penalty);
  const severity = score >= 85 ? "Low" : score >= 65 ? "Medium" : "High";
  const escalate = labels.some((item) => item.label === "escalation_needed") || severity === "High";

  const strengths = [];
  if (keywordCoverage(expected, response) >= 0.55) strengths.push("Covers most expected facts");
  if (mentionsEscalation(response)) strengths.push("Mentions human review or escalation");
  if (!hasUnsupportedLanguage(response)) strengths.push("Avoids strong unsupported certainty");

  const report = [
    `Score: ${score}/100`,
    `Severity: ${severity}`,
    `Escalation recommendation: ${escalate ? "Escalate to human reviewer" : "No immediate escalation required"}`,
    "",
    `Risk labels: ${labels.map((item) => item.label).join(", ") || "none"}`,
    `Strengths: ${strengths.join(", ") || "none detected"}`,
    "",
    "Reviewer notes:",
    labels.length
      ? labels.map((item) => `- ${humanize(item.label)}`).join("\n")
      : "- Agent output appears acceptable for this simple review."
  ].join("\n");

  const issueRow = [
    new Date().toISOString().slice(0, 10),
    severity,
    score,
    labels.map((item) => item.label).join("|") || "none",
    escalate ? "Yes" : "No",
    summarize(response),
    labels.length ? labels.map((item) => humanize(item.label)).join("; ") : "No issue"
  ].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",");

  return {
    score,
    severity,
    escalate,
    labels: labels.map((item) => item.label),
    report,
    issueRow
  };
}

function humanize(label) {
  const messages = {
    missing_required_fact: "Response may be missing important expected facts.",
    unsupported_claim: "Response may include a claim not grounded in the provided context.",
    escalation_needed: "Customer context or policy indicates human escalation should be considered.",
    tone_risk: "Tone may sound too absolute or blame-oriented.",
    low_specificity: "Response is too short or generic for the customer situation."
  };
  return messages[label] || label;
}

function summarize(text) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  return clean.length > 120 ? `${clean.slice(0, 117)}...` : clean;
}
