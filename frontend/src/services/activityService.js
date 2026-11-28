
import {
  activityStats,
  topEditedPages,
  recentEdits,
  editingAlerts,
} from "../data/activityMockData";

const MOCK_DELAY_MS = 400;

function mockRequest(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), MOCK_DELAY_MS);
  });
}

export function getActivityStats() {
  return mockRequest(activityStats);
}

export function getTopEditedPages() {
  return mockRequest(topEditedPages);
}

export function getRecentEdits() {
  return mockRequest(recentEdits);
}

export function getEditingAlerts() {
  return mockRequest(editingAlerts);
}

export async function getLiveActivityData() {
  const [stats, topPages, edits, alerts] = await Promise.all([
    getActivityStats(),
    getTopEditedPages(),
    getRecentEdits(),
    getEditingAlerts(),
  ]);

  return { stats, topPages, edits, alerts };
}