const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = "Request failed";
    try {
      const body = await response.json();
      message = body.detail || message;
    } catch {
      message = response.statusText || message;
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }
  return response.json();
}

export const api = {
  health: () => request("/health"),
  getCourts: () => request("/courts"),
  createCourt: (payload) =>
    request("/courts", { method: "POST", body: JSON.stringify(payload) }),
  getCourt: (id) => request(`/courts/${id}`),
  checkIn: (courtId) => request(`/courts/${courtId}/checkins`, { method: "POST" }),
  getActiveCheckins: () => request("/checkins/active"),
  getSkillLogs: () => request("/skills/logs"),
  createSkillLog: (payload) =>
    request("/skills/logs", { method: "POST", body: JSON.stringify(payload) }),
  getSkillSummary: () => request("/skills/summary"),
  getGames: () => request("/games"),
  createGame: (payload) =>
    request("/games", { method: "POST", body: JSON.stringify(payload) }),
  joinGame: (gameId) => request(`/games/${gameId}/join`, { method: "POST" }),
  reportWinner: (gameId, winnerName) =>
    request(`/games/${gameId}/report-winner`, {
      method: "POST",
      body: JSON.stringify({ winner_name: winnerName }),
    }),
  getLeaderboard: () => request("/leaderboard"),
  getPointsLedger: (userId = "demo_user") => request(`/points/ledger?user_id=${userId}`),
  getPointsSummary: (userId = "demo_user") => request(`/points/summary/${userId}`),
  getProfile: () => request("/profile/demo_user"),
};
