/* ==========================================================================
   GECW MAGAZINE — CONTENT CALL 2026–27
   CENTRALIZED CONFIGURATION
   --------------------------------------------------------------------------
   Edit ONLY this file to configure:
     1. SUBMISSION_API_URL  → Google Apps Script Web App URL (empty = Demo Mode)
     2. UPLOAD_CONFIG       → Configurable technical limits for file/image uploads
     3. CONTACTS            → Contact Magazine Team modal entries (WhatsApp links)
     4. LOGO_SRC            → Official college emblem path
     5. COLLEGE_WEBSITE     → Optional official college website URL
     6. SOCIAL_LINKS        → Optional footer social links (hidden while empty)
     7. FORM_SCHEMA         → Form dropdowns & category rules
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. GOOGLE APPS SCRIPT WEB APP ENDPOINT
   Architecture:
     WEBSITE FORM + 3-DIGIT EMAIL OTP
       → GOOGLE APPS SCRIPT WEB APP (MailApp + DriveApp + FormApp)
       → GOOGLE DRIVE + GOOGLE FORM (Responses + Linked Google Sheet)

   Leave empty ("") to keep the site in clearly labelled DEMO MODE.
   When your Apps Script Web App is deployed, paste its /exec URL below:
     e.g. "https://script.google.com/macros/s/AKfycb.../exec"

   SECURITY: Never place API keys, passwords, service-account credentials,
   or private tokens in frontend JavaScript.
   -------------------------------------------------------------------------- */
const SUBMISSION_API_URL = "https://script.google.com/macros/s/AKfycbysc8tO8CnIIrtdoz-DJHWm_soxp4ECil4wBMwupHc2CDNh0zhJmPdEa9qcLVn4VG9p/exec";

/* --------------------------------------------------------------------------
   2. CONFIGURABLE TECHNICAL UPLOAD LIMITS
   Technical limit for safe browser base64 transfer to Apps Script (NOT an
   institutional policy). Mirror changes in backend/Code.gs (MAX_FILE_BYTES).
   -------------------------------------------------------------------------- */
const UPLOAD_CONFIG = {
  maxFileSizeMB: 8,
  maxImageSizeMB: 8,
  allowedFileExtensions: [
    ".pdf",
    ".doc",
    ".docx",
    ".txt",
    ".rtf",
    ".odt",
    ".png",
    ".jpg",
    ".jpeg",
    ".webp"
  ],
  allowedImageTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"]
};

/* --------------------------------------------------------------------------
   3. CONTACT DETAILS (Contact Magazine Team Modal)
   To link each CONTACT button to WhatsApp chat, paste their WhatsApp link
   in `href` using international format without '+' or spaces:
     e.g., "https://wa.me/919876543210"
   -------------------------------------------------------------------------- */
const CONTACTS = [
  {
    role: "MAGAZINE EDITOR",
    name: "Sreesanth Surabind",
    detail: "",
    label: "CONTACT",
    href: "" // Paste WhatsApp link here, e.g. "https://wa.me/91XXXXXXXXXX"
  },
  {
    role: "CHAIRPERSON",
    name: "Naveen Santhosh",
    detail: "",
    label: "CONTACT",
    href: "" // Paste WhatsApp link here, e.g. "https://wa.me/91XXXXXXXXXX"
  },
  {
    role: "VICE CHAIRPERSON",
    name: "Vismaya K",
    detail: "",
    label: "CONTACT",
    href: "" // Paste WhatsApp link here, e.g. "https://wa.me/91XXXXXXXXXX"
  }
];

/* --------------------------------------------------------------------------
   4. INSTITUTIONAL LINKS & ASSETS
   -------------------------------------------------------------------------- */
const COLLEGE_WEBSITE = ""; // e.g., "https://gecwyd.ac.in"
const LOGO_SRC = "./assets/gecw-emblem.svg";

const SOCIAL_LINKS = [
  // Leave empty until official links are provided.
];

/* --------------------------------------------------------------------------
   5. SUBMISSION FORM OPTIONS
   -------------------------------------------------------------------------- */
const FORM_SCHEMA = {
  semesters: ["S2", "S4", "S6", "S8"],
  branches: ["CSE", "ECE", "EEE", "MECH", "CEE"],
  categories: [
    "Story",
    "Poem",
    "Article",
    "Essay",
    "Memoir",
    "Anecdote",
    "Technical Content",
    "Drawing",
    "Other"
  ],
  artworkTypes: ["Digital Art", "Pencil Drawing", "Painting", "Other"],
  categoryFlows: {
    Story: {
      titleLabel: "Title of Your Story",
      titlePlaceholder: "Enter the title of your story",
      textLabel: "Your Story",
      textPlaceholder: "Type or copy-paste your complete story here...",
      noteHelper: "What inspired you to write this story?"
    },
    Poem: {
      titleLabel: "Title of Your Poem",
      titlePlaceholder: "Enter the title of your poem",
      textLabel: "Your Poem",
      textPlaceholder: "Type or copy-paste your complete poem here...",
      noteHelper: "What thought, feeling, or moment made you write this poem?"
    },
    Article: {
      titleLabel: "Title of Your Article",
      titlePlaceholder: "Enter the title of your article",
      textLabel: "Your Article",
      textPlaceholder: "Type or copy-paste your complete article here...",
      noteHelper: "What motivated you to write this article?"
    },
    Essay: {
      titleLabel: "Title of Your Essay",
      titlePlaceholder: "Enter the title of your essay",
      textLabel: "Your Essay",
      textPlaceholder: "Type or copy-paste your complete essay here...",
      noteHelper: "What idea or experience led you to write this essay?"
    },
    Memoir: {
      titleLabel: "Title of Your Memoir",
      titlePlaceholder: "Enter the title of your memoir",
      textLabel: "Your Memoir",
      textPlaceholder: "Type or copy-paste your complete memoir here...",
      noteHelper: "What memory or experience inspired this piece?"
    },
    Anecdote: {
      titleLabel: "Title of Your Anecdote",
      titlePlaceholder: "Enter a short title for this anecdote",
      textLabel: "Your Anecdote",
      textPlaceholder: "Type or copy-paste your anecdote here...",
      noteHelper: "What makes this moment worth sharing?"
    },
    "Technical Content": {
      titleLabel: "Title of Your Technical Work",
      titlePlaceholder: "Enter a title for your technical piece",
      textLabel: "Your Technical Work",
      textPlaceholder: "Type or copy-paste your technical article, idea, or project write-up here...",
      noteHelper: "What motivated you to explore or build this technical work?"
    },
    Drawing: {
      titleLabel: "Title of Your Drawing",
      titlePlaceholder: "Enter the title of your drawing",
      isDrawing: true,
      fileOnly: true
    },
    Other: {
      titleLabel: "Title of Your Work",
      titlePlaceholder: "Enter the title of your work",
      textLabel: "Your Creative Work",
      textPlaceholder: "Type or copy-paste your creative work here...",
      noteHelper: "What inspired you to create this work?",
      askOtherType: true
    }
  }
};

/* --------------------------------------------------------------------------
   6. EXPORTED CONFIG
   -------------------------------------------------------------------------- */
window.SITE_CONFIG = {
  SUBMISSION_API_URL,
  UPLOAD_CONFIG,
  CONTACTS,
  COLLEGE_WEBSITE,
  LOGO_SRC,
  SOCIAL_LINKS,
  FORM_SCHEMA
};
