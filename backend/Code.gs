/**
 * GECW MAGAZINE — CONTENT CALL 2026–27
 * Google Apps Script Backend:
 *   1. 3-Digit Email OTP (MailApp + CacheService with attempt limit)
 *   2. Google Drive File & Photo Upload (DriveApp)
 *   3. Google Form Submission (FormApp -> Responses + Linked Google Sheet)
 *
 * SETUP:
 *   Follow backend/SETUP.md to create your Google Form + Drive folders,
 *   paste FORM_ID, WORK_FOLDER_ID, PHOTO_FOLDER_ID below,
 *   then Deploy -> New deployment -> Web app (Execute as: Me, Access: Anyone).
 */

const CONFIG = {
  FORM_ID: "PASTE_GOOGLE_FORM_ID_HERE",
  WORK_FOLDER_ID: "PASTE_CREATIVE_WORKS_DRIVE_FOLDER_ID_HERE",
  PHOTO_FOLDER_ID: "PASTE_STUDENT_PHOTOS_DRIVE_FOLDER_ID_HERE",

  // Keep aligned with UPLOAD_CONFIG in js/config.js
  MAX_FILE_BYTES: 8 * 1024 * 1024,
  ALLOWED_WORK_EXTENSIONS: [
    ".pdf", ".doc", ".docx", ".txt", ".rtf", ".odt",
    ".png", ".jpg", ".jpeg", ".webp", ".gif"
  ],
  ALLOWED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/webp", "image/gif"],

  // OTP security settings
  OTP_TTL_SECONDS: 600,          // 10 minutes
  MAX_OTP_ATTEMPTS: 5,           // Lock after 5 wrong guesses
  TOKEN_TTL_SECONDS: 3600        // 1 hour to complete & submit form after verifying
};

/**
 * Exact question titles in your Google Form.
 * Create these 12 questions in your Google Form with the exact same titles.
 */
const FORM_QUESTIONS = {
  name: "Name",
  semester: "Semester",
  branch: "Branch",
  email: "Email Address",
  category: "Category of Creative Work",
  otherCategory: "What kind of creative work are you submitting?",
  artworkType: "Which type of artwork is this?",
  workTitle: "Title of Your Work",
  submissionMode: "Submission Method",
  workText: "Creative Work (Text)",
  workFileUrl: "Creative Work File URL",
  authorsNote: "Author's Note",
  studentPhotoUrl: "Student Photograph URL"
};

function doGet() {
  return jsonResponse({
    ok: true,
    service: "GECW Magazine Content Call 2026-27 Backend (OTP + Google Form)"
  });
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: "Empty request body." });
    }

    const body = JSON.parse(e.postData.contents);
    const action = cleanString(body.action || "submit", 20);

    if (action === "sendOtp") return handleSendOtp(body);
    if (action === "verifyOtp") return handleVerifyOtp(body);
    if (action === "submit") return handleSubmit(body);

    return jsonResponse({ ok: false, error: "Unsupported action." });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: "Unexpected server error. Please try again."
    });
  }
}

/* ==========================================================================
   1. SEND 3-DIGIT EMAIL OTP
   ========================================================================== */
function handleSendOtp(body) {
  const email = cleanString(body.email, 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ ok: false, error: "Please enter a valid email address." });
  }

  const cache = CacheService.getScriptCache();
  const throttleKey = "otp_wait_" + hashText(email);
  if (cache.get(throttleKey)) {
    return jsonResponse({ ok: false, error: "Please wait a few seconds before requesting another code." });
  }

  // Generate 3-digit code (100 - 999)
  const code = String(Math.floor(100 + Math.random() * 900));
  const record = {
    codeHash: hashText(email + ":" + code),
    attempts: 0
  };

  cache.put("otp_" + hashText(email), JSON.stringify(record), CONFIG.OTP_TTL_SECONDS);
  cache.put(throttleKey, "1", 25);

  const subject = "GECW Magazine Content Call — Your 3-Digit Verification Code";
  const message =
    "Hello,\n\n" +
    "Your 3-digit email verification code for GEC Wayanad Magazine Content Call 2026–27 is:\n\n" +
    "    " + code + "\n\n" +
    "This code expires in 10 minutes.\n\n" +
    "— GECW Magazine Editorial Team";

  MailApp.sendEmail(email, subject, message);

  return jsonResponse({ ok: true, message: "Verification code sent." });
}

/* ==========================================================================
   2. VERIFY 3-DIGIT EMAIL OTP
   ========================================================================== */
