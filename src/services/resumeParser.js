import * as pdfjs from 'pdfjs-dist';
import mammoth from 'mammoth/mammoth.browser';
export async function extractText(file) {
  if (!file || file.size > 10 * 1024 * 1024) throw new Error('Choose a file smaller than 10 MB.');
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['pdf', 'docx', 'txt'].includes(ext)) throw new Error('Please choose a PDF, DOCX, or TXT file.');
  let text = '';
  if (ext === 'txt') text = await file.text();
  else if (ext === 'docx') text = (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value;
  else {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
    const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const pages = await Promise.all(Array.from({ length: pdf.numPages }, async (_, i) => (await (await pdf.getPage(i + 1)).getTextContent()).items.map(item => item.str).join(' ')));
    text = pages.join('\n');
  }
  text = text.replace(/[\t ]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (text.length < 40) throw new Error('We could not find enough readable text. This may be a scanned image PDF.');
  return text;
}
