/* Uluslararasılaştırma (i18n) katmanı:
   - Varsayılan dil Türkçe (tr), ikinci dil İngilizce (en).
   - Müvekkil–Dedektif ilişkisi tonunda tüm arayüz metinleri. */

export const MESSAGES = {
  tr: {
    "app.title": "Dedektif Masası",
    "app.subtitle": "Dış Soruşturma Dosyası",
    "nav.skip": "İçeriğe geç",
    "nav.how": "Görev Brifingi",
    "nav.settings": "Ayarlar",
    "nav.stats": "Kariyer Defteri",
    "nav.editor": "Vaka Editörü",
    "nav.shortcuts": "Kısayollar (?)",
    "tab.case": "Dosya",
    "tab.archive": "Belgeler",
    "tab.interrogate": "Görüşme",
    "tab.board": "Pano",
    "tab.timeline": "Kronoloji",
    "status.aiOff": "AI Kapalı (Çevrimdışı Hazır)",
    "status.aiOn": "AI Açık (Üslûp)",
    "status.progress": "Dosya: {disc}/{total} Belge · {ded}/{dedTotal} Bulgu",
    "diff.caylak": "Serbest İnceleme",
    "diff.dedektif": "Standart Soruşturma",
    "diff.basmufettis": "Sıkı Denetim",
    "badge.first.title": "İlk Müvekkil",
    "badge.first.desc": "Bir müvekkilin krizinde gerçek sorumlu ve nedeni kanıtladın.",
    "badge.perfect.title": "Taş Gibi Dosya",
    "badge.perfect.desc": "%95 veya üzeri dosya sağlamlığıyla rapor sundun.",
    "badge.contradiction.title": "Yalan Yakalayıcı",
    "badge.contradiction.desc": "Bir çalışanın ifadesiyle sistem kaydı arasındaki çelişkiyi yakaladın.",
    "badge.nohint.title": "Tek Başına",
    "badge.nohint.desc": "Müvekkile hiç danışmadan %85+ sağlamlıkla dosyayı kapattın.",
    "badge.three.title": "Güvenilir Dedektif",
    "badge.three.desc": "En az 3 farklı müvekkilin krizini %70+ sağlamlıkla çözdün.",
    "case.summary": "Müvekkilin Aktardığı Durum",
    "case.goal": "Müvekkilin Senden Beklediği:",
    "case.steps": "Saha Akışı: Belgeleri tara · Ekiple görüş · Panoda bağlantıları kur · Müvekkile raporunu ver.",
    "case.submit": "Müvekkile Rapor Ver ⚖️",
    "case.reset": "Soruşturmayı Sıfırla",
    "case.hint": "Müvekkile Danış ({left} kaldı)",
    "case.select": "Gelen Çağrılar (Vakalar)",
    "board.title": "İlişki Panosu (Bulgularım)",
    "board.link": "Bağlantıyı Kaydet",
    "board.undo": "Geri Al",
    "board.deductions": "Dosyadaki Bağlantılar ({count}/{total})",
    "board.empty": "Henüz bir bağlantı kurmadın. Aynı saatte ya da aynı dosyada kesişen iki belgeyi yan yana koymayı dene.",
    "archive.title": "Teslim Edilen Belgeler ve Kayıtlar",
    "archive.all": "Hepsi",
    "archive.onlyNew": "Yeni Gelen",
    "archive.onlyUnused": "Bağlanmamış",
    "archive.searchPlaceholder": "Belgelerde ara (ör. saat, kullanıcı, dosya adı)",
    "archive.empty": "Bu süzgece uyan belge yok. Süzgeci “Hepsi” yapmayı dene.",
    "archive.lockedMore": "🔒 Görüşmelerde saklanan {count} belge daha var. Ekiple konuşarak bunları ortaya çıkar.",
    "archive.allUnlocked": "✅ Dosyadaki tüm belgelere ulaştın.",
    "timeline.title": "Olay Kronolojisi",
    "interrogate.title": "Görüşme Odası",
    "interrogate.questions": "Sorular ({asked}/{total})",
    "interrogate.thinking": "{name} yanıtını toparlıyor…",
    "report.title": "Müvekkile Nihai İnceleme Raporu",
    "report.resultTitle": "Müvekkil Kararı ve Dosya Özeti",
    "report.retry": "Raporu Revize Et",
    "report.exportMd": "Resmî Rapor (.md)",
    "report.exportJson": "JSON indir",
    "report.copy": "Özeti Kopyala",
    "report.print": "Yazdır / PDF",
    "settings.title": "Ayarlar",
    "settings.save": "Kaydet",
    "settings.saved": "Ayarlar kaydedildi.",
  },
  en: {
    "app.title": "Detective Desk",
    "app.subtitle": "External Investigation Dossier",
    "nav.skip": "Skip to content",
    "nav.how": "Client Briefing",
    "nav.settings": "Settings",
    "nav.stats": "Career Log",
    "nav.editor": "Case Editor",
    "nav.shortcuts": "Shortcuts (?)",
    "tab.case": "Dossier",
    "tab.archive": "Files",
    "tab.interrogate": "Interviews",
    "tab.board": "Board",
    "tab.timeline": "Chronology",
    "status.aiOff": "AI Off (Offline Ready)",
    "status.aiOn": "AI On (Tone)",
    "status.progress": "Dossier: {disc}/{total} Files · {ded}/{dedTotal} Links",
    "diff.caylak": "Open Inquiry",
    "diff.dedektif": "Standard Inquiry",
    "diff.basmufettis": "Strict Audit",
    "badge.first.title": "First Client",
    "badge.first.desc": "Proved the culprit and root cause for a client in crisis.",
    "badge.perfect.title": "Ironclad Case",
    "badge.perfect.desc": "Delivered a dossier with 95%+ strength.",
    "badge.contradiction.title": "Lie Detector",
    "badge.contradiction.desc": "Caught a contradiction between testimony and system logs.",
    "badge.nohint.title": "Solo Investigator",
    "badge.nohint.desc": "Closed a case at 85%+ strength without consulting the client.",
    "badge.three.title": "Trusted Detective",
    "badge.three.desc": "Resolved at least 3 different client crises at 70%+ strength.",
    "case.summary": "Client's Account",
    "case.goal": "What the Client Needs:",
    "case.steps": "Field Flow: Inspect files · Interview staff · Connect clues on Board · Deliver report to Client.",
    "case.submit": "Deliver Report to Client ⚖️",
    "case.reset": "Reset Investigation",
    "case.hint": "Consult Client ({left} left)",
    "case.select": "Incoming Client Calls",
    "board.title": "Corkboard (My Findings)",
    "board.link": "Record Connection",
    "board.undo": "Undo",
    "board.deductions": "Recorded Connections ({count}/{total})",
    "board.empty": "No connections yet. Try pairing two files that share a timestamp or actor.",
    "archive.title": "Handed-Over Files & Logs",
    "archive.all": "All",
    "archive.onlyNew": "New",
    "archive.onlyUnused": "Unlinked",
    "archive.searchPlaceholder": "Search files (e.g. timestamp, user, filename)",
    "archive.empty": "No files match this filter. Try switching to “All”.",
    "archive.lockedMore": "🔒 {count} more files held by staff. Interview them to uncover these records.",
    "archive.allUnlocked": "✅ All case files uncovered.",
    "timeline.title": "Event Chronology",
    "interrogate.title": "Interview Room",
    "interrogate.questions": "Questions ({asked}/{total})",
    "interrogate.thinking": "{name} is gathering their thoughts…",
    "report.title": "Final Investigation Report to Client",
    "report.resultTitle": "Client Reaction & Case Summary",
    "report.retry": "Revise Report",
    "report.exportMd": "Official Report (.md)",
    "report.exportJson": "Download JSON",
    "report.copy": "Copy Summary",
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
