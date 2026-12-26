/* ==========================================================================
   GEC WAYANAD MAGAZINE — CONTENT CALL 2026–27
   Application Script (Vanilla JS · Zero Dependencies · GitHub Pages Ready)
   ========================================================================== */

(function () {
  "use strict";

  const config = window.SITE_CONFIG || {};
  const schema = config.FORM_SCHEMA || {};
  const uploadCfg = config.UPLOAD_CONFIG || {
    maxFileSizeMB: 8,
    maxImageSizeMB: 8,
    allowedFileExtensions: [".pdf", ".doc", ".docx", ".txt", ".rtf", ".odt", ".png", ".jpg", ".jpeg", ".webp"],
    allowedImageTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"]
  };
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     Utilities
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isValidHttpUrl(url) {
    if (!url || typeof url !== "string") return false;
    try {
      const parsed = new URL(url.trim());
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  function isValidContactHref(url) {
    if (!url || typeof url !== "string") return false;
    return /^(https?:\/\/|mailto:|tel:)/i.test(url.trim());
  }

  function isApiConfigured() {
    return isValidHttpUrl(config.SUBMISSION_API_URL);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(2)} MB`;
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || "");
        const commaIdx = result.indexOf(",");
        resolve({
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          size: file.size,
          data: commaIdx >= 0 ? result.slice(commaIdx + 1) : result
        });
      };
      reader.onerror = () => reject(new Error("Could not read selected file."));
      reader.readAsDataURL(file);
    });
  }

  function lockBody(locked) {
    document.body.classList.toggle("modal-open", locked);
  }

  async function postToAppsScript(payload) {
    const response = await fetch(config.SUBMISSION_API_URL.trim(), {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      throw new Error("Server returned an unexpected error. Please try again.");
    }
    const raw = await response.text();
    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error("Invalid response received from backend.");
    }
    return parsed;
  }

  /* ------------------------------------------------------------------------
     1. Brand Asset, Copyright Year & Optional Footer Links
     ------------------------------------------------------------------------ */
  function initBrand() {
    const emblem = document.getElementById("brand-emblem");
    if (emblem && config.LOGO_SRC) emblem.src = config.LOGO_SRC;

    const yearEl = document.getElementById("copyright-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    const extraWrap = document.getElementById("footer-extra-links");
    if (!extraWrap) return;

    const links = [];
    if (isValidHttpUrl(config.COLLEGE_WEBSITE)) {
      links.push({ label: "College Website", href: config.COLLEGE_WEBSITE });
    }
    if (Array.isArray(config.SOCIAL_LINKS)) {
      config.SOCIAL_LINKS.forEach((item) => {
        if (item && item.label && isValidHttpUrl(item.href)) links.push(item);
      });
    }

    if (links.length > 0) {
      extraWrap.innerHTML = links
        .map(
          (item) =>
            `<a class="footer-extra-link" href="${escapeHtml(item.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.label)} ↗</a>`
        )
        .join("");
      extraWrap.hidden = false;
    }
  }

  /* ------------------------------------------------------------------------
     2. Shared Modal Controller
     ------------------------------------------------------------------------ */
  function createModalController(modalEl) {
    let lastFocused = null;
    let closeTimer = null;

    function open() {
      if (!modalEl) return;
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = null;
      }
      lastFocused = document.activeElement;
      modalEl.hidden = false;
      lockBody(true);
      window.requestAnimationFrame(() => {
        modalEl.classList.add("is-open");
        const firstFocusable = modalEl.querySelector(
          "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]"
        );
        if (firstFocusable) firstFocusable.focus();
      });
    }

    function close() {
      if (!modalEl || modalEl.hidden) return;
      modalEl.classList.remove("is-open");
      if (!document.querySelector(".modal-overlay.is-open")) {
        lockBody(false);
      }
      closeTimer = window.setTimeout(() => {
        modalEl.hidden = true;
        if (lastFocused && typeof lastFocused.focus === "function") {
          lastFocused.focus();
        }
      }, 240);
    }

    if (modalEl) {
      modalEl.addEventListener("click", (event) => {
        if (event.target === modalEl) close();
      });
    }

    return {
      open,
      close,
      isOpen: () => Boolean(modalEl && !modalEl.hidden)
    };
  }

  /* ------------------------------------------------------------------------
     3. THE UNFINISHED MANUSCRIPT — Automatic Mobile-First 5-Phase Sequence
     ------------------------------------------------------------------------ */
  function initManuscript() {
    const sheet = document.getElementById("manuscript-sheet");
    const pageNumEl = document.getElementById("ms-page-num");
    if (!sheet) return;

    const states = [
      { id: "a", page: "01" },
      { id: "b", page: "02" },
      { id: "c", page: "03" }
    ];

    if (prefersReducedMotion) {
      sheet.setAttribute("data-state", "a");
      sheet.setAttribute("data-phase", "5");
      if (pageNumEl) pageNumEl.textContent = "01";
      return;
    }

    let stateIdx = 0;
    let timers = [];

    function clearTimers() {
      timers.forEach((id) => window.clearTimeout(id));
      timers = [];
    }

    function runCycle() {
      clearTimers();
      const current = states[stateIdx];
      sheet.setAttribute("data-state", current.id);
      sheet.setAttribute("data-phase", "1");
      if (pageNumEl) pageNumEl.textContent = current.page;

      timers.push(window.setTimeout(() => sheet.setAttribute("data-phase", "2"), 900));
      timers.push(window.setTimeout(() => sheet.setAttribute("data-phase", "3"), 2000));
      timers.push(window.setTimeout(() => sheet.setAttribute("data-phase", "4"), 3100));
      timers.push(window.setTimeout(() => sheet.setAttribute("data-phase", "5"), 3900));

      timers.push(
        window.setTimeout(() => {
          stateIdx = (stateIdx + 1) % states.length;
          runCycle();
        }, 7200)
      );
    }

    runCycle();
  }

  /* ------------------------------------------------------------------------
     4. Submission Form Modal (3-Digit Email OTP + Category Branching + Direct Submit)
     ------------------------------------------------------------------------ */
  function initSubmissionModal() {
    const modal = document.getElementById("submit-modal");
    const form = document.getElementById("submission-form");
    if (!modal || !form) return null;

    const controller = createModalController(modal);
    const demoBanner = document.getElementById("demo-banner");
    const categoryFlows = schema.categoryFlows || {};

    // Basic Info
    const nameInput = document.getElementById("input-name");
    const semesterSelect = document.getElementById("input-semester");
    const branchSelect = document.getElementById("input-branch");
    const emailWrap = document.getElementById("email-input-wrap");
    const emailInput = document.getElementById("input-email");
    const verifiedTick = document.getElementById("email-verified-tick");
    const getCodeBtn = document.getElementById("btn-get-code");

    // 3-digit OTP box
    const otpBox = document.getElementById("otp-box");
    const otpDigits = [
      document.getElementById("otp-d1"),
      document.getElementById("otp-d2"),
      document.getElementById("otp-d3")
    ];
    const verifyOtpBtn = document.getElementById("btn-verify-otp");
    const resendOtpBtn = document.getElementById("btn-resend-otp");
    const otpStatus = document.getElementById("otp-status");

    // Category & Branching
    const categorySelect = document.getElementById("input-category");
    const groupOtherCat = document.getElementById("group-other-category");
    const otherCatInput = document.getElementById("input-other-category");
    const groupArtworkType = document.getElementById("group-artwork-type");
    const artworkTypeSelect = document.getElementById("input-artwork-type");
    const groupWorkTitle = document.getElementById("group-work-title");
    const workTitleLabel = document.getElementById("work-title-label");
    const workTitleInput = document.getElementById("input-work-title");

    // Work Submission Section
    const sectionWork = document.getElementById("section-work");
    const groupWorkMode = document.getElementById("group-work-mode");
    const optEnterText = document.getElementById("opt-enter-text");
    const optUploadFile = document.getElementById("opt-upload-file");
    const groupWorkText = document.getElementById("group-work-text");
    const workTextLabel = document.getElementById("work-text-label");
    const workTextInput = document.getElementById("input-work-text");
    const groupWorkFile = document.getElementById("group-work-file");
    const workFileLabel = document.getElementById("work-file-label");
    const workFileInput = document.getElementById("input-work-file");
    const workFileHint = document.getElementById("work-file-hint");
    const workFileMeta = document.getElementById("work-file-meta");
    const groupAuthorsNote = document.getElementById("group-authors-note");
    const authorsNoteInput = document.getElementById("input-authors-note");
    const authorsNoteHint = document.getElementById("authors-note-hint");

    // Student Photo (required)
    const studentPhotoInput = document.getElementById("input-student-photo");
    const studentPhotoMeta = document.getElementById("student-photo-meta");

    // Submit & Result state
    const formAlert = document.getElementById("form-alert");
    const submitBtn = document.getElementById("btn-submit-form");
    const submitBtnLabel = submitBtn.querySelector(".submit-btn-label");
    const submitArrow = submitBtn.querySelector(".btn-arrow");
    const submitSpinner = submitBtn.querySelector(".btn-spinner");

    const successView = document.getElementById("submit-success");
    const successMark = document.getElementById("success-mark");
    const successBadge = document.getElementById("success-badge");
    const successTitle = document.getElementById("success-title");
    const successCopy = document.getElementById("success-copy");
    const anotherBtn = document.getElementById("submit-another");

    const liveMode = isApiConfigured();
    if (demoBanner) demoBanner.hidden = liveMode;

    function fillSelect(selectEl, values, placeholder) {
      if (!selectEl) return;
      selectEl.innerHTML = `<option value="">${escapeHtml(placeholder)}</option>`;
      (values || []).forEach((val) => {
        const option = document.createElement("option");
        option.value = val;
        option.textContent = val;
        selectEl.appendChild(option);
      });
    }

    fillSelect(semesterSelect, schema.semesters || ["S2", "S4", "S6", "S8"], "Select semester");
    fillSelect(branchSelect, schema.branches || ["CSE", "ECE", "EEE", "MECH", "CEE"], "Select branch");
    fillSelect(categorySelect, schema.categories || [], "Select a category");
    fillSelect(artworkTypeSelect, schema.artworkTypes || ["Digital Art", "Pencil Drawing", "Painting", "Other"], "Select type of artwork");

    let verifiedEmail = "";
    let verificationToken = "";
    let resendTimerId = null;
    let isSubmitting = false;

    function setError(fieldName, message, el) {
      const errEl = document.getElementById(`err-${fieldName}`);
      if (errEl) errEl.textContent = message || "";
      if (el) el.classList.toggle("is-invalid", Boolean(message));
    }

    function setOtpStatus(message, isError) {
      if (!otpStatus) return;
      otpStatus.textContent = message || "";
      otpStatus.classList.toggle("is-error", Boolean(isError));
    }

    function getOtpCode() {
      return otpDigits.map((d) => (d ? d.value.replace(/\D/g, "") : "")).join("");
    }

    function clearOtpDigits() {
      otpDigits.forEach((d) => {
        if (d) d.value = "";
      });
    }

    function isEmailVerified() {
      const current = emailInput.value.trim().toLowerCase();
      return Boolean(current && verifiedEmail === current && verificationToken);
    }

    function resetOtpState(keepEmailText) {
      verifiedEmail = "";
      verificationToken = "";
      emailWrap.classList.remove("is-verified");
      verifiedTick.hidden = true;
      getCodeBtn.hidden = false;
      getCodeBtn.disabled = false;
      getCodeBtn.textContent = "GET CODE";
      otpBox.hidden = true;
      clearOtpDigits();
      setOtpStatus("", false);
      if (resendTimerId) {
        window.clearInterval(resendTimerId);
        resendTimerId = null;
      }
      resendOtpBtn.disabled = false;
      resendOtpBtn.textContent = "Resend code";
      if (!keepEmailText) emailInput.value = "";
    }

    function startResendCooldown(seconds) {
      if (resendTimerId) window.clearInterval(resendTimerId);
      let left = seconds;
      resendOtpBtn.disabled = true;
      resendOtpBtn.textContent = `Resend in ${left}s`;
      resendTimerId = window.setInterval(() => {
        left -= 1;
        if (left <= 0) {
          window.clearInterval(resendTimerId);
          resendTimerId = null;
          resendOtpBtn.disabled = false;
          resendOtpBtn.textContent = "Resend code";
        } else {
          resendOtpBtn.textContent = `Resend in ${left}s`;
        }
      }, 1000);
    }

    async function requestOtp(isResend) {
      const email = emailInput.value.trim().toLowerCase();
      if (!isValidEmail(email)) {
        setError("email", "Please enter a valid email address first.", emailInput);
        emailInput.focus();
        return;
      }
      setError("email", "", emailInput);

      if (!isApiConfigured()) {
        otpBox.hidden = false;
        clearOtpDigits();
        if (otpDigits[0]) otpDigits[0].focus();
        setOtpStatus(
          "Demo Mode: Connect your Apps Script URL in js/config.js to send real 3-digit codes.",
          true
        );
        return;
      }

      const activeBtn = isResend ? resendOtpBtn : getCodeBtn;
      activeBtn.disabled = true;
      if (!isResend) getCodeBtn.textContent = "SENDING...";
      setOtpStatus("Sending 3-digit code to your email...", false);

      try {
        const res = await postToAppsScript({ action: "sendOtp", email });
        if (!res || res.ok !== true) {
          throw new Error((res && res.error) || "Could not send verification code.");
        }
        otpBox.hidden = false;
        clearOtpDigits();
        if (otpDigits[0]) otpDigits[0].focus();
        setOtpStatus(`Code sent to ${email}. Check Inbox or Spam.`, false);
        getCodeBtn.hidden = true;
        startResendCooldown(30);
      } catch (err) {
        if (!isResend) {
          getCodeBtn.disabled = false;
          getCodeBtn.textContent = "GET CODE";
        }
        otpBox.hidden = false;
        setOtpStatus(err.message || "Failed to send code. Please try again.", true);
      }
    }

    async function verifyOtpCode() {
      const email = emailInput.value.trim().toLowerCase();
      const code = getOtpCode();

      if (!/^\d{3}$/.test(code)) {
        setOtpStatus("Please enter all 3 digits of the code.", true);
        const emptyIdx = otpDigits.findIndex((d) => !d || !d.value);
        if (otpDigits[emptyIdx >= 0 ? emptyIdx : 0]) {
          otpDigits[emptyIdx >= 0 ? emptyIdx : 0].focus();
        }
        return;
      }

      if (!isApiConfigured()) {
        setOtpStatus("Demo Mode: Connect js/config.js to verify real OTP codes.", true);
        return;
      }

      verifyOtpBtn.disabled = true;
      verifyOtpBtn.textContent = "CHECKING...";
      setOtpStatus("", false);

      try {
        const res = await postToAppsScript({ action: "verifyOtp", email, code });
        if (!res || res.ok !== true || !res.token) {
          throw new Error((res && res.error) || "Incorrect code. Please try again.");
        }

        verifiedEmail = email;
        verificationToken = res.token;
        emailWrap.classList.add("is-verified");
        verifiedTick.hidden = false;
        otpBox.hidden = true;
        getCodeBtn.hidden = true;
        setError("email", "", emailInput);
      } catch (err) {
        setOtpStatus(err.message || "Incorrect code. Please try again.", true);
        clearOtpDigits();
        if (otpDigits[0]) otpDigits[0].focus();
      } finally {
        verifyOtpBtn.disabled = false;
        verifyOtpBtn.textContent = "VERIFY CODE";
      }
    }

    // Smooth 3-box OTP keyboard UX (auto-advance, backspace, paste, Enter)
    otpDigits.forEach((input, idx) => {
      if (!input) return;
      input.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "").slice(0, 1);
        if (input.value && idx < otpDigits.length - 1 && otpDigits[idx + 1]) {
          otpDigits[idx + 1].focus();
        }
      });

      input.addEventListener("keydown", (event) => {
        if (event.key === "Backspace" && !input.value && idx > 0 && otpDigits[idx - 1]) {
          otpDigits[idx - 1].focus();
        } else if (event.key === "Enter") {
          event.preventDefault();
          verifyOtpCode();
        }
      });

      input.addEventListener("paste", (event) => {
        const pasted = (event.clipboardData || window.clipboardData)
          .getData("text")
          .replace(/\D/g, "")
          .slice(0, 3);
        if (!pasted) return;
        event.preventDefault();
        pasted.split("").forEach((digit, i) => {
          if (otpDigits[i]) otpDigits[i].value = digit;
        });
        const focusIdx = Math.min(pasted.length, otpDigits.length - 1);
        if (otpDigits[focusIdx]) otpDigits[focusIdx].focus();
      });
    });

    getCodeBtn.addEventListener("click", () => requestOtp(false));
    resendOtpBtn.addEventListener("click", () => requestOtp(true));
    verifyOtpBtn.addEventListener("click", verifyOtpCode);

    emailInput.addEventListener("input", () => {
      setError("email", "", emailInput);
      if (verifiedEmail && emailInput.value.trim().toLowerCase() !== verifiedEmail) {
        resetOtpState(true);
      }
    });

    // Category & Work Mode Branching
    function getFlow() {
      return categoryFlows[categorySelect.value] || null;
    }

    function getWorkMode() {
      const flow = getFlow();
      if (flow && flow.fileOnly) return "Upload File";
      const checked = form.querySelector('input[name="workMode"]:checked');
      return checked ? checked.value : "Enter Text";
    }

    function updateWorkModeUI() {
      const mode = getWorkMode();
      optEnterText.classList.toggle("is-selected", mode === "Enter Text");
      optUploadFile.classList.toggle("is-selected", mode === "Upload File");
      groupWorkText.hidden = mode !== "Enter Text";
      groupWorkFile.hidden = mode !== "Upload File";
    }

    function updateCategoryUI() {
      const cat = categorySelect.value;
      const flow = getFlow();

      if (!cat || !flow) {
        groupOtherCat.hidden = true;
        groupArtworkType.hidden = true;
        groupWorkTitle.hidden = true;
        sectionWork.hidden = true;
        return;
      }

      // 1. Other Category text column
      groupOtherCat.hidden = !flow.askOtherType;
      if (!flow.askOtherType) {
        otherCatInput.value = "";
        setError("otherCategory", "", otherCatInput);
      }

      // 2. Drawing Branch (Type of Artwork — NO extra text box for Other)
      groupArtworkType.hidden = !flow.isDrawing;
      if (!flow.isDrawing) {
        artworkTypeSelect.value = "";
        setError("artworkType", "", artworkTypeSelect);
      }

      // 3. Contextual Title
      workTitleLabel.textContent = flow.titleLabel || "Title of Your Work";
      workTitleInput.placeholder = flow.titlePlaceholder || "Enter a title";
      groupWorkTitle.hidden = false;

      // 4. Work Section (File-only for Drawing; Text + File + Author's Note for all others)
      sectionWork.hidden = false;
      groupWorkMode.hidden = Boolean(flow.fileOnly);
      groupAuthorsNote.hidden = Boolean(flow.isDrawing);

      if (flow.fileOnly) {
        const fileRadio = form.querySelector('input[name="workMode"][value="Upload File"]');
        if (fileRadio) fileRadio.checked = true;
        workFileLabel.textContent = "Upload Your Artwork";
        workFileInput.setAttribute("accept", "image/*");
        workFileHint.textContent = `Accepted: JPG, PNG, WebP, GIF (up to ${uploadCfg.maxImageSizeMB} MB).`;
        authorsNoteInput.value = "";
        setError("authorsNote", "", authorsNoteInput);
      } else {
        workTextLabel.textContent = flow.textLabel || "Your Work";
        workTextInput.placeholder = flow.textPlaceholder || "Type or copy-paste your work here...";
        workFileLabel.textContent = "Upload File";
        const exts = Array.isArray(uploadCfg.allowedFileExtensions) ? uploadCfg.allowedFileExtensions : [];
        workFileInput.setAttribute("accept", exts.join(","));
        workFileHint.textContent = `Accepted: ${exts.join(", ")} (up to ${uploadCfg.maxFileSizeMB} MB).`;
        authorsNoteHint.textContent = flow.noteHelper || "";
      }

      updateWorkModeUI();
    }

    categorySelect.addEventListener("change", () => {
      setError("category", "", categorySelect);
      updateCategoryUI();
    });

    otherCatInput.addEventListener("input", () => setError("otherCategory", "", otherCatInput));
    artworkTypeSelect.addEventListener("change", () => setError("artworkType", "", artworkTypeSelect));
    workTitleInput.addEventListener("input", () => setError("workTitle", "", workTitleInput));
    nameInput.addEventListener("input", () => setError("name", "", nameInput));
    semesterSelect.addEventListener("change", () => setError("semester", "", semesterSelect));
    branchSelect.addEventListener("change", () => setError("branch", "", branchSelect));
    workTextInput.addEventListener("input", () => setError("workText", "", workTextInput));

    form.querySelectorAll('input[name="workMode"]').forEach((r) => {
      r.addEventListener("change", () => {
        setError("workMode", "", null);
        updateWorkModeUI();
      });
    });

    function validateFile(file, kind) {
      if (!file) return "";
      const isImage = kind === "image";
      const maxMB = isImage ? uploadCfg.maxImageSizeMB : uploadCfg.maxFileSizeMB;
      if (file.size > maxMB * 1024 * 1024) {
        return `File is too large (${formatBytes(file.size)}). Maximum configurable upload size is ${maxMB} MB.`;
      }
      if (isImage) {
        const allowed = uploadCfg.allowedImageTypes || ["image/jpeg", "image/png", "image/webp", "image/gif"];
        if (file.type && !allowed.includes(file.type)) {
          return "Please upload a valid image file (JPG, PNG, WebP, or GIF).";
        }
      } else {
        const exts = uploadCfg.allowedFileExtensions || [];
        const dotIdx = file.name.lastIndexOf(".");
        const ext = dotIdx >= 0 ? file.name.slice(dotIdx).toLowerCase() : "";
        if (exts.length && !exts.includes(ext)) {
          return `Unsupported file type. Allowed: ${exts.join(", ")}.`;
        }
      }
      return "";
    }

    function bindFilePreview(inputEl, metaEl, fieldName, kindGetter) {
      inputEl.addEventListener("change", () => {
        const file = inputEl.files && inputEl.files[0];
        if (!file) {
          metaEl.innerHTML = "";
          metaEl.hidden = true;
          setError(fieldName, "", inputEl);
          return;
        }
        const err = validateFile(file, kindGetter());
        setError(fieldName, err, inputEl);
        metaEl.innerHTML = `
          <span>${escapeHtml(file.name)} (${escapeHtml(formatBytes(file.size))})</span>
          <button type="button" class="file-remove" aria-label="Remove ${escapeHtml(file.name)}">Remove</button>
        `;
        metaEl.hidden = false;
        metaEl.querySelector(".file-remove").addEventListener("click", () => {
          inputEl.value = "";
          metaEl.innerHTML = "";
          metaEl.hidden = true;
          setError(fieldName, "", inputEl);
        });
      });
    }

    bindFilePreview(
      workFileInput,
      workFileMeta,
      "workFile",
      () => (categorySelect.value === "Drawing" ? "image" : "file")
    );
    bindFilePreview(studentPhotoInput, studentPhotoMeta, "studentPhoto", () => "image");

    function validateAll() {
      formAlert.hidden = true;
      let valid = true;
      let firstInvalid = null;

      function fail(fieldName, msg, el) {
        valid = false;
        setError(fieldName, msg, el);
        if (!firstInvalid && el) firstInvalid = el;
      }

      if (!nameInput.value.trim()) fail("name", "Please enter your name.", nameInput);
      else setError("name", "", nameInput);

      if (!semesterSelect.value) fail("semester", "Please select your semester.", semesterSelect);
      else setError("semester", "", semesterSelect);

      if (!branchSelect.value) fail("branch", "Please select your branch.", branchSelect);
      else setError("branch", "", branchSelect);

      if (!isValidEmail(emailInput.value)) {
        fail("email", "Please enter a valid email address.", emailInput);
      } else if (isApiConfigured() && !isEmailVerified()) {
        fail("email", "Please verify your email address with the 3-digit code.", emailInput);
      } else {
        setError("email", "", emailInput);
      }

      const cat = categorySelect.value;
      const flow = getFlow();
      if (!cat || !flow) {
        fail("category", "Please select a category.", categorySelect);
      } else {
        setError("category", "", categorySelect);

        if (flow.askOtherType) {
          if (!otherCatInput.value.trim()) {
            fail("otherCategory", "Please tell us what kind of creative work you are submitting.", otherCatInput);
          } else setError("otherCategory", "", otherCatInput);
        }

        if (flow.isDrawing) {
          if (!artworkTypeSelect.value) {
            fail("artworkType", "Please select which type of artwork this is.", artworkTypeSelect);
          } else setError("artworkType", "", artworkTypeSelect);
        }

        if (!workTitleInput.value.trim()) {
          fail("workTitle", "Please enter a title for your work.", workTitleInput);
        } else setError("workTitle", "", workTitleInput);

        const mode = getWorkMode();
        if (mode === "Upload File") {
          const file = workFileInput.files && workFileInput.files[0];
          if (!file) {
            fail("workFile", "Please upload your creative work file.", workFileInput);
          } else {
            const err = validateFile(file, flow.isDrawing ? "image" : "file");
            if (err) fail("workFile", err, workFileInput);
            else setError("workFile", "", workFileInput);
          }
        } else {
          if (!workTextInput.value.trim()) {
            fail("workText", "Please enter your creative work.", workTextInput);
          } else setError("workText", "", workTextInput);
        }
      }

      const photo = studentPhotoInput.files && studentPhotoInput.files[0];
      if (!photo) {
        fail("studentPhoto", "Please upload your photo for publication purpose.", studentPhotoInput);
      } else {
        const pErr = validateFile(photo, "image");
        if (pErr) fail("studentPhoto", pErr, studentPhotoInput);
        else setError("studentPhoto", "", studentPhotoInput);
      }

      if (firstInvalid) firstInvalid.focus();
      return valid;
    }

    function setSubmitting(loading) {
      isSubmitting = loading;
      submitBtn.disabled = loading;
      submitBtnLabel.textContent = loading ? "SUBMITTING..." : "SUBMIT";
      submitArrow.hidden = loading;
      submitSpinner.hidden = !loading;
    }

    function showResult(mode) {
      form.hidden = true;
      if (demoBanner) demoBanner.hidden = true;
      successView.hidden = false;

      if (mode === "demo") {
        successMark.textContent = "!";
        successBadge.textContent = "DEMO MODE";
        successTitle.textContent = "DEMO MODE — SUBMISSION NOT SENT";
        successCopy.textContent =
          "Your entries passed validation, but no Apps Script URL is configured in js/config.js yet. Follow backend/SETUP.md to connect Email OTP and Google Forms.";
      } else {
        successMark.textContent = "✓";
        successBadge.textContent = "RECEIVED";
        successTitle.textContent = "SUBMISSION RECEIVED.";
        successCopy.textContent =
          "Thank you for contributing to the GEC Wayanad Magazine 2026–27.";
      }
    }

    function resetAll() {
      form.reset();
      resetOtpState(false);
      updateCategoryUI();
      [
        "name", "semester", "branch", "email", "category", "otherCategory",
        "artworkType", "workTitle", "workMode", "workText", "workFile",
        "authorsNote", "studentPhoto"
      ].forEach((k) => setError(k, "", null));
      form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
      [workFileMeta, studentPhotoMeta].forEach((m) => {
        m.innerHTML = "";
        m.hidden = true;
      });
      formAlert.hidden = true;
      setSubmitting(false);
      successView.hidden = true;
      form.hidden = false;
      if (demoBanner) demoBanner.hidden = liveMode;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) return;
      if (!validateAll()) return;

      formAlert.hidden = true;
      setSubmitting(true);

      if (!isApiConfigured()) {
        window.setTimeout(() => {
          setSubmitting(false);
          showResult("demo");
        }, 450);
        return;
      }

      try {
        const cat = categorySelect.value;
        const flow = getFlow();
        const mode = getWorkMode();
        const payload = {
          action: "submit",
          name: nameInput.value.trim(),
          semester: semesterSelect.value,
          branch: branchSelect.value,
          email: emailInput.value.trim().toLowerCase(),
          verificationToken,
          category: cat,
          otherCategory: flow && flow.askOtherType ? otherCatInput.value.trim() : "",
          artworkType: flow && flow.isDrawing ? artworkTypeSelect.value : "",
          workTitle: workTitleInput.value.trim(),
          submissionMode: mode,
          workText: mode === "Enter Text" ? workTextInput.value.trim() : "",
          authorsNote: flow && !flow.isDrawing ? authorsNoteInput.value.trim() : "",
          workFile: null,
          studentPhoto: null
        };

        if (mode === "Upload File" && workFileInput.files && workFileInput.files[0]) {
          payload.workFile = await readFileAsBase64(workFileInput.files[0]);
        }

        if (studentPhotoInput.files && studentPhotoInput.files[0]) {
          payload.studentPhoto = await readFileAsBase64(studentPhotoInput.files[0]);
        }

        const res = await postToAppsScript(payload);
        if (!res || res.ok !== true) {
          throw new Error((res && res.error) || "Submission could not be completed. Please try again.");
        }

        setSubmitting(false);
        showResult("success");
      } catch (err) {
        setSubmitting(false);
        formAlert.textContent =
          (err && err.message) || "Something went wrong while sending your submission. Please try again.";
        formAlert.hidden = false;
      }
    });

    anotherBtn.addEventListener("click", resetAll);

    modal.querySelectorAll("[data-close-submit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        controller.close();
        if (!successView.hidden) window.setTimeout(resetAll, 260);
      });
    });

    document.querySelectorAll("[data-open-submit]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        if (!successView.hidden) resetAll();
        updateCategoryUI();
        controller.open();
      });
    });

    updateCategoryUI();
    return controller;
  }

  /* ------------------------------------------------------------------------
     5. Contact Modal
     ------------------------------------------------------------------------ */
  function initContactModal() {
    const modal = document.getElementById("contact-modal");
    const list = document.getElementById("modal-contacts");
    if (!modal || !list) return null;

    const controller = createModalController(modal);
    const contacts = Array.isArray(config.CONTACTS) ? config.CONTACTS : [];

    list.innerHTML = contacts
      .map((person) => {
        const hasLink = isValidContactHref(person.href);
        const btnLabel = escapeHtml(person.label || "CONTACT");
        const detailHtml =
          person.detail && person.detail !== person.name
            ? `<p class="contact-detail">${escapeHtml(person.detail)}</p>`
            : "";

        const actionHtml = hasLink
          ? `<a class="contact-btn" href="${escapeHtml(person.href)}" target="_blank" rel="noopener noreferrer">
               <span>${btnLabel}</span>
               <span aria-hidden="true">↗</span>
             </a>`
          : `<span class="contact-btn contact-btn--disabled" aria-disabled="true" title="Add WhatsApp link in js/config.js">
               <span>${btnLabel}</span>
               <span aria-hidden="true">↗</span>
             </span>`;

        return `
          <div class="contact-row">
            <div class="contact-info">
              <p class="contact-role">${escapeHtml(person.role)}</p>
              <p class="contact-name">${escapeHtml(person.name)}</p>
              ${detailHtml}
            </div>
            ${actionHtml}
          </div>
        `;
      })
      .join("");

    document.querySelectorAll("[data-open-contact]").forEach((btn) => {
      btn.addEventListener("click", controller.open);
    });
    modal.querySelectorAll("[data-close-contact]").forEach((btn) => {
      btn.addEventListener("click", controller.close);
    });

    return controller;
  }

  /* ------------------------------------------------------------------------
     6. Header Scroll, Nav Tracking & Compact Mobile Dropdown
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = document.getElementById("site-header");
    if (!header) return;

    function onScroll() {
      header.classList.toggle("is-scrolled", window.scrollY > 32);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const navLinks = Array.from(document.querySelectorAll(".header-nav [data-nav]"));
    const sections = navLinks
      .map((el) => document.getElementById(el.getAttribute("data-nav")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length > 0) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              navLinks.forEach((link) => {
                link.classList.toggle("is-active", link.getAttribute("data-nav") === entry.target.id);
              });
            }
          });
        },
        { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
      );
      sections.forEach((sec) => obs.observe(sec));
    }
  }

  function initMobileDropdown() {
    const toggle = document.getElementById("menu-toggle");
    const dropdown = document.getElementById("mobile-dropdown");
    if (!toggle || !dropdown) return null;

    let closeTimer = null;

    function open() {
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = null;
      }
      dropdown.hidden = false;
      dropdown.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close navigation menu");
      window.requestAnimationFrame(() => dropdown.classList.add("is-open"));
    }

    function close() {
      if (dropdown.hidden) return;
      dropdown.classList.remove("is-open");
      dropdown.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
      closeTimer = window.setTimeout(() => {
        dropdown.hidden = true;
      }, 220);
    }

    toggle.addEventListener("click", (event) => {
      event.stopPropagation();
      if (toggle.getAttribute("aria-expanded") === "true") close();
      else open();
    });

    dropdown.querySelectorAll("[data-mobile-close]").forEach((el) => {
      el.addEventListener("click", close);
    });

    document.addEventListener("click", (event) => {
      if (!dropdown.hidden && !dropdown.contains(event.target) && !toggle.contains(event.target)) {
        close();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && !dropdown.hidden) close();
    });

    return {
      close,
      isOpen: () => !dropdown.hidden
    };
  }

  /* ------------------------------------------------------------------------
     7. Scroll Reveals, Hero Parallax & Back to Top
     ------------------------------------------------------------------------ */
  function initReveals() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    items.forEach((el) => observer.observe(el));
  }

  function initParallax() {
    if (prefersReducedMotion) return;
    const hero = document.getElementById("home");
    const words = Array.from(document.querySelectorAll("[data-parallax]"));
    if (!hero || !words.length) return;

    let mouseX = 0;
    let mouseY = 0;
    let scrollY = 0;
    let ticking = false;

    function apply() {
      words.forEach((word) => {
        const factor = parseFloat(word.getAttribute("data-parallax")) || 0.1;
        const x = mouseX * factor * 85;
        const y = mouseY * factor * 60 - scrollY * factor * 0.4;
        word.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });
      ticking = false;
    }

    function tick() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(apply);
      }
    }

    hero.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      mouseX = (event.clientX - rect.left) / rect.width - 0.5;
      mouseY = (event.clientY - rect.top) / rect.height - 0.5;
      tick();
    });

    hero.addEventListener("pointerleave", () => {
      mouseX = 0;
      mouseY = 0;
      tick();
    });

    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY < window.innerHeight * 1.4) {
          scrollY = window.scrollY;
          tick();
        }
      },
      { passive: true }
    );
  }

  function initBackToTop() {
    const btn = document.getElementById("back-to-top");
    if (!btn) return;
    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initBrand();
    initManuscript();
    const submitModal = initSubmissionModal();
    const contactModal = initContactModal();
    const mobileDropdown = initMobileDropdown();

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (submitModal && submitModal.isOpen()) submitModal.close();
      else if (contactModal && contactModal.isOpen()) contactModal.close();
      else if (mobileDropdown && mobileDropdown.isOpen()) mobileDropdown.close();
    });

    initHeader();
    initReveals();
    initParallax();
    initBackToTop();
  });
})();
