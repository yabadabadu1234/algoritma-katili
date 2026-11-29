/* Özellik bayrakları, zorluk düzeyleri ve URL parametreleriyle demo anahtarları.
   Kriz görevleri ana akışı bozmadan bu bayraklarla yönetilir. */

export const DEFAULT_FLAGS = {
  aiEnabled: false,       // Varsayılan: AI kapalı, oyun onsuz tam çalışır
  hints: true,            // 3 kademeli ipucu sistemi
  timer: false,           // İsteğe bağlı vaka zamanlayıcısı
  timerSeconds: 900,      // Varsayılan 15 dk; demo testi için ayarlanabilir
  stats: true,            // Analizsiz yerel istatistikler
  notes: true,            // Dedektif not defteri
  confrontation: true,    // Çelişki sonrası yüzleştirme notu
  reducedMotion: false,   // Hareketi azalt
  highContrast: false,    // Yüksek kontrast
  kriz1Timestamp: true,   // Kriz 1 (W-B1): Yanlış zaman damgalı sahte delil denetimi
  kriz2Expiry: true,      // Kriz 2: Delil geçerlilik süresi ve kanıt kasası
  kriz2TtlSeconds: 120,   // Demo için ayarlanabilir geçerlilik süresi (varsayılan 2 dk)
  kriz2VaultCapacity: 3,  // Kanıt kasası kapasitesi
  kriz3Retraction: true,  // Kriz 3: Tanık geri çekilme ve yeni diyalog dalı
  wk4SameSource: true,    // W-K4: Aynı kaynaktan iki delil uyarısı ve bağımsız doğrulama sayısı
  wk8MidGameReload: true, // W-K8: Oyun ortasında ilerlemeyi koruyarak yeni JSON yükleme
};

export const DIFFICULTIES = {
  caylak: {
    id: "caylak",
    labelKey: "diff.caylak",
    maxHints: 5,
    hintPenalty: 0,
    decoyPenalty: 3,
    showQuestionHint: true,
  },
  dedektif: {
    id: "dedektif",
    labelKey: "diff.dedektif",
    maxHints: 3,
    hintPenalty: 3,
    decoyPenalty: 5,
    showQuestionHint: false,
  },
  basmufettis: {
    id: "basmufettis",
    labelKey: "diff.basmufettis",
    maxHints: 1,
    hintPenalty: 8,
    decoyPenalty: 8,
    showQuestionHint: false,
  },
};

export function parseUrlOverrides(search = "") {
  const out = { flags: {}, settings: {} };
  if (!search) return out;
  const p = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  if (p.has("case")) out.caseId = p.get("case");
  if (p.has("kriz1")) {
    const v = p.get("kriz1").toLowerCase();
    out.flags.kriz1Timestamp = v === "1" || v === "true" || v === "on";
  }
  if (p.has("kriz2")) {
    const v = p.get("kriz2").toLowerCase();
    out.flags.kriz2Expiry = v === "1" || v === "true" || v === "on";
  }
  if (p.has("kriz2_ttl")) {
    const t = Number(p.get("kriz2_ttl"));
    if (!Number.isNaN(t) && t >= 10) out.flags.kriz2TtlSeconds = Math.min(3600, Math.round(t));
  }
  if (p.has("kriz2_cap")) {
    const c = Number(p.get("kriz2_cap"));
    if (!Number.isNaN(c) && c >= 1) out.flags.kriz2VaultCapacity = Math.min(10, Math.round(c));
  }
  if (p.has("kriz3")) {
    const v = p.get("kriz3").toLowerCase();
    out.flags.kriz3Retraction = v === "1" || v === "true" || v === "on";
  }
  if (p.has("kriz3_now")) {
    const v = p.get("kriz3_now").toLowerCase();
    if (v === "1" || v === "true" || v === "on") out.kriz3Now = true;
  }
  if (p.has("wk4")) {
    const v = p.get("wk4").toLowerCase();
    out.flags.wk4SameSource = v === "1" || v === "true" || v === "on";
  }
  if (p.has("wk8")) {
    const v = p.get("wk8").toLowerCase();
    out.flags.wk8MidGameReload = v === "1" || v === "true" || v === "on";
  }
  if (p.has("diff") && DIFFICULTIES[p.get("diff")]) out.difficulty = p.get("diff");
  if (p.has("ai")) {
    const v = p.get("ai").toLowerCase();
    out.settings.ai = v === "1" || v === "true" || v === "on";
    out.flags.aiEnabled = out.settings.ai;
  }
  if (p.has("delay")) {
    const d = Number(p.get("delay"));
    if (!Number.isNaN(d) && d >= 0) out.settings.delay = Math.min(10, d);
  }
  if (p.has("timer")) {
    const t = Number(p.get("timer"));
    if (!Number.isNaN(t) && t > 0) {
      out.flags.timer = true;
      out.flags.timerSeconds = Math.max(10, Math.min(7200, Math.round(t)));
    } else if (p.get("timer") === "off" || p.get("timer") === "0") {
      out.flags.timer = false;
    }
  }
  if (p.has("flags")) {
    for (const part of p.get("flags").split(",")) {
      const [k, val] = part.split("=");
      if (k && k in DEFAULT_FLAGS) {
        out.flags[k] = val === undefined ? true : val === "1" || val === "true" || val === "on";
      }
    }
  }
  return out;
}

export function mergeFlags(savedFlags = {}, urlOverrides = {}) {
  return { ...DEFAULT_FLAGS, ...(savedFlags || {}), ...(urlOverrides || {}) };
}
