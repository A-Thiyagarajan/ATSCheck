export const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const schema = { type: 'OBJECT', properties: {
  score: { type: 'INTEGER' }, scoreLabel: { type: 'STRING' }, explanation: { type: 'STRING' },
  categories: { type: 'ARRAY', items: { type: 'OBJECT', properties: { name: { type: 'STRING' }, score: { type: 'INTEGER' }, max: { type: 'INTEGER' }, note: { type: 'STRING' } }, required: ['name','score','max','note'] } },
  strengths: { type: 'ARRAY', items: { type: 'STRING' } }, improvements: { type: 'ARRAY', items: { type: 'STRING' } }, technicalSkills: { type: 'ARRAY', items: { type: 'STRING' } }, softSkills: { type: 'ARRAY', items: { type: 'STRING' } }, matchedKeywords: { type: 'ARRAY', items: { type: 'STRING' } }, missingKeywords: { type: 'ARRAY', items: { type: 'STRING' } },
  sections: { type: 'ARRAY', items: { type: 'OBJECT', properties: { name: { type: 'STRING' }, status: { type: 'STRING' }, feedback: { type: 'STRING' } }, required: ['name','status','feedback'] } },
  summaryRewrite: { type: 'STRING' }, experienceRewrites: { type: 'ARRAY', items: { type: 'OBJECT', properties: { original: { type: 'STRING' }, suggested: { type: 'STRING' }, reason: { type: 'STRING' } }, required: ['original','suggested','reason'] } },
  priorities: { type: 'ARRAY', items: { type: 'OBJECT', properties: { level: { type: 'STRING' }, text: { type: 'STRING' } }, required: ['level','text'] } }, jobMatch: { type: 'INTEGER' }, jobExplanation: { type: 'STRING' }
}, required: ['score','scoreLabel','explanation','categories','strengths','improvements','technicalSkills','softSkills','matchedKeywords','missingKeywords','sections','summaryRewrite','experienceRewrites','priorities','jobMatch','jobExplanation'] };
const strings = value => Array.isArray(value) ? value.filter(x => typeof x === 'string') : [];
function normalizeAnalysis(value) {
  if (!value || typeof value !== 'object' || !Number.isFinite(Number(value.score))) throw new Error('Something went wrong. Please try again.');
  const text = x => typeof x === 'string' ? x : '';
  const objects = x => Array.isArray(x) ? x.filter(item => item && typeof item === 'object') : [];
  return {
    ...value, score: Math.max(0, Math.min(100, Math.round(Number(value.score)))), scoreLabel: text(value.scoreLabel), explanation: text(value.explanation),
    categories: objects(value.categories).map(x => ({ name: text(x.name), score: Number.isFinite(Number(x.score)) ? Number(x.score) : 0, max: Number.isFinite(Number(x.max)) ? Number(x.max) : 0, note: text(x.note) })),
    strengths: strings(value.strengths), improvements: strings(value.improvements), technicalSkills: strings(value.technicalSkills), softSkills: strings(value.softSkills), matchedKeywords: strings(value.matchedKeywords), missingKeywords: strings(value.missingKeywords),
    sections: objects(value.sections).map(x => ({ name: text(x.name), status: text(x.status), feedback: text(x.feedback) })),
    summaryRewrite: text(value.summaryRewrite), experienceRewrites: objects(value.experienceRewrites).map(x => ({ original: text(x.original), suggested: text(x.suggested), reason: text(x.reason) })),
    priorities: objects(value.priorities).map(x => ({ level: text(x.level), text: text(x.text) })), jobMatch: Number.isFinite(Number(value.jobMatch)) ? Math.max(0, Math.min(100, Number(value.jobMatch))) : null, jobExplanation: text(value.jobExplanation)
  };
}
export async function analyzeResume({ apiKey, model = DEFAULT_MODEL, resume, jobDescription, jobTitle }) {
  resume = String(resume || '').slice(0, 18000);
  jobDescription = String(jobDescription || '').slice(0, 8000);
  const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(), 90000);
  const rubric = jobDescription ? 'Score with job keyword matching 30, required skills 25, experience relevance 20, education 10, formatting 10, language 5.' : 'Score with formatting/readability 20, section completeness 20, skills/relevance 20, experience/achievements 20, language/clarity 20.';
  const prompt = `You are a careful resume reviewer. Analyze the resume and return only schema-conforming JSON. ${rubric}\nBe evidence-based: do not invent qualifications, skills, metrics, or achievements. Proposed rewrites must preserve facts and add no numerical results. A missing keyword does not prove the person lacks that skill. Keep feedback practical; score is an estimate out of 100. Categories should sum to a maximum of 100.\n${jobTitle ? `Target role: ${jobTitle}` : ''}\n${jobDescription ? `JOB DESCRIPTION:\n${jobDescription.slice(0, 14000)}` : 'No job description supplied; resume-only analysis.'}\nRESUME:\n${resume.slice(0, 28000)}`;
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.2, maxOutputTokens: 4000 } }) });
    if (!response.ok) { const s = response.status; if ([400,401,403].includes(s)) throw new Error('Something went wrong. Please try again.'); if (s === 429) throw new Error('Something went wrong. Please try again.'); throw new Error('Something went wrong. Please try again.'); }
    const data = await response.json(); const raw = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('');
    if (!raw) throw new Error('Gemini returned an empty response. Please retry.');
    try { return normalizeAnalysis(JSON.parse(raw)); } catch { throw new Error('Something went wrong. Please try again.'); }
  } catch (e) { if (e.name === 'AbortError') throw new Error('Analysis is taking longer than expected. Please try again.'); if (e instanceof TypeError) throw new Error('Could not connect to Gemini. Check your internet connection and try again.'); throw e; }
  finally { clearTimeout(timeout); }
}
export async function testGeminiKey(apiKey, model = DEFAULT_MODEL) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body: JSON.stringify({ contents: [{ parts: [{ text: 'Reply with OK.' }] }] }) });
  if (!r.ok) throw new Error(r.status === 429 ? 'Quota or rate limit reached.' : 'Connection failed. Check the API key and model.'); return true;
}

