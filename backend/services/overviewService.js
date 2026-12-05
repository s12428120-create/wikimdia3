const EditWindowStat = require('../models/EditWindowStat');

const OVERVIEW_MINUTES = 60;

async function getOverview() {
  const now = new Date();
  const since = new Date(now.getTime() - OVERVIEW_MINUTES * 60 * 1000);

  const records = await EditWindowStat.find({
    windowStart: { $gte: since, $lte: now },
    windowEnd: { $lte: now },
  })
    .select('windowStart windowEnd wiki humanEdits botEdits activeEditors')
    .sort({ windowStart: 1 })
    .lean();

  const windows = new Map();

  for (const record of records) {
    const key = record.windowStart.getTime();

    if (!windows.has(key)) {
      windows.set(key, {
        allWikis: null,
        individualWikis: { humanEdits: 0, botEdits: 0, activeEditors: 0 },
        windowEnd: record.windowEnd,
      });
    }

    const window = windows.get(key);

    // Prefer the combined record when Spark supplies one for this window.
    if (record.wiki === 'all') {
      window.allWikis = record;
    } else {
      window.individualWikis.humanEdits += record.humanEdits ?? 0;
      window.individualWikis.botEdits += record.botEdits ?? 0;
      window.individualWikis.activeEditors += record.activeEditors ?? 0;
    }
  }

  let humanEdits = 0;
  let botEdits = 0;
  let activeEditors = 0;
  let lastUpdated = null;
  const editingActivity = [];

  for (const [windowStart, window] of windows) {
    const stats = window.allWikis ?? window.individualWikis;
    const human = stats.humanEdits ?? 0;
    const bot = stats.botEdits ?? 0;

    humanEdits += human;
    botEdits += bot;
    activeEditors = Math.max(activeEditors, stats.activeEditors ?? 0);
    lastUpdated = window.windowEnd.toISOString();

    editingActivity.push({
      time: new Date(windowStart).toISOString(),
      edits: human + bot,
    });
  }

  return {
    totalEdits: humanEdits + botEdits,
    humanEdits,
    botEdits,
    activeEditors,
    editingActivity,
    humanBotBreakdown: [
      { type: 'Human', count: humanEdits },
      { type: 'Bot', count: botEdits },
    ],
    lastUpdated,
  };
}

module.exports = { getOverview };