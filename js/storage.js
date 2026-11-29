/* Dayanıklı tarayıcı depolama katmanı:
   - Bozuk JSON verisini yakalar ve güvenli yedeğe döner.
   - Depolama kotası aşımında çökmeden bellek içi yedeğe geçer.
   - Dışa aktarımda API anahtarı gibi sırları asla dosyaya yazmaz. */

const memoryFallback = new Map();

export function createStorage(backend = typeof localStorage !== "undefined" ? localStorage : null) {
  let quotaWarned = false;

  function read(key, fallback) {
    try {
      const raw = backend ? backend.getItem(key) : memoryFallback.get(key) ?? null;
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    const serialized = JSON.stringify(value);
    memoryFallback.set(key, serialized);
    if (!backend) return { ok: true, memoryOnly: true };
    try {
      backend.setItem(key, serialized);
      return { ok: true, memoryOnly: false };
    } catch (err) {
      const wasWarned = quotaWarned;
      quotaWarned = true;
      return { ok: false, memoryOnly: true, firstWarning: !wasWarned, error: err?.message || "Depolama hatası" };
    }
  }

  function remove(key) {
    memoryFallback.delete(key);
    try {
      if (backend) backend.removeItem(key);
    } catch { /* yoksay */ }
  }

  function sanitizeSaveState(raw, caseId) {
    if (!raw || typeof raw !== "object" || raw.caseId !== caseId) return null;
    return {
      caseId,
      discovered: Array.isArray(raw.discovered) ? raw.discovered.filter((x) => typeof x === "string") : [],
      asked: Array.isArray(raw.asked) ? raw.asked.filter((x) => typeof x === "string") : [],
      shown: raw.shown && typeof raw.shown === "object" ? { ...raw.shown } : {},
      deductions: Array.isArray(raw.deductions) ? raw.deductions.filter((x) => typeof x === "string") : [],
      attempts: Array.isArray(raw.attempts) ? raw.attempts.slice(-200) : [],
      notes: raw.notes && typeof raw.notes === "object" ? { ...raw.notes } : {},
      weights: raw.weights && typeof raw.weights === "object" ? { ...raw.weights } : {},
      vault: Array.isArray(raw.vault) ? raw.vault.filter((x) => typeof x === "string") : [],
      archived: Array.isArray(raw.archived) ? raw.archived.filter((x) => typeof x === "string") : [],
      discoveredAt: raw.discoveredAt && typeof raw.discoveredAt === "object" ? { ...raw.discoveredAt } : {},
      activeSec: Number.isFinite(raw.activeSec) ? Math.max(0, raw.activeSec) : 0,
      retracted: Boolean(raw.retracted),
      suspectMarks: raw.suspectMarks && typeof raw.suspectMarks === "object" ? { ...raw.suspectMarks } : {},
      hintsUsed: Number.isFinite(raw.hintsUsed) ? Math.max(0, raw.hintsUsed) : 0,
      difficulty: typeof raw.difficulty === "string" ? raw.difficulty : "dedektif",
      report: raw.report && typeof raw.report === "object" ? raw.report : null,
      elapsedSec: Number.isFinite(raw.elapsedSec) ? Math.max(0, raw.elapsedSec) : 0,
    };
  }

  function exportBundle({ settings, saves, stats, flags }) {
    const safeSettings = { ...(settings || {}) };
    delete safeSettings.key; // API anahtarı asla dışa aktarılmaz
    return {
      schema: 1,
      exportedAt: new Date().toISOString(),
      settings: safeSettings,
      flags: flags || {},
      saves: saves || {},
      stats: stats || {},
    };
  }

  function validateBundle(bundle) {
    if (!bundle || typeof bundle !== "object" || bundle.schema !== 1) {
      return { ok: false, error: "Geçersiz yedek dosyası biçimi." };
    }
    return { ok: true };
  }

  return { read, write, remove, sanitizeSaveState, exportBundle, validateBundle };
}
