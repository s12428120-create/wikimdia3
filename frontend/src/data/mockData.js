// Mock data for the Overview page (demo data only, NOT real Wikimedia data).
// Numbers are internally consistent:
//   totalEdits = humanEdits + botEdits = sum of editingActivity counts.

export const overviewMockData = {
  totalEdits: 12450,
  humanEdits: 9850,
  botEdits: 2600,
  activeEditors: 1284,
  editingActivity: [
    { time: '2026-11-27T23:00:00Z', edits: 780 },
    { time: '2026-11-28T00:00:00Z', edits: 820 },
    { time: '2026-11-28T01:00:00Z', edits: 910 },
    { time: '2026-11-28T02:00:00Z', edits: 1020 },
    { time: '2026-11-28T03:00:00Z', edits: 1100 },
    { time: '2026-11-28T04:00:00Z', edits: 1190 },
    { time: '2026-11-28T05:00:00Z', edits: 1250 },
    { time: '2026-11-28T06:00:00Z', edits: 1320 },
    { time: '2026-11-28T07:00:00Z', edits: 1280 },
    { time: '2026-11-28T08:00:00Z', edits: 1150 },
    { time: '2026-11-28T09:00:00Z', edits: 990 },
    { time: '2026-11-28T10:00:00Z', edits: 640 },
  ],
  humanBotBreakdown: [
    { type: 'Human', count: 9850 },
    { type: 'Bot', count: 2600 },
  ],
  lastUpdated: '2026-11-28T10:30:00Z',
};
