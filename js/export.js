/* Final raporunu Müvekkile Sunulan Resmî İnceleme Raporu olarak dışa aktarır. */

export function reportToMarkdown(caseData, report) {
  const suspect = caseData.suspects.find((s) => s.id === report.secim.suspectId);
  const cause = caseData.causes.find((c) => c.id === report.secim.causeId);
  const clientName = caseData.client?.name || "Müvekkil";
  const lines = [
    `# 🔎 ${caseData.title} — Müvekkile Nihai İnceleme Raporu`,
    "",
    `**Müvekkil:** ${clientName} (${caseData.client?.role || caseData.brief?.company || ""})`,
    `- **Karar:** ${report.karar}`,
    `- **Dosya Sağlamlığı:** %${report.puan}`,
    `- **Sorumlu Görülen Kişi:** ${suspect ? `${suspect.name} (${suspect.role})` : report.secim.suspectId} — ${report.kisi ? "✓ Doğrulandı" : "✗ Kayıtlarla örtüşmüyor"}`,
    `- **Kök Neden:** ${cause ? cause.label : report.secim.causeId} — ${report.neden ? "✓ Doğrulandı" : "✗ Kayıtlarla örtüşmüyor"}`,
    `- **Müvekkile Verilen Güvence:** ${report.secim.confidence} (${report.guvenNotu})`,
    `- **Ana Kanıtlar:** ${report.kapsam}/${report.gerekliSayisi} · **Destek:** ${report.destekSayisi} · **İlgisiz İz:** ${report.tuzakSayisi} · **Bağlantı:** ${report.cikarim}`,
    `- **Sunulan Belgeler:** ${report.secim.evidenceIds.join(", ") || "yok"}`,
    "",
  ];
  if (report.crisisExplanation) {
    lines.push("## Kriz Açıklaması (Yanlış Zaman Damgası)", `- ${report.crisisExplanation}`, "");
  }
  if (report.fiqhVerdict) {
    lines.push("## Fıkhî Hüküm Ölçütleri (Berâet-i Zimmet & Beyyine)", `- ${report.fiqhVerdict.summary}`, "");
  }
  if (report.clientReaction) {
    lines.push("## Müvekkilin Tepkisi", `> ${report.clientReaction}`, "");
  }
  if (report.mesajlar?.length) {
    lines.push("## Dosya Notları ve Eksikler", ...report.mesajlar.map((m) => `- ${m}`), "");
  }
  lines.push("## Perde Arkası: Gerçekte Ne Oldu?", report.aciklama || "", "");
  if (report.zaman?.length) {
    lines.push("## Olay Kronolojisi", ...report.zaman.map((z) => `- **${z.t}** — ${z.text} (${(z.evidence || []).join(", ")})`), "");
  }
  return lines.join("\n");
}

export function reportToJson(caseData, report) {
  return JSON.stringify({
    caseId: caseData.id,
    caseTitle: caseData.title,
    clientName: caseData.client?.name || null,
    exportedAt: new Date().toISOString(),
    dossierStrength: report.puan,
    verdict: report.karar,
    fiqhVerdict: report.fiqhVerdict || null,
    clientReaction: report.clientReaction || null,
    breakdown: report.breakdown || null,
    selection: report.secim,
    feedback: report.mesajlar,
    confidenceNote: report.guvenNotu,
  }, null, 2);
}

export function reportToClipboardText(caseData, report) {
  const suspect = caseData.suspects.find((s) => s.id === report.secim.suspectId);
  const clientName = caseData.client?.name || "Müvekkil";
  return [
    `${caseData.title} (Müvekkil: ${clientName})`,
    `Sonuç: ${report.karar} (Dosya Sağlamlığı: %${report.puan})`,
    `Sorumlu: ${suspect ? suspect.name : report.secim.suspectId} | Belgeler: ${report.secim.evidenceIds.join(", ") || "yok"}`,
    report.clientReaction || report.guvenNotu,
  ].join("\n");
}
