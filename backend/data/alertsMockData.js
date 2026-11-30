const editingAlerts = [
  {
    id: "alert-001",
    pageTitle: "Artificial intelligence",
    wiki: "enwiki",
    editCount: 45,
    timeWindow: "5 minutes",
    severity: "High",
    timestamp: "2026-11-28T10:31:00Z",
    description:
      "Editing activity rose well above this page's usual level during the latest window. This shows higher activity, not confirmed vandalism.",
  },
  {
    id: "alert-002",
    pageTitle: "2026 FIFA World Cup",
    wiki: "enwiki",
    editCount: 38,
    timeWindow: "10 minutes",
    severity: "Medium",
    timestamp: "2026-11-28T10:22:00Z",
    description:
      "Several editors updated the same sections within a short period. This pattern is common while a live event is ongoing.",
  },
  {
    id: "alert-003",
    pageTitle: "Intelligence artificielle",
    wiki: "frwiki",
    editCount: 19,
    timeWindow: "10 minutes",
    severity: "Low",
    timestamp: "2026-11-28T10:14:00Z",
    description:
      "A small increase in edits compared with the page's recent average.",
  },
  {
    id: "alert-004",
    pageTitle: "Berlin",
    wiki: "dewiki",
    editCount: 27,
    timeWindow: "5 minutes",
    severity: "Medium",
    timestamp: "2026-11-28T10:05:00Z",
    description:
      "Several category and infobox edits were made within a short window.",
  },
  {
    id: "alert-005",
    pageTitle: "الذكاء الاصطناعي",
    wiki: "arwiki",
    editCount: 12,
    timeWindow: "15 minutes",
    severity: "Low",
    timestamp: "2026-11-28T09:52:00Z",
    description:
      "Edit count is slightly above the previous monitoring window.",
  },
  {
    id: "alert-006",
    pageTitle: "Q42",
    wiki: "wikidatawiki",
    editCount: 64,
    timeWindow: "5 minutes",
    severity: "High",
    timestamp: "2026-11-28T09:38:00Z",
    description:
      "Most edits in this window came from bot accounts. Automated edits are common on Wikidata, but the volume is higher than usual.",
  },
];

module.exports = { editingAlerts };