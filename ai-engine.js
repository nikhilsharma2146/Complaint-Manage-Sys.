// ══════════════════════════════════════════════════════════════════
//  ComplaintAI — AI Engine
//  Keyword-based complaint categorization and priority scoring
// ══════════════════════════════════════════════════════════════════

const CATEGORIES = {
  Billing: [
    "billing", "invoice", "charge", "overcharged", "refund", "payment",
    "subscription", "fee", "price", "money", "bank", "transaction",
    "receipt", "fraud", "dispute"
  ],
  Technical: [
    "crash", "crashed", "bug", "error", "login", "password", "account",
    "server", "broken", "slow", "not working", "down", "issue", "glitch",
    "code", "api", "dashboard", "data", "lost"
  ],
  Delivery: [
    "delivery", "shipped", "shipping", "package", "parcel", "order",
    "late", "delay", "tracking", "warehouse", "arrived", "missing",
    "courier", "transit"
  ],
  Service: [
    "support", "service", "staff", "representative", "rude", "response",
    "replied", "email", "phone", "help", "team", "customer", "experience",
    "contact", "ignored"
  ],
  Product: [
    "product", "item", "quality", "damaged", "screen", "defective",
    "replace", "return", "size", "color", "material", "broken", "faulty",
    "unit", "received"
  ],
  General: [
    "question", "inquiry", "update", "settings", "info", "information",
    "help", "how", "guide", "docs", "documentation", "change", "address"
  ]
};

const URGENCY_WORDS = [
  "refund", "fraud", "urgent", "immediately", "lawsuit", "crashed",
  "lost", "broken", "overcharged", "blocked", "dispute", "critical",
  "asap", "emergency", "unacceptable", "illegal", "stolen", "hacked"
];

/**
 * Classify a complaint description.
 * Returns: { category, priority, score, aiReason }
 */
function classify(text) {
  const t = text.toLowerCase();

  // Score each category by keyword hits
  const scores = {};
  for (const [cat, kws] of Object.entries(CATEGORIES)) {
    scores[cat] = kws.filter(k => t.includes(k)).length;
  }

  const best = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const category = best[0][1] > 0 ? best[0][0] : "General";
  const catMatches = Object.entries(scores)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `${k}(${v})`)
    .join(", ") || "none";

  // Urgency signals
  const urgencyHits = URGENCY_WORDS.filter(w => t.includes(w));
  const exclamations = (text.match(/!/g) || []).length;
  const capsRatio = text.replace(/[^A-Z]/g, "").length /
                    Math.max(text.replace(/\s/g, "").length, 1);
  const wordCount = text.trim().split(/\s+/).length;

  // Priority score (0-100)
  let score = 0;
  score += urgencyHits.length * 14;
  score += Math.min(exclamations * 5, 20);
  score += Math.min(capsRatio * 40, 20);
  score += Math.min(wordCount / 3, 15);
  score += best[0][1] * 3;
  score = Math.min(Math.round(score), 100);

  // Priority label
  let priority = "Low";
  if      (score >= 75) priority = "Critical";
  else if (score >= 50) priority = "High";
  else if (score >= 25) priority = "Medium";

  // Human-readable reasoning
  const reasons = [];
  if (urgencyHits.length)
    reasons.push(`Detected urgency keywords: ${urgencyHits.join(", ")}`);
  if (exclamations)
    reasons.push(`${exclamations} exclamation mark(s) indicate strong emotion`);
  if (capsRatio > 0.1)
    reasons.push("Elevated capitalization suggests frustration");
  reasons.push(`Category keyword matches — ${catMatches}`);
  reasons.push(`Priority score ${score}/100 → ${priority}`);

  return { category, priority, score, aiReason: reasons.join(". ") };
}