function handleVerifyOtp(body) {
  const email = cleanString(body.email, 160).toLowerCase();
  const code = String(body.code || "").replace(/\D/g, "");

  if (!email || !/^\d{3}$/.test(code)) {
    return jsonResponse({ ok: false, error: "Please enter a valid 3-digit code." });
  }

  const cache = CacheService.getScriptCache();
  const otpKey = "otp_" + hashText(email);
  const raw = cache.get(otpKey);

  if (!raw) {
    return jsonResponse({ ok: false, error: "Code expired or not requested. Click Resend code." });
  }

  const record = JSON.parse(raw);
  if (record.attempts >= CONFIG.MAX_OTP_ATTEMPTS) {
    cache.remove(otpKey);
    return jsonResponse({ ok: false, error: "Too many incorrect attempts. Please request a new code." });
  }

  if (hashText(email + ":" + code) !== record.codeHash) {
    record.attempts += 1;
    cache.put(otpKey, JSON.stringify(record), CONFIG.OTP_TTL_SECONDS);
    return jsonResponse({ ok: false, error: "Incorrect code. Please try again." });
  }

  cache.remove(otpKey);
  const token = Utilities.getUuid();
  cache.put("verified_" + token, email, CONFIG.TOKEN_TTL_SECONDS);

  return jsonResponse({ ok: true, token: token });
}

/* ==========================================================================
   3. HANDLE SUBMISSION -> DRIVE + GOOGLE FORM
   ========================================================================== */
