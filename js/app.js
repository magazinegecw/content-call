/* ==========================================================================
   GEC WAYANAD MAGAZINE — CONTENT CALL 2026–27
   Application Script (Vanilla JS, zero dependencies, GitHub Pages ready)
   ========================================================================== */

(function () {
  "use strict";

  const config = window.SITE_CONFIG || {};
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isValidUrl(url) {
    if (!url || typeof url !== "string") return false;
    return /^(https?:\/\/|mailto:|tel:)/i.test(url.trim());
  }

  function isApiConfigured() {
    const url = (config.SUBMISSION_API_URL || "").trim();
    return /^https?:\/\//i.test(url);
  }

  function lockBody(locked) {
    document.body.classList.toggle("modal-open", locked);
  }

  /* ------------------------------------------------------------------------
     1. Brand Asset, Dynamic Year & Optional Institutional Footer Links
     ------------------------------------------------------------------------ */
  function initBrand() {
    const emblem = document.getElementById("brand-emblem");
    if (emblem && config.LOGO_SRC) {
      emblem.src = config.LOGO_SRC;
    }

    const yearEl = document.getElementById("copyright-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    const extraWrap = document.getElementById("footer-extra-links");
    if (!extraWrap) return;

    const links = [];
    if (isValidUrl(config.COLLEGE_WEBSITE)) {
      links.push({ label: "College Website", href: config.COLLEGE_WEBSITE });
    }
    if (Array.isArray(config.SOCIAL_LINKS)) {
      config.SOCIAL_LINKS.forEach((item) => {
        if (item && item.label && isValidUrl(item.href)) {
          links.push(item);
        }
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
     2. Shared Modal Controller (supports both Contact & Submission modals)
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
      const anyOtherOpen = document.querySelector(".modal-overlay.is-open");
      if (!anyOtherOpen) lockBody(false);

      closeTimer = window.setTimeout(() => {
        modalEl.hidden = true;
        if (lastFocused && typeof lastFocused.focus === "function") {
          lastFocused.focus();
        }
      }, 260);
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
     3. Render Minimal Bilingual Literary Contents Index
     ------------------------------------------------------------------------ */
  function renderLiteraryIndex(onSelectCategory) {
    const list = document.getElementById("literary-index");
    if (!list || !Array.isArray(config.SUBMISSION_CATEGORIES)) return;

    list.innerHTML = config.SUBMISSION_CATEGORIES.map((item) => {
      const value = item.value || item.title;
      return `
        <li class="index-row">
          <button
            type="button"
            class="index-row-btn"
            data-category-trigger="${escapeHtml(value)}"
            aria-label="Submit ${escapeHtml(item.title)}"
          >
            <span class="index-num">${escapeHtml(item.number)}</span>
            <span class="index-ml" lang="ml">${escapeHtml(item.ml)}</span>
            <span class="index-en">${escapeHtml(item.title)}</span>
            <span class="index-arrow" aria-hidden="true">↗</span>
          </button>
        </li>
      `;
    }).join("");

    list.querySelectorAll("[data-category-trigger]").forEach((btn) => {
      btn.addEventListener("click", () => {
        onSelectCategory(btn.getAttribute("data-category-trigger"));
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Custom Submission Form Modal (3-step, Apps Script ready + Demo Mode)
     ------------------------------------------------------------------------ */
  function initSubmissionModal() {
    const modal = document.getElementById("submit-modal");
    if (!modal) return null;

    const controller = createModalController(modal);
    const demoBanner = document.getElementById("demo-banner");
    const stepper = document.getElementById("form-stepper");
    const form = document.getElementById("submission-form");
    const alertBox = document.getElementById("form-alert");
    const prevBtn = document.getElementById("form-prev");
    const nextBtn = document.getElementById("form-next");
    const submitBtn = document.getElementById("form-submit-btn");
    const submitLabel = submitBtn.querySelector(".submit-btn-label");
    const submitArrow = submitBtn.querySelector(".btn-arrow");
    const submitSpinner = submitBtn.querySelector(".btn-spinner");
    const reviewSummary = document.getElementById("review-summary");
    const successView = document.getElementById("submit-success");
    const successBadge = document.getElementById("success-badge");
    const successTitle = document.getElementById("success-title");
    const successCopy = document.getElementById("success-copy");
    const anotherBtn = document.getElementById("submit-another");

    const fields = Array.isArray(config.FORM_FIELDS) ? config.FORM_FIELDS : [];
    const step1Wrap = document.getElementById("form-fields-step-1");
    const step2Wrap = document.getElementById("form-fields-step-2");
    const stepPanels = Array.from(form.querySelectorAll("[data-form-step]"));
    const stepIndicators = Array.from(stepper.querySelectorAll("[data-step-indicator]"));

    const liveMode = isApiConfigured();
    if (demoBanner) demoBanner.hidden = liveMode;

    let currentStep = 1;
    let isSubmitting = false;

    function buildFieldHtml(field) {
      const id = `field-${field.name}`;
      const widthClass = field.width === "full" ? "form-field--full" : "";
      const reqMark = field.required ? `<span class="form-req" aria-hidden="true">*</span>` : "";
      const requiredAttr = field.required ? "required" : "";
      const autocompleteAttr = field.autocomplete ? `autocomplete="${escapeHtml(field.autocomplete)}"` : "";
      const placeholderAttr = field.placeholder ? `placeholder="${escapeHtml(field.placeholder)}"` : "";
      let controlHtml = "";

      if (field.type === "select") {
        let options = [];
        if (field.optionsFrom === "SUBMISSION_CATEGORIES" && Array.isArray(config.SUBMISSION_CATEGORIES)) {
          options = config.SUBMISSION_CATEGORIES.map((c) => ({
            value: c.value || c.title,
            label: `${c.ml} — ${c.title}`
          }));
        } else if (Array.isArray(field.options)) {
          options = field.options.map((opt) =>
            typeof opt === "string" ? { value: opt, label: opt } : opt
          );
        }

        const optionsHtml = options
          .map((opt) => `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`)
          .join("");

        controlHtml = `
          <select id="${escapeHtml(id)}" name="${escapeHtml(field.name)}" class="form-control" ${requiredAttr}>
            <option value="">${escapeHtml(field.placeholder || "Select an option")}</option>
            ${optionsHtml}
          </select>`;
      } else if (field.type === "textarea") {
        controlHtml = `
          <textarea
            id="${escapeHtml(id)}"
            name="${escapeHtml(field.name)}"
            class="form-control"
            rows="${Number(field.rows) || 4}"
            ${placeholderAttr}
            ${requiredAttr}
          ></textarea>`;
      } else {
        controlHtml = `
          <input
            id="${escapeHtml(id)}"
            name="${escapeHtml(field.name)}"
            type="${escapeHtml(field.type || "text")}"
            class="form-control"
            ${placeholderAttr}
            ${autocompleteAttr}
            ${requiredAttr}
          />`;
      }

      return `
        <div class="form-field ${widthClass}">
          <label class="form-label" for="${escapeHtml(id)}">${escapeHtml(field.label)}${reqMark}</label>
          ${controlHtml}
          <span class="field-error" id="err-${escapeHtml(field.name)}" aria-live="polite"></span>
        </div>
      `;
    }

    if (step1Wrap) {
      step1Wrap.innerHTML = fields.filter((f) => f.step === 1).map(buildFieldHtml).join("");
    }
    if (step2Wrap) {
      step2Wrap.innerHTML = fields.filter((f) => f.step === 2).map(buildFieldHtml).join("");
    }

    function clearAlert() {
      if (alertBox) {
        alertBox.textContent = "";
        alertBox.hidden = true;
      }
    }

    function showAlert(msg) {
      if (alertBox) {
        alertBox.textContent = msg;
        alertBox.hidden = false;
      }
    }

    function clearFieldError(name) {
      const input = form.elements[name];
      const errEl = document.getElementById(`err-${name}`);
      if (input) input.classList.remove("is-invalid");
      if (errEl) errEl.textContent = "";
    }

    fields.forEach((field) => {
      const el = form.elements[field.name];
      if (!el) return;
      el.addEventListener("input", () => clearFieldError(field.name));
      el.addEventListener("change", () => clearFieldError(field.name));
    });

    function validateStep(stepNum) {
      clearAlert();
      let valid = true;
      let firstInvalid = null;

      fields
        .filter((f) => f.step === stepNum)
        .forEach((field) => {
          const el = form.elements[field.name];
          const errEl = document.getElementById(`err-${field.name}`);
          if (!el) return;

          const value = String(el.value || "").trim();
          let message = "";

          if (field.required && !value) {
            message = `Please enter ${field.label.toLowerCase()}.`;
          } else if (value && field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            message = "Please enter a valid email address.";
          }

          if (message) {
            valid = false;
            el.classList.add("is-invalid");
            if (errEl) errEl.textContent = message;
            if (!firstInvalid) firstInvalid = el;
          } else {
            el.classList.remove("is-invalid");
            if (errEl) errEl.textContent = "";
          }
        });

      if (firstInvalid) firstInvalid.focus();
      return valid;
    }

    function collectPayload() {
      const data = {};
      fields.forEach((field) => {
        const el = form.elements[field.name];
        data[field.name] = el ? String(el.value || "").trim() : "";
      });
      data.submittedAt = new Date().toISOString();
      data.source = "GEC Wayanad Magazine Content Call 2026-27";
      return data;
    }

    function renderReview() {
      if (!reviewSummary) return;
      const values = collectPayload();
      const populated = fields.filter((f) => Boolean(values[f.name]));

      if (!populated.length) {
        reviewSummary.innerHTML = `
          <div class="review-item review-item--full">
            <dt>Summary</dt>
            <dd>No details entered yet.</dd>
          </div>`;
        return;
      }

      reviewSummary.innerHTML = populated
        .map((field) => {
          const full = field.width === "full" || field.type === "textarea";
          return `
            <div class="review-item ${full ? "review-item--full" : ""}">
              <dt>${escapeHtml(field.label)}</dt>
              <dd>${escapeHtml(values[field.name])}</dd>
            </div>
          `;
        })
        .join("");
    }

    function goToStep(stepNum) {
      currentStep = stepNum;
      clearAlert();

      stepPanels.forEach((panel) => {
        const num = Number(panel.getAttribute("data-form-step"));
        const active = num === stepNum;
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
      });

      stepIndicators.forEach((ind) => {
        const num = Number(ind.getAttribute("data-step-indicator"));
        ind.classList.toggle("is-active", num === stepNum);
        ind.classList.toggle("is-complete", num < stepNum);
      });

      if (stepNum === 3) renderReview();

      prevBtn.hidden = stepNum === 1;
      nextBtn.hidden = stepNum === 3;
      submitBtn.hidden = stepNum !== 3;
    }

    function setLoading(loading) {
      isSubmitting = loading;
      submitBtn.disabled = loading;
      prevBtn.disabled = loading;
      if (submitLabel) {
        submitLabel.textContent = loading ? "SENDING..." : "SUBMIT TO MAGAZINE";
      }
      if (submitArrow) submitArrow.hidden = loading;
      if (submitSpinner) submitSpinner.hidden = !loading;
    }

    function showSuccess(demo) {
      form.hidden = true;
      stepper.hidden = true;
      if (demoBanner) demoBanner.hidden = true;

      if (demo) {
        successBadge.textContent = "DEMO PREVIEW";
        successTitle.textContent = "SUBMISSION PREVIEW COMPLETE.";
        successCopy.textContent =
          "Demo mode is active — no data was sent. Add your Apps Script Web App URL to SUBMISSION_API_URL in js/config.js to go live.";
      } else {
        successBadge.textContent = "RECEIVED";
        successTitle.textContent = "SUBMISSION RECEIVED.";
        successCopy.textContent = "Thank you for adding your voice to the magazine.";
      }
      successView.hidden = false;
    }

    function resetForm() {
      form.reset();
      fields.forEach((f) => clearFieldError(f.name));
      clearAlert();
      setLoading(false);
      successView.hidden = true;
      form.hidden = false;
      stepper.hidden = false;
      if (demoBanner) demoBanner.hidden = liveMode;
      goToStep(1);
    }

    prevBtn.addEventListener("click", () => {
      if (currentStep > 1 && !isSubmitting) goToStep(currentStep - 1);
    });

    nextBtn.addEventListener("click", () => {
      if (validateStep(currentStep)) {
        goToStep(currentStep + 1);
      }
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      if (currentStep < 3) {
        if (validateStep(currentStep)) goToStep(currentStep + 1);
        return;
      }

      if (!validateStep(1)) {
        goToStep(1);
        return;
      }
      if (!validateStep(2)) {
        goToStep(2);
        return;
      }

      const payload = collectPayload();
      clearAlert();
      setLoading(true);

      // DEMO MODE when SUBMISSION_API_URL is empty
      if (!isApiConfigured()) {
        window.setTimeout(() => {
          setLoading(false);
          showSuccess(true);
        }, 650);
        return;
      }

      // LIVE MODE: POST JSON to Google Apps Script Web App
      try {
        const response = await fetch(config.SUBMISSION_API_URL.trim(), {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`Request failed (${response.status})`);
        }

        const text = await response.text();
        if (text) {
          try {
            const parsed = JSON.parse(text);
            if (parsed && parsed.ok === false) {
              throw new Error(parsed.error || "Submission could not be saved.");
            }
          } catch (parseErr) {
            // Non-JSON 2xx responses from simple Apps Script endpoints are allowed
            if (parseErr instanceof SyntaxError) {
              // ignore JSON parse error for plain-text OK responses
            } else {
              throw parseErr;
            }
          }
        }

        setLoading(false);
        showSuccess(false);
      } catch (err) {
        setLoading(false);
        showAlert(
          "Could not submit right now. Please check your connection and try again."
        );
      }
    });

    anotherBtn.addEventListener("click", resetForm);

    modal.querySelectorAll("[data-close-submit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        controller.close();
        if (!successView.hidden) {
          window.setTimeout(resetForm, 280);
        }
      });
    });

    function openWithCategory(categoryValue) {
      if (!successView.hidden) resetForm();
      if (categoryValue && form.elements.category) {
        form.elements.category.value = categoryValue;
        clearFieldError("category");
      }
      goToStep(currentStep === 3 ? 2 : currentStep);
      controller.open();
    }

    document.querySelectorAll("[data-open-submit]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        if (!successView.hidden) resetForm();
        controller.open();
      });
    });

    return {
      openWithCategory,
      close: controller.close,
      isOpen: controller.isOpen
    };
  }

  /* ------------------------------------------------------------------------
     5. Contact Magazine Team Modal
     ------------------------------------------------------------------------ */
  function initContactModal() {
    const modal = document.getElementById("contact-modal");
    const list = document.getElementById("modal-contacts");
    if (!modal || !list) return null;

    const controller = createModalController(modal);
    const contacts = Array.isArray(config.CONTACTS) ? config.CONTACTS : [];

    list.innerHTML = contacts
      .map((person) => {
        const hasLink = isValidUrl(person.href);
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
          : `<span class="contact-btn contact-btn--disabled" aria-disabled="true" title="Contact link to be added in js/config.js">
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
     6. Header Scroll State & Active Nav Highlight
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

  /* ------------------------------------------------------------------------
     7. Compact Mobile Dropdown Sheet (ONLY HOME & CONTACT)
     ------------------------------------------------------------------------ */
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
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      if (expanded) close();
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
     8. Scroll Reveals & Ambient Hero Parallax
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
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initBrand();
    const submitModal = initSubmissionModal();
    const contactModal = initContactModal();
    const mobileDropdown = initMobileDropdown();

    renderLiteraryIndex((categoryValue) => {
      if (submitModal) submitModal.openWithCategory(categoryValue);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (submitModal && submitModal.isOpen()) submitModal.close();
      if (contactModal && contactModal.isOpen()) contactModal.close();
      if (mobileDropdown && mobileDropdown.isOpen()) mobileDropdown.close();
    });

    initHeader();
    initReveals();
    initParallax();
    initBackToTop();
  });
})();
