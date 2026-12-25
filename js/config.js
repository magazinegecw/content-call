/* ==========================================================================
   GEC WAYANAD MAGAZINE — CONTENT CALL 2026–27
   CENTRALIZED SITE CONFIGURATION
   --------------------------------------------------------------------------
   Edit ONLY this file to configure:
     1. SUBMISSION_API_URL    → Google Apps Script Web App URL (empty = Demo Mode)
     2. CONTACTS              → Contact Magazine Team modal entries
     3. SUBMISSION_CATEGORIES → Minimal literary index (Malayalam + English)
     4. FORM_FIELDS           → Custom submission form fields & required flags
     5. LOGO_SRC              → Official college emblem path
     6. COLLEGE_WEBSITE       → Optional official college website URL
     7. SOCIAL_LINKS          → Optional footer social links (hidden while empty)
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. GOOGLE APPS SCRIPT WEB APP ENDPOINT
   Architecture:
     CUSTOM WEBSITE FORM → GOOGLE APPS SCRIPT WEB APP → GOOGLE SHEET / FORM

   Leave empty ("") to run in safe DEMO MODE (clear preview notice shown).
   When ready, paste your deployed public Apps Script Web App URL below:
     e.g. "https://script.google.com/macros/s/AKfycb.../exec"

   SECURITY: Never place API keys, passwords, service-account credentials,
   or private tokens in this file.
   -------------------------------------------------------------------------- */
const SUBMISSION_API_URL = "";

/* --------------------------------------------------------------------------
   2. CONTACT DETAILS (Contact Magazine Team Modal)
   Replace [NAME], [CONTACT], and href ("mailto:...", "tel:...", "https://...")
   with official details when ready.
   -------------------------------------------------------------------------- */
const CONTACTS = [
  {
    role: "MAGAZINE EDITOR",
    name: "[NAME]",
    detail: "[CONTACT]",
    label: "CONTACT",
    href: ""
  },
  {
    role: "CONTENT COORDINATOR",
    name: "[NAME]",
    detail: "[CONTACT]",
    label: "CONTACT",
    href: ""
  },
  {
    role: "GENERAL CONTACT",
    name: "[CONTACT]",
    detail: "[TO BE ADDED]",
    label: "CONTACT",
    href: ""
  }
];

/* --------------------------------------------------------------------------
   3. INSTITUTIONAL LINKS & ASSETS
   -------------------------------------------------------------------------- */
const COLLEGE_WEBSITE = ""; // e.g., "https://gecwyd.ac.in"
const LOGO_SRC = "./assets/gecw-emblem.svg"; // Replace with official emblem PNG/SVG

const SOCIAL_LINKS = [
  // Leave empty until official links are provided.
  // Example: { label: "Instagram", href: "https://instagram.com/..." }
];

/* --------------------------------------------------------------------------
   4. LITERARY CONTENTS INDEX (Malayalam + English)
   Displayed as a compact editorial index & used to populate the form dropdown.
   -------------------------------------------------------------------------- */
const SUBMISSION_CATEGORIES = [
  {
    number: "01",
    ml: "കവിത",
    title: "POETRY",
    value: "Poetry"
  },
  {
    number: "02",
    ml: "കഥ",
    title: "STORIES",
    value: "Stories"
  },
  {
    number: "03",
    ml: "ലേഖനം",
    title: "ESSAYS",
    value: "Essays"
  },
  {
    number: "04",
    ml: "ചിത്രം",
    title: "PHOTOGRAPHY",
    value: "Photography"
  },
  {
    number: "05",
    ml: "കല",
    title: "ART",
    value: "Art"
  },
  {
    number: "06",
    ml: "ഓർമ്മ",
    title: "MEMORY",
    value: "Memory"
  }
];

/* --------------------------------------------------------------------------
   5. CUSTOM SUBMISSION FORM FIELDS
   Easily add, remove, reorder, or change `required` flags here.
   NOTE: Only `fullName`, `category`, and `workTitle` are marked required
   by default until final mandatory fields are confirmed.
   -------------------------------------------------------------------------- */
const FORM_FIELDS = [
  // Step 1: 01 — YOU
  {
    step: 1,
    name: "fullName",
    label: "Full Name",
    type: "text",
    placeholder: "Your name",
    required: true,
    autocomplete: "name",
    width: "full"
  },
  {
    step: 1,
    name: "department",
    label: "Department / Branch",
    type: "text",
    placeholder: "e.g., CSE, ECE, ME, CE, EEE",
    required: false,
    width: "half"
  },
  {
    step: 1,
    name: "semester",
    label: "Semester / Year",
    type: "text",
    placeholder: "e.g., S4 / 2nd Year",
    required: false,
    width: "half"
  },
  {
    step: 1,
    name: "email",
    label: "Email",
    type: "email",
    placeholder: "name@example.com",
    required: false,
    autocomplete: "email",
    width: "half"
  },
  {
    step: 1,
    name: "phone",
    label: "Phone Number",
    type: "tel",
    placeholder: "Optional contact number",
    required: false,
    autocomplete: "tel",
    width: "half"
  },

  // Step 2: 02 — YOUR WORK
  {
    step: 2,
    name: "category",
    label: "Category",
    type: "select",
    placeholder: "Choose a form",
    required: true,
    optionsFrom: "SUBMISSION_CATEGORIES",
    width: "half"
  },
  {
    step: 2,
    name: "workTitle",
    label: "Title of Work",
    type: "text",
    placeholder: "Give your piece a title",
    required: true,
    width: "half"
  },
  {
    step: 2,
    name: "submissionContent",
    label: "Your Writing or Link",
    type: "textarea",
    rows: 4,
    placeholder: "Paste your piece here, or share a Google Drive / portfolio link for files, art & photography.",
    required: false,
    width: "full"
  },
  {
    step: 2,
    name: "note",
    label: "Short Note (Optional)",
    type: "text",
    placeholder: "Language, context, or a line about the work",
    required: false,
    width: "full"
  }
];

/* --------------------------------------------------------------------------
   6. EXPORTED CONFIG OBJECT (attached to window for zero-bundler static use)
   -------------------------------------------------------------------------- */
window.SITE_CONFIG = {
  SUBMISSION_API_URL,
  CONTACTS,
  COLLEGE_WEBSITE,
  LOGO_SRC,
  SOCIAL_LINKS,
  SUBMISSION_CATEGORIES,
  FORM_FIELDS,
  BRAND: {
    collegeShort: "GEC WAYANAD",
    collegeFull: "GOVT ENGINEERING COLLEGE WAYANAD",
    unionLabel: "COLLEGE UNION 26–27",
    footerTagline: "College Union 26–27 • Magazine",
    address: "Thalappuzha PO, Mananthavady, Wayanad, Kerala — 670644",
    edition: "2026–27",
    editionShort: "26–27",
    callLabel: "CONTENT CALL 26–27"
  }
};
