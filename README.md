# ATSCheck

ATSCheck is a browser-based resume review tool. It reads PDF, DOCX, and TXT files locally, then sends resume text through a Netlify Function to Google Gemini only after the user starts an AI action.

## Features

- Resume text extraction in the browser (PDF, DOCX, TXT; 10 MB maximum)
- Gemini analysis with category scores, strengths, keyword comparison, and practical recommendations
- Optional job title and job description matching
- Locally generated PDF analysis report
- Gemini API key stored as a Netlify Function environment variable; visitors do not enter a key
- Recent review history stored in the browser

## Deploy to Netlify

1. Push this repository to GitHub.
2. In Netlify, choose **Add new site ? Import an existing project** and connect the GitHub repository.
3. Set the production branch to `main`. The included `netlify.toml` configures `npm run build`, publishes `dist`, and deploys `netlify/functions`.
4. In the Netlify site, open **Site configuration > Environment variables** and add `GEMINI_API_KEY` with your Gemini API key. Scope it to Functions (or all scopes if that option is unavailable). Never put the key in source code or a `VITE_` variable.
5. Trigger **Deploys ? Trigger deploy ? Deploy site** so the function receives the new secret.
6. Open the site and run a resume analysis. The browser calls `/api/gemini`; the Netlify Function adds the secret key when contacting Gemini.

Create a Gemini key in [Google AI Studio](https://aistudio.google.com/app/apikey). Add it only in Netlify's environment variable settings, not in GitHub or this repository.

## Run locally

```sh
npm install
npm run dev
```

The Vite development server serves the frontend only. To run the Netlify Function locally, install Netlify CLI and use `netlify dev` from the repository root; set `GEMINI_API_KEY` in your local environment before starting it.

## Privacy and API limitations

Resume files are parsed in the browser. When the user requests analysis, rewriting, score estimates, or interview feedback, extracted resume text and any supplied job description are sent to the Netlify Function and then Google Gemini. ATSCheck does not store resume text on its server. Recent review history, including resume text, is stored in the browser so past results can be reopened; use Delete history to remove it. The PDF report is generated locally.

Google AI Studio access, rate limits, model availability, and charges depend on Google's current account and API terms. Scores are estimates based on submitted materials, not an employer's ATS score, hiring decisions, or guarantees. Review AI suggestions and keep application materials truthful.