function handleSubmit(body) {
  const lock = LockService.getScriptLock();
  const createdFiles = [];

  try {
    lock.waitLock(20000);

    const name = cleanString(body.name, 120);
    const semester = cleanString(body.semester, 10);
    const branch = cleanString(body.branch, 20);
    const email = cleanString(body.email, 160).toLowerCase();
    const token = cleanString(body.verificationToken, 100);
    const category = cleanString(body.category, 60);
    const otherCategory = cleanString(body.otherCategory, 120);
    const artworkType = cleanString(body.artworkType, 60);
    const workTitle = cleanString(body.workTitle, 200);
    const submissionMode = cleanString(body.submissionMode, 30);
    const workText = cleanString(body.workText, 50000);
    const authorsNote = cleanString(body.authorsNote, 5000);

    // Verify OTP token
    const cache = CacheService.getScriptCache();
    const verifiedForEmail = token ? cache.get("verified_" + token) : null;
    if (!verifiedForEmail || verifiedForEmail !== email) {
      return jsonResponse({
        ok: false,
        error: "Email verification expired or invalid. Please verify your email again."
      });
    }

    // Validate required fields
    if (!name) return jsonResponse({ ok: false, error: "Please enter your name." });
    if (!["S2", "S4", "S6", "S8"].includes(semester)) {
      return jsonResponse({ ok: false, error: "Please select a valid semester." });
    }
    if (!["CSE", "ECE", "EEE", "MECH", "CEE"].includes(branch)) {
      return jsonResponse({ ok: false, error: "Please select a valid branch." });
    }
    const validCategories = [
      "Story", "Poem", "Article", "Essay", "Memoir",
      "Anecdote", "Technical Content", "Drawing", "Other"
    ];
    if (!validCategories.includes(category)) {
      return jsonResponse({ ok: false, error: "Please select a valid category." });
    }
    if (category === "Other" && !otherCategory) {
      return jsonResponse({ ok: false, error: "Please specify what kind of creative work you are submitting." });
    }
    if (category === "Drawing" && !["Digital Art", "Pencil Drawing", "Painting", "Other"].includes(artworkType)) {
      return jsonResponse({ ok: false, error: "Please select which type of artwork this is." });
    }
    if (!workTitle) {
      return jsonResponse({ ok: false, error: "Please enter a title for your work." });
    }

    const isDrawing = category === "Drawing";
    const mode = isDrawing ? "Upload File" : submissionMode;
    if (!["Upload File", "Enter Text"].includes(mode)) {
      return jsonResponse({ ok: false, error: "Invalid submission method." });
    }
    if (mode === "Upload File" && (!body.workFile || !body.workFile.data)) {
      return jsonResponse({ ok: false, error: "Please upload your creative work file." });
    }
    if (mode === "Enter Text" && !workText) {
      return jsonResponse({ ok: false, error: "Please enter your creative work." });
    }
    if (!body.studentPhoto || !body.studentPhoto.data) {
      return jsonResponse({ ok: false, error: "Please upload your photo for publication purpose." });
    }

    // Upload files to Google Drive
    const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyyMMdd-HHmmss");
    const safeName = sanitizeFilename(name);
    const safeCat = sanitizeFilename(category);

    let workFileUrl = "";
    if (mode === "Upload File" && body.workFile && body.workFile.data) {
      const workFileObj = saveBase64File(
        CONFIG.WORK_FOLDER_ID,
        body.workFile,
        stamp + "_" + safeName + "_" + safeCat + "_",
        isDrawing
      );
      createdFiles.push(workFileObj);
      workFileUrl = workFileObj.getUrl();
    }

    const photoObj = saveBase64File(
      CONFIG.PHOTO_FOLDER_ID,
      body.studentPhoto,
      stamp + "_" + safeName + "_PHOTO_",
      true
    );
    createdFiles.push(photoObj);
    const studentPhotoUrl = photoObj.getUrl();

    // Submit directly into Google Form
    const form = FormApp.openById(CONFIG.FORM_ID);
    const formResponse = form.createResponse();
    const items = form.getItems();

    setFormAnswer(items, formResponse, FORM_QUESTIONS.name, name);
    setFormAnswer(items, formResponse, FORM_QUESTIONS.semester, semester);
    setFormAnswer(items, formResponse, FORM_QUESTIONS.branch, branch);
    setFormAnswer(items, formResponse, FORM_QUESTIONS.email, email);
    setFormAnswer(items, formResponse, FORM_QUESTIONS.category, category);
    if (category === "Other") {
      setFormAnswer(items, formResponse, FORM_QUESTIONS.otherCategory, otherCategory);
    }
    if (category === "Drawing") {
      setFormAnswer(items, formResponse, FORM_QUESTIONS.artworkType, artworkType);
    }
    setFormAnswer(items, formResponse, FORM_QUESTIONS.workTitle, workTitle);
    setFormAnswer(items, formResponse, FORM_QUESTIONS.submissionMode, mode);
    if (mode === "Enter Text") {
      setFormAnswer(items, formResponse, FORM_QUESTIONS.workText, workText);
    } else {
      setFormAnswer(items, formResponse, FORM_QUESTIONS.workFileUrl, workFileUrl);
    }
    if (!isDrawing && authorsNote) {
      setFormAnswer(items, formResponse, FORM_QUESTIONS.authorsNote, authorsNote);
    }
    setFormAnswer(items, formResponse, FORM_QUESTIONS.studentPhotoUrl, studentPhotoUrl);

    formResponse.submit();

    return jsonResponse({ ok: true, message: "Submission received." });
  } catch (err) {
    createdFiles.forEach(function (f) {
      try { f.setTrashed(true); } catch (ignore) {}
    });
    return jsonResponse({
      ok: false,
      error: "Submission could not be saved to Google Form. Please try again."
    });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

/* ==========================================================================
   HELPERS
   ========================================================================== */
function setFormAnswer(items, formResponse, title, value) {
  if (!value) return;
  for (var i = 0; i < items.length; i++) {
    if (items[i].getTitle().trim() === title) {
      var item = items[i];
      var type = item.getType();
      if (type === FormApp.ItemType.TEXT) {
        formResponse.withItemResponse(item.asTextItem().createResponse(String(value)));
      } else if (type === FormApp.ItemType.PARAGRAPH_TEXT) {
        formResponse.withItemResponse(item.asParagraphTextItem().createResponse(String(value)));
      } else if (type === FormApp.ItemType.MULTIPLE_CHOICE) {
        formResponse.withItemResponse(item.asMultipleChoiceItem().createResponse(String(value)));
      } else if (type === FormApp.ItemType.LIST) {
        formResponse.withItemResponse(item.asListItem().createResponse(String(value)));
      }
      return;
    }
  }
}

function saveBase64File(folderId, fileObj, namePrefix, imageOnly) {
  const originalName = String(fileObj.name || "upload").replace(/[^\w.\- ]+/g, "_");
  const mimeType = String(fileObj.mimeType || "application/octet-stream");
  const dotIdx = originalName.lastIndexOf(".");
  const ext = dotIdx >= 0 ? originalName.slice(dotIdx).toLowerCase() : "";

  if (imageOnly) {
    if (CONFIG.ALLOWED_IMAGE_TYPES.indexOf(mimeType) === -1) {
      throw new Error("Invalid image file type.");
    }
  } else {
    if (CONFIG.ALLOWED_WORK_EXTENSIONS.indexOf(ext) === -1) {
      throw new Error("Unsupported file type.");
    }
  }

  const bytes = Utilities.base64Decode(fileObj.data);
  if (bytes.length > CONFIG.MAX_FILE_BYTES) {
    throw new Error("Uploaded file exceeds size limit.");
  }

  const blob = Utilities.newBlob(bytes, mimeType, namePrefix + originalName);
  const folder = DriveApp.getFolderById(folderId);
  return folder.createFile(blob);
}

function hashText(input) {
  const raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, input);
  return raw.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? "0" + v : v;
  }).join("");
}

function cleanString(value, maxLen) {
  if (value === null || value === undefined) return "";
  return String(value).trim().slice(0, maxLen);
}

function sanitizeFilename(value) {
  return String(value || "entry")
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40) || "entry";
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
