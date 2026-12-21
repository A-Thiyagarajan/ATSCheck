import { jsPDF } from 'jspdf';
export function downloadReport(result, fileName, jobTitle, data = {}) {
  const doc = new jsPDF(); const margin = 17; const width = 176; let y = 18;
  const add = (label, value, size = 10) => { doc.setFont('helvetica', 'bold'); doc.setFontSize(size); doc.text(doc.splitTextToSize(label, width), margin, y); y += 7; doc.setFont('helvetica', 'normal'); const content = doc.splitTextToSize(String(value || '—'), width); doc.text(content, margin, y); y += content.length * 5 + 6; if (y > 272) { doc.addPage(); y = 18; } };
  doc.setTextColor(45,49,88); doc.setFontSize(22); doc.setFont('helvetica','bold'); doc.text('ATSCheck', margin, y); y += 12; doc.setTextColor(35,40,60); doc.setFontSize(16); doc.text('Resume analysis report', margin, y); y += 10;
  add('Resume overview', `${fileName}\nAnalysed: ${new Date(data.analysisDate || Date.now()).toLocaleString()}${jobTitle ? `\nTarget role: ${jobTitle}` : ''}`); add('Estimated ATS score', `${result.score}/100 · ${result.scoreLabel}`, 12); add('Score explanation', result.explanation);
  add('Category scores', (result.categories || []).map(c => `${c.name}: ${c.score}/${c.max} — ${c.note}`).join('\n'));
  if (data.hasJob && result.jobMatch != null) add('Job compatibility score', `${result.jobMatch}% — ${result.jobExplanation}`);
  if (data.checks?.length) add('Resume health check', data.checks.map(c => `${c.status} — ${c.name}: ${c.detail}`).join('\n'));
  add('Skills', `Technical: ${(result.technicalSkills || []).join(', ')}\nSoft: ${(result.softSkills || []).join(', ')}`);
  if (data.skillCounts?.length) add('Technical skill distribution', data.skillCounts.map(x => `${x.name}: ${x.count}`).join('\n'));
  if (result.matchedKeywords?.length || result.missingKeywords?.length) add('Keyword analysis', `Match estimate: ${data.keywordPercent ?? 'not available'}%\nMatched: ${(result.matchedKeywords || []).join(', ')}\nConsider only if accurate: ${(result.missingKeywords || []).join(', ')}`);
  if (data.requirements?.length) add('Job requirement comparison', data.requirements.map(x => `${x.kind} · ${x.status}\n${x.text}\nResume evidence: ${x.evidence}`).join('\n\n'));
  add('Strengths', (result.strengths || []).map(x => `• ${x}`).join('\n')); add('Recommendations', (result.improvements || []).map(x => `• ${x}`).join('\n'));
  add('Areas to improve', (result.improvements || []).map(x => `• ${x}`).join('\n'));
  add('Section feedback', (result.sections || []).map(x => `${x.name} (${x.status}): ${x.feedback}`).join('\n'));
  if (result.summaryRewrite) add('Rewritten summary suggestion', result.summaryRewrite);
  if (result.experienceRewrites?.length) add('Experience improvement suggestions', result.experienceRewrites.map(x => `Original: ${x.original}\nSuggestion: ${x.suggested}\nWhy: ${x.reason}`).join('\n\n'));
  add('Readiness summary', `${result.scoreLabel || 'Estimated review'}: ${result.explanation || 'Review the category scores and recommendations above.'}\nHighest priority actions: ${(result.priorities || []).slice(0,3).map(x => x.text).join('\n')}`);
  doc.setFontSize(8); doc.setTextColor(110); doc.text('AI-generated estimate. This is not a score from any employer ATS. Resume text was processed by Google Gemini at your request.', margin, 286); doc.save(`ATSCheck-${fileName.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-')}-report.pdf`);
}

export function buildResumeDraftPdf(text, { template = 'Professional', pageLayout = 'one' } = {}) {
  return buildPlainResumePdf(text, { template, pageLayout });
}

function buildPlainResumePdf(text) {
  const doc = new jsPDF({ format: 'a4', unit: 'mm' });
  const margin = 18;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const fontSize = 10.5;
  const lineHeight = 5;
  const usableWidth = pageWidth - margin * 2;
  let y = margin;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(fontSize);
  doc.setTextColor(25, 25, 25);
  const source = String(text ?? '').replace(/\r\n?/g, '\n');
  for (const line of source.split('\n')) {
    if (!line.trim()) {
      y += lineHeight * 0.8;
      continue;
    }
    const wrapped = doc.splitTextToSize(line, usableWidth);
    for (const piece of wrapped) {
      if (y + lineHeight > pageHeight - margin) {
        doc.addPage();
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(fontSize);
        doc.setTextColor(25, 25, 25);
        y = margin;
      }
      doc.text(piece, margin, y);
      y += lineHeight;
    }
  }
  return { doc, fileName: 'ATSCheck-resume-draft.pdf' };
}

export function downloadResumeDraft(text, options = {}) {
  const { doc, fileName } = buildResumeDraftPdf(text, options);
  doc.save(fileName);
}
