/* Analizsiz (sunucusuz) yerel dedektif istatistikleri ve başarım rozetleri. */

export const BADGES = [
  { id: "ilk-cozum", icon: "🏅", titleKey: "badge.first.title", descKey: "badge.first.desc" },
  { id: "keskin-goz", icon: "🎯", titleKey: "badge.perfect.title", descKey: "badge.perfect.desc" },
  { id: "celiski-avcisi", icon: "⚡", titleKey: "badge.contradiction.title", descKey: "badge.contradiction.desc" },
  { id: "sifir-ipucu", icon: "🧠", titleKey: "badge.nohint.title", descKey: "badge.nohint.desc" },
  { id: "uclu-usta", icon: "👑", titleKey: "badge.three.title", descKey: "badge.three.desc" },
];

export function emptyStats() {
  return {
    solvedCases: {}, // caseId -> { bestScore, attempts, lastKarar, lastAt }
    totalRuns: 0,
    totalDeductions: 0,
    totalContradictions: 0,
    badges: [],
    history: [], // son 10 deneme
  };
}

export function recordRun(stats, { caseId, caseTitle, report, deductions, hintsUsed, difficulty, elapsedSec }) {
  const s = {
    ...emptyStats(),
    ...(stats || {}),
    solvedCases: { ...(stats?.solvedCases || {}) },
    badges: [...(stats?.badges || [])],
    history: [...(stats?.history || [])],
  };

  s.totalRuns += 1;
  s.totalDeductions += (deductions || []).length;
  const contradictions = (deductions || []).filter((d) => d.kind === "çelişki").length;
  s.totalContradictions += contradictions;

  const prev = s.solvedCases[caseId] || { bestScore: 0, attempts: 0 };
  s.solvedCases[caseId] = {
    bestScore: Math.max(prev.bestScore, report.puan),
    attempts: prev.attempts + 1,
    lastScore: report.puan,
    lastKarar: report.karar,
    lastAt: new Date().toISOString(),
  };

  s.history.unshift({
    caseId,
    caseTitle: caseTitle || caseId,
    score: report.puan,
    karar: report.karar,
    difficulty: difficulty || "dedektif",
    hintsUsed: hintsUsed || 0,
    elapsedSec: elapsedSec || 0,
    at: new Date().toISOString(),
  });
  s.history = s.history.slice(0, 10);

  const earn = (id) => { if (!s.badges.includes(id)) s.badges.push(id); };
  if (report.kisi && report.neden) earn("ilk-cozum");
  if (report.puan >= 95) earn("keskin-goz");
  if (contradictions >= 1) earn("celiski-avcisi");
  if (report.puan >= 85 && (hintsUsed || 0) === 0) earn("sifir-ipucu");
  const solvedCount = Object.values(s.solvedCases).filter((x) => x.bestScore >= 70).length;
  if (solvedCount >= 3) earn("uclu-usta");

  return s;
}

export function summarizeStats(stats) {
  const s = stats || emptyStats();
  const cases = Object.values(s.solvedCases || {});
  const solvedCount = cases.filter((x) => x.bestScore >= 70).length;
  const bestOverall = cases.reduce((m, x) => Math.max(m, x.bestScore || 0), 0);
  const avgScore = s.history.length
    ? Math.round(s.history.reduce((sum, h) => sum + (h.score || 0), 0) / s.history.length)
    : 0;
  return {
    totalRuns: s.totalRuns || 0,
    solvedCount,
    bestOverall,
    avgScore,
    badgeCount: (s.badges || []).length,
    totalBadges: BADGES.length,
  };
}
