/* Final raporunu Markdown, JSON ve düz metin (pano) olarak dışa aktarır. */

export function reportToMarkdown(caseData, report) {
  const suspect = caseData.suspects.find((s) => s.id === report.secim.suspectId);
  const cause = caseData.causes.find((c) => c.id === report.secim.causeId);
  const lines = [
    `# 🔎 ${caseData.title} — Final Raporu`,
    "",
    `- **Sonuç:** ${report.karar}`,
    `- **Puan:** ${report.puan} / 100`,
    `- **Seçilen Sorumlu:** ${suspect ? `${suspect.name} (${suspect.role})` : report.secim.suspectId} — ${report.kisi ? "✓ Doğru" : "✗ Yanlış"}`,
    `- **Seçilen Neden:** ${cause ? cause.label : report.secim.causeId} — ${report.neden ? "✓ Doğru" : "✗ Yanlış"}`,
    `- **Güven Düzeyi:** ${report.secim.confidence} (${report.guvenNotu})`,
    `- **Zorunlu Kanıt:** ${report.kapsam}/${report.gerekliSayisi}`,
    `- **Destek Delili:** ${report.destekSayisi}`,
    `- **İlgisiz Delil:** ${report.tuzakSayisi}`,
    `- **Kurulan Çıkarım:** ${report.cikarim}`,
    `- **Sunulan Kanıtlar:** ${report.secim.evidenceIds.join(", ") || "yok"}`,
    "",
  ];
  if (report.mesajlar?.length) {
    lines.push("## Geri Bildirim", ...report.mesajlar.map((m) => `- ${m}`), "");
  }
  lines.push("## Gerçekte Ne Oldu?", report.aciklama || "", "");
  if (report.zaman?.length) {
    lines.push("## Olay Zaman Çizelgesi", ...report.zaman.map((z) => `- **${z.t}** — ${z.text} (${(z.evidence || []).join(", ")})`), "");
  }
  return lines.join("\n");
}

export function reportToJson(caseData, report) {
  return JSON.stringify({
    caseId: caseData.id,
    caseTitle: caseData.title,
    exportedAt: new Date().toISOString(),
    score: report.puan,
    verdict: report.karar,
    breakdown: report.breakdown || null,
    selection: report.secim,
    feedback: report.mesajlar,
    confidenceNote: report.guvenNotu,
  }, null, 2);
}

export function reportToClipboardText(caseData, report) {
  const suspect = caseData.suspects.find((s) => s.id === report.secim.suspectId);
  return [
    `${caseData.title}`,
    `Sonuç: ${report.karar} (${report.puan}/100)`,
    `Sorumlu: ${suspect ? suspect.name : report.secim.suspectId} | Kanıtlar: ${report.secim.evidenceIds.join(", ") || "yok"}`,
    report.guvenNotu,
  ].join("\n");
}
