/* Uluslararasılaştırma (i18n) katmanı:
   - Varsayılan dil Türkçe (tr), ikinci dil İngilizce (en).
   - Yer tutucu ({degisken}) ve Intl sayı/saat biçimlendirme destekler.
   - Eksik anahtarda güvenli biçimde ana dile (tr) düşer. */

export const MESSAGES = {
  tr: {
    "app.title": "Dedektif Masası",
    "app.subtitle": "Algoritmayı Kim Öldürdü?",
    "nav.skip": "İçeriğe geç",
    "nav.how": "Nasıl oynanır?",
    "nav.settings": "Ayarlar",
    "nav.stats": "İstatistikler",
    "nav.editor": "Vaka Editörü",
    "nav.shortcuts": "Kısayollar (?)",
    "tab.case": "Vaka",
    "tab.archive": "Arşiv",
    "tab.interrogate": "Sorgu",
    "tab.board": "Pano",
    "tab.timeline": "Zaman",
    "status.aiOff": "AI Kapalı (Çevrimdışı Hazır)",
    "status.aiOn": "AI Açık (Üslûp)",
    "status.progress": "Delil {disc}/{total} · Çıkarım {ded}/{dedTotal}",
    "diff.caylak": "Çaylak",
    "diff.dedektif": "Dedektif",
    "diff.basmufettis": "Başmüfettiş",
    "badge.first.title": "İlk Çözüm",
    "badge.first.desc": "Bir vakada doğru sorumlu ve nedeni buldun.",
    "badge.perfect.title": "Keskin Göz",
    "badge.perfect.desc": "Bir vakadan 95 veya üzeri puan aldın.",
    "badge.contradiction.title": "Çelişki Avcısı",
    "badge.contradiction.desc": "İfade ve kayıt arasındaki bir çelişkiyi yakaladın.",
    "badge.nohint.title": "Sıfır İpucu",
    "badge.nohint.desc": "Hiç ipucu almadan 85+ puanla çözdün.",
    "badge.three.title": "Üçlü Usta",
    "badge.three.desc": "En az 3 farklı vakayı 70+ puanla çözdün.",
    "case.summary": "Vaka özeti",
    "case.goal": "Hedefin:",
    "case.steps": "Yapman gerekenler: 1) Arşivdeki delilleri oku · 2) Şüphelileri sorgula, yeni deliller aç · 3) Panoda iki delili bağla · 4) Raporunu sun.",
    "case.submit": "Raporu sun ⚖️",
    "case.reset": "Baştan başla",
    "case.hint": "İpucu al ({left} kaldı)",
    "case.select": "Vaka seçimi",
    "board.title": "Delil panosu",
    "board.link": "Delilleri bağla",
    "board.undo": "Geri al",
    "board.deductions": "Kurduğun çıkarımlar ({count}/{total})",
    "board.empty": "Henüz çıkarım yok. İlk önerin: aynı saatte ya da aynı dosyada buluşan iki delili dene.",
    "archive.title": "Delil arşivi",
    "archive.all": "Hepsi",
    "archive.onlyNew": "Yeni",
    "archive.onlyUnused": "Kullanılmamış",
    "archive.searchPlaceholder": "Delillerde ara (ör. svc-sync, 08:42, şema)",
    "archive.empty": "Bu süzgece uyan delil yok. Süzgeci “Hepsi” yapmayı dene.",
    "archive.lockedMore": "🔒 {count} delil daha var. Şüphelilere doğru soruları sorarak ortaya çıkar.",
    "archive.allUnlocked": "✅ Bütün delillere ulaştın.",
    "timeline.title": "Olay zaman çizelgesi",
    "interrogate.title": "Sorgu odası",
    "interrogate.questions": "Sorular ({asked}/{total})",
    "interrogate.thinking": "{name} düşünüyor…",
    "report.title": "Final raporu",
    "report.resultTitle": "Sonuç raporu",
    "report.retry": "Yeniden dene",
    "report.exportMd": "Markdown indir",
    "report.exportJson": "JSON indir",
    "report.copy": "Panoya kopyala",
    "report.print": "Yazdır / PDF",
    "settings.title": "Ayarlar",
    "settings.save": "Kaydet",
    "settings.saved": "Ayarlar kaydedildi.",
  },
  en: {
    "app.title": "Detective Desk",
    "app.subtitle": "Who Killed the Algorithm?",
    "nav.skip": "Skip to content",
    "nav.how": "How to play?",
    "nav.settings": "Settings",
    "nav.stats": "Statistics",
    "nav.editor": "Case Editor",
    "nav.shortcuts": "Shortcuts (?)",
    "tab.case": "Case",
    "tab.archive": "Archive",
    "tab.interrogate": "Question",
    "tab.board": "Board",
    "tab.timeline": "Timeline",
    "status.aiOff": "AI Off (Offline Ready)",
    "status.aiOn": "AI On (Tone)",
    "status.progress": "Evidence {disc}/{total} · Deductions {ded}/{dedTotal}",
    "diff.caylak": "Rookie",
    "diff.dedektif": "Detective",
    "diff.basmufettis": "Chief Inspector",
    "badge.first.title": "First Solve",
    "badge.first.desc": "Identified both culprit and cause in a case.",
    "badge.perfect.title": "Sharp Eye",
    "badge.perfect.desc": "Scored 95 or higher on a case.",
    "badge.contradiction.title": "Contradiction Hunter",
    "badge.contradiction.desc": "Caught a contradiction between statement and log.",
    "badge.nohint.title": "Zero Hints",
    "badge.nohint.desc": "Solved with 85+ points without using any hints.",
    "badge.three.title": "Triple Master",
    "badge.three.desc": "Solved at least 3 different cases with 70+ points.",
    "case.summary": "Case brief",
    "case.goal": "Your goal:",
    "case.steps": "Steps: 1) Read evidence in Archive · 2) Question suspects to unlock clues · 3) Link two clues on the Board · 4) Submit your report.",
    "case.submit": "Submit report ⚖️",
    "case.reset": "Start over",
    "case.hint": "Get hint ({left} left)",
    "case.select": "Select case",
    "board.title": "Evidence board",
    "board.link": "Link evidence",
    "board.undo": "Undo",
    "board.deductions": "Your deductions ({count}/{total})",
    "board.empty": "No deductions yet. Try pairing two clues from the same timestamp or file.",
    "archive.title": "Evidence archive",
    "archive.all": "All",
    "archive.onlyNew": "New",
    "archive.onlyUnused": "Unused",
    "archive.searchPlaceholder": "Search evidence (e.g. svc-sync, 08:42, schema)",
    "archive.empty": "No evidence matches this filter. Try switching to “All”.",
    "archive.lockedMore": "🔒 {count} more evidence items locked. Ask suspects the right questions to unlock them.",
    "archive.allUnlocked": "✅ All evidence discovered.",
    "timeline.title": "Event timeline",
    "interrogate.title": "Interrogation room",
    "interrogate.questions": "Questions ({asked}/{total})",
    "interrogate.thinking": "{name} is thinking…",
    "report.title": "Final report",
    "report.resultTitle": "Case verdict",
    "report.retry": "Try again",
    "report.exportMd": "Download Markdown",
    "report.exportJson": "Download JSON",
    "report.copy": "Copy to clipboard",
    "report.print": "Print / PDF",
    "settings.title": "Settings",
    "settings.save": "Save",
    "settings.saved": "Settings saved.",
  },
};

let currentLang = "tr";

export function setLang(lang) {
  currentLang = MESSAGES[lang] ? lang : "tr";
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = "ltr";
  }
  return currentLang;
}

export function getLang() {
  return currentLang;
}

export function t(key, params = {}) {
  const dict = MESSAGES[currentLang] || MESSAGES.tr;
  const template = dict[key] ?? MESSAGES.tr[key] ?? key;
  return String(template).replace(/\{(\w+)\}/g, (_, name) => (name in params ? String(params[name]) : `{${name}}`));
}

export function formatNumber(n) {
  try {
    return new Intl.NumberFormat(currentLang === "en" ? "en-US" : "tr-TR").format(n);
  } catch {
    return String(n);
  }
}

export function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
