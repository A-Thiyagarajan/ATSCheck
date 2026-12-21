# ATSCheck

ATSCheck is a browser-based resume review tool. It reads PDF, DOCX, and TXT files locally, then sends resume text to Google Gemini only after the user starts an analysis. It can review a resume on its own or compare it with an optional job description.

## Features

- Resume text extraction in the browser (PDF, DOCX, TXT; 10 MB maximum)
- Gemini analysis with a category score, strengths, keyword comparison, and practical recommendations
- Optional job title and job description matching
- Locally generated PDF analysis report
- Gemini API key entered by the user and kept in the current browser tab
- Hash based navigation and GitHub Pages deployment workflow

## Stack

React, Vite, Tailwind-free custom CSS, PDF.js, Mammoth, jsPDF, Lucide, and the Gemini `generateContent` API.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL shown by Vite, paste your Gemini API key into the Analyse page, and start an analysis.

To make a report build:

```sh
npm run build
npm run preview
```

## GitHub Pages deployment

1. Push this project to a GitHub repository using the `main` branch.
2. In repository **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source.
3. Push to `main` or manually run **Deploy ATSCheck to GitHub Pages** from the Actions tab.
4. Open the URL shown in the workflow deployment environment.

Vite uses relative asset paths and the app uses hash-based routes, so refreshing a nested view does not require server rewrite rules. No GitHub secret is required. The deployed site asks each visitor to enter their own Gemini API key, which stays in that browser tab.

## Privacy and API limitations

Resume files are parsed in the browser and are not uploaded to ATSCheck storage. When the user requests analysis, extracted resume text and any supplied job description are sent directly from the browser to Google Gemini. Recent review history, including resume text, is stored in this browser so past results can be reopened; use Delete history to remove it. The PDF report is generated locally.

The Gemini API key is sent from the browser to Google Gemini when a user requests an AI operation. It is not embedded in the site build or stored by ATSCheck. Google AI Studio access, rate limits, model availability, and charges depend on Google's current account and API terms.

Scores are estimates based on the submitted materials, not scores from a specific employer's ATS, hiring decisions, or guarantees. Missing keywords do not prove the candidate lacks the underlying skill. Review all AI suggestions and keep application materials truthful.

## Screenshots

Add product screenshots here after running the app.
