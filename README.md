# GEC Wayanad Magazine — Content Call 2026–27

Minimal, contemporary Kerala literary magazine landing page and custom submission experience for **Government Engineering College Wayanad** (GitHub Pages ready).

## Quick Configuration (`js/config.js`)

All editable settings live in one centralized file:

| Setting | Purpose |
| --- | --- |
| `SUBMISSION_API_URL` | Deployed Google Apps Script Web App URL (`POST` endpoint). Leave `""` to run in **Demo Mode**. |
| `CONTACTS` | Entries shown in the **Contact Magazine Team** modal. |
| `SUBMISSION_CATEGORIES` | Minimal bilingual (`ml` + `en`) literary index rows and form dropdown options. |
| `FORM_FIELDS` | Custom 3-step form fields, labels, types, placeholders, and `required` flags. |
| `LOGO_SRC` | Path to the college emblem (`./assets/gecw-emblem.svg` placeholder). |
| `COLLEGE_WEBSITE` | Optional college website URL shown in the footer when set. |
| `SOCIAL_LINKS` | Optional footer social links (hidden while empty). |

## Backend Flow

```text
CUSTOM WEBSITE FORM  →  GOOGLE APPS SCRIPT WEB APP  →  GOOGLE SHEET / FORM
```

- Students remain on this website and never see Google Forms.
- Never place API keys, passwords, service-account credentials, or private tokens in frontend code.
- While `SUBMISSION_API_URL` is `""`, the form operates in safe **Demo Mode** with a visible preview banner and simulated success confirmation.

## Project Structure

```text
├── index.html                 # Short bilingual literary landing page + modals
├── css/
│   ├── tokens.css             # Palette, typography (incl. Malayalam stack), spacing
│   ├── styles.css             # Cover hero, folio visual, index, custom form & footer
│   └── responsive.css         # Responsive layouts (1440px → 375px)
├── js/
│   ├── config.js              # Centralized editable configuration
│   └── app.js                 # Form engine, Apps Script POST, modals & motion
└── assets/
    └── gecw-emblem.svg        # Placeholder emblem (replace with official logo)
```
