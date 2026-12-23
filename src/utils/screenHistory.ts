export interface QuickScreen {
  screen: string;
  subScreen: string;
  count: number;
  lastOpened: number;
}

const STORAGE_KEY = "lotaxy_top_screens";

export function recordScreenVisit(
  screen: string,
  subScreen = "",
): QuickScreen[] {
  if (screen === "Portal" || screen === "Setting") return getTopScreens();

  const list = getAllHistory();
  const now = Date.now();
  const existing = list.find(
    (item) => item.screen === screen && item.subScreen === subScreen,
  );

  if (existing) {
    existing.count += 1;
    existing.lastOpened = now;
  } else {
    list.push({ screen, subScreen, count: 1, lastOpened: now });
  }

  // Keep only top 15 raw entries so storage never grows large
  const trimmed = sortFrecency(list).slice(0, 15);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));

  return trimmed.slice(0, 4);
}

export function getTopScreens(): QuickScreen[] {
  return sortFrecency(getAllHistory()).slice(0, 4);
}

function getAllHistory(): QuickScreen[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function sortFrecency(list: QuickScreen[]): QuickScreen[] {
  const now = Date.now();
  return [...list].sort((a, b) => {
    // Recency bonus fades over 24 hours (max +15 points)
    const recencyA = Math.max(0, 15 - (now - a.lastOpened) / (1000 * 60 * 90));
    const recencyB = Math.max(0, 15 - (now - b.lastOpened) / (1000 * 60 * 90));

    const scoreA = a.count * 5 + recencyA;
    const scoreB = b.count * 5 + recencyB;

    return scoreB - scoreA;
  });
}
