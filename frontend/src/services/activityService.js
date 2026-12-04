const API_URL = "http://localhost:5000/api";

async function fetchData(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

export async function getActivityStats() {
  const data = await fetchData("/activity");
  return data.activityStats;
}

export async function getRecentEdits() {
  const data = await fetchData("/activity");
  return data.recentEdits;
}

export function getTopEditedPages() {
  return fetchData("/pages/top");
}

export function getEditingAlerts() {
  return fetchData("/alerts");
}

export async function getFilteredEdits(
  wiki = "all",
  editorType = "all"
) {
  const params = new URLSearchParams();

  if (wiki !== "all") {
    params.set("wiki", wiki);
  }

  if (editorType === "human") {
    params.set("isBot", "false");
  } else if (editorType === "bot") {
    params.set("isBot", "true");
  }

  const query = params.toString();

  const data = await fetchData(
    `/activity${query ? `?${query}` : ""}`
  );

  return data.recentEdits;
}

export async function getLiveActivityData() {
  const [activity, topPages, alerts] = await Promise.all([
    fetchData("/activity"),
    getTopEditedPages(),
    getEditingAlerts(),
  ]);

  return {
    stats: activity.activityStats,
    edits: activity.recentEdits,
    topPages,
    alerts,
    wikiLabels: activity.wikiLabels,
  };
}