async function requestText(apiKey, model, prompt, { json = false, schema: responseSchema } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  try {
    const generationConfig = json ? { responseMimeType: 'application/json', responseSchema } : {};
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', signal: controller.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig })
    });
    if (!response.ok) throw new Error('Something went wrong. Please try again.');
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
    if (!text) throw new Error('Something went wrong. Please try again.');
    return json ? JSON.parse(text) : text;
  } catch (error) {
    if (error.name === 'AbortError' || error instanceof SyntaxError || error instanceof TypeError) throw new Error('Something went wrong. Please try again.');
    throw error;
  } finally { clearTimeout(timeout); }
}

export function rewriteResumeText({ apiKey, model = DEFAULT_MODEL, resume, sourceText, style, operation }) {
  return requestText(apiKey, model, `Rewrite the supplied resume excerpt using style: ${style}. Task: ${operation}. Preserve only facts stated in the full resume. Do not add skills, employers, qualifications, dates, metrics, results, or achievements. If the source does not support a claim, omit it. Return only the revised text.\nFULL RESUME CONTEXT:\n${resume.slice(0, 18000)}\nSOURCE EXCERPT:\n${sourceText}`);
}

export function generateInterviewPrep({ apiKey, model = DEFAULT_MODEL, resume, jobDescription }) {
  const responseSchema = { type: 'OBJECT', properties: { questions: { type: 'ARRAY', items: { type: 'OBJECT', properties: { category: { type: 'STRING' }, difficulty: { type: 'STRING' }, question: { type: 'STRING' }, relevance: { type: 'STRING' }, framework: { type: 'STRING' } }, required: ['category','difficulty','question','relevance','framework'] } } }, required: ['questions'] };
  return requestText(apiKey, model, `Create 8 interview questions grounded in this resume${jobDescription ? ' and job description' : ''}. Include technical, project, internship, HR, and skill-based questions where supported by the materials. Include beginner, intermediate, and advanced difficulty labels. Do not invent personal experience. Give a brief answer framework that prompts the candidate to use their true details, and explain why each question is relevant. Return only the requested JSON.\nRESUME:\n${resume.slice(0, 18000)}\n${jobDescription ? `JOB DESCRIPTION:\n${jobDescription.slice(0, 9000)}` : ''}`, { json: true, schema: responseSchema }).then(value => ({ questions: Array.isArray(value?.questions) ? value.questions.filter(q => q && ['category','difficulty','question','relevance','framework'].every(key => typeof q[key] === 'string')) : [] }));
}

export function reviewPracticeAnswer({ apiKey, model = DEFAULT_MODEL, resume, question, answer }) {
  return requestText(apiKey, model, `Give concise interview practice feedback for this answer. Refer only to what the candidate wrote. Do not add personal experiences or make up facts. Mention one strength and one specific next improvement.\nRESUME CONTEXT:\n${resume.slice(0, 9000)}\nQUESTION:\n${question}\nCANDIDATE ANSWER:\n${answer}`);
}

export function estimateProjectedScore({ apiKey, model = DEFAULT_MODEL, resume, currentScore, selectedChanges, jobDescription }) {
  const responseSchema = { type: 'OBJECT', properties: { projectedScore: { type: 'INTEGER' }, explanation: { type: 'STRING' }, assumptions: { type: 'ARRAY', items: { type: 'STRING' } } }, required: ['projectedScore','explanation','assumptions'] };
  return requestText(apiKey, model, `Estimate a hypothetical ATS score after the candidate completes the selected resume changes. This is not a recalculation because edited resume text has not been supplied. Use only the existing evidence, current score and selected changes. Keep the estimate conservative, never promise acceptance, and explain uncertainty. Do not assume a missing skill is possessed. Return projectedScore from 0 to 100, a short explanation, and assumptions.\nCURRENT SCORE: ${currentScore}/100\nSELECTED CHANGES:\n${selectedChanges.map(x => `- ${x}`).join('\n')}\n${jobDescription ? `JOB DESCRIPTION:\n${jobDescription.slice(0, 9000)}` : ''}\nRESUME:\n${resume.slice(0, 18000)}`, { json: true, schema: responseSchema }).then(value => {
    if (!value || !Number.isFinite(Number(value.projectedScore))) throw new Error('Something went wrong. Please try again.');
    return { projectedScore: Math.max(0, Math.min(100, Math.round(Number(value.projectedScore)))), explanation: typeof value.explanation === 'string' ? value.explanation : '', assumptions: strings(value.assumptions) };
  });
}
