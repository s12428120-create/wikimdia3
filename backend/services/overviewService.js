const mongoose = require('mongoose');
const EditWindowStat = require('../models/EditWindowStat');

const OVERVIEW_MINUTES = 60;

async function getOverview() {
  const latestWindow = await EditWindowStat
    .findOne({ windowEnd: { $lte: new Date() } })
    .sort({ windowEnd: -1 })
    .lean();

  const end = latestWindow
    ? new Date(latestWindow.windowEnd)
    : new Date();

  const since = new Date(
    end.getTime() - OVERVIEW_MINUTES * 60 * 1000
  );

  const records = await EditWindowStat.find({
    windowStart: { $gte: since },
    windowEnd: { $lte: end },
  })
    .sort({ windowStart: 1 })
    .lean();

  const windows = new Map();

  for (const record of records) {
    const key = record.windowStart.getTime();

    if (!windows.has(key)) {
      windows.set(key, {
        allWikis: null,
        individualWikis: {
          humanEdits: 0,
          botEdits: 0,
        },
      });
    }

    const window = windows.get(key);

    if (record.wiki === 'all') {
      window.allWikis = record;
    } else {
      window.individualWikis.humanEdits +=
        record.humanEdits ?? 0;

      window.individualWikis.botEdits +=
        record.botEdits ?? 0;
    }
  }

  let humanEdits = 0;
  let botEdits = 0;

  const editingActivity = [];

  for (const [windowStart, window] of windows) {
    const stats = window.allWikis ?? window.individualWikis;

    const human = stats.humanEdits ?? 0;
    const bot = stats.botEdits ?? 0;

    humanEdits += human;
    botEdits += bot;

    editingActivity.push({
      time: new Date(windowStart).toISOString(),
      edits: human + bot,
    });
  }

  const editorResult = latestWindow
    ? await mongoose.connection.db
        .collection('edits')
        .aggregate([
          {
            $match: {
              eventTime: {
                $gte: since,
                $lt: end,
              },
              user: {
                $type: 'string',
                $ne: '',
              },
            },
          },
          {
            $group: {
              _id: '$user',
            },
          },
          {
            $count: 'activeEditors',
          },
        ])
        .toArray()
    : [];

  const activeEditors =
    editorResult[0]?.activeEditors ?? 0;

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
    lastUpdated: latestWindow
      ? end.toISOString()
      : null,
    periodStart: latestWindow
      ? since.toISOString()
      : null,
    periodEnd: latestWindow
      ? end.toISOString()
      : null,
    isMockData: false,
  };
}

module.exports = { getOverview };