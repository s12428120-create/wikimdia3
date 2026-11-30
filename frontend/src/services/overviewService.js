import { overviewMockData } from '../data/mockData';

// Set VITE_USE_API=true in frontend/.env once GET /api/overview exists.
const USE_API = import.meta.env.VITE_USE_API === 'true';
const API_URL = '/api/overview';

// Makes sure the UI always receives the same shape, whether data is mock or real.
function normalizeOverview(raw, isMockData) {
  const humanEdits = Number(raw.humanEdits) || 0;
  const botEdits = Number(raw.botEdits) || 0;
  return {
    totalEdits: Number(raw.totalEdits ?? humanEdits + botEdits),
    humanEdits,
    botEdits,
    activeEditors: Number(raw.activeEditors) || 0,
    editingActivity: raw.editingActivity ?? [],
    humanBotBreakdown: raw.humanBotBreakdown ?? [
      { type: 'Human', count: humanEdits },
      { type: 'Bot', count: botEdits },
    ],
    lastUpdated: raw.lastUpdated ?? null,
    isMockData,
  };
}

export async function getOverview() {
  if (USE_API) {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`Overview request failed (${response.status})`);
    return normalizeOverview(await response.json(), false);
  }
  // Mock mode: simulate a short network delay.
  await new Promise((resolve) => setTimeout(resolve, 300));
  return normalizeOverview(overviewMockData, true);
}
