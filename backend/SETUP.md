# Google Forms + Email OTP + Google Drive Setup Guide

Complete beginner-friendly instructions to connect your **GECW Magazine Content Call 2026–27** website to:
1. **Google Forms** (backend response storage + optional linked Google Sheet)
2. **Google Drive** (Creative Work files & Student Photographs)
3. **3-Digit Email OTP Verification** (using Google Apps Script `MailApp` + `CacheService`)

---

## Step 1 — Build the Google Form

1. Go to [forms.google.com](https://forms.google.com) and create a **Blank form**.
2. Title it: `GECW Magazine Content Call 2026-27`.
3. Add these **13 questions** using the **exact question titles** below:

| # | Exact Question Title | Google Form Type | Options (if Dropdown) | Required in Google Form? |
| --- | --- | --- | --- | --- |
| 1 | `Name` | Short answer | — | Optional* |
| 2 | `Semester` | Dropdown | `S2`, `S4`, `S6`, `S8` | Optional* |
| 3 | `Branch` | Dropdown | `CSE`, `ECE`, `EEE`, `MECH`, `CEE` | Optional* |
| 4 | `Email Address` | Short answer | — | Optional* |
| 5 | `Category of Creative Work` | Dropdown | `Story`, `Poem`, `Article`, `Essay`, `Memoir`, `Anecdote`, `Technical Content`, `Drawing`, `Other` | Optional* |
| 6 | `What kind of creative work are you submitting?` | Short answer | — | **NOT Required** |
| 7 | `Which type of artwork is this?` | Dropdown | `Digital Art`, `Pencil Drawing`, `Painting`, `Other` | **NOT Required** |
| 8 | `Title of Your Work` | Short answer | — | Optional* |
| 9 | `Submission Method` | Short answer | — | Optional* |
| 10 | `Creative Work (Text)` | Paragraph | — | **NOT Required** |
| 11 | `Creative Work File URL` | Short answer | — | **NOT Required** |
| 12 | `Author's Note` | Paragraph | — | **NOT Required** |
| 13 | `Student Photograph URL` | Short answer | — | Optional* |

> **Important**: Keep #6, #7, #10, #11, #12 **NOT Required** in Google Forms (because branching fields are only filled for matching categories). Your website and Apps Script already enforce required validation!

4. **Google Form Settings** (click the **Settings** tab at the top):
   - **Responses → Collect email addresses**: **Do not collect** *(your website already collects and OTP-verifies the email into Question #4)*.
   - **Responses → Limit to 1 response**: **OFF** *(allows a student to submit multiple entries)*.
   - **Responses → Allow response editing**: **OFF**.
   - **Requires sign in**: **OFF** *(do not restrict to any domain)*.
5. **Link to Google Sheets** *(optional, recommended)*:
   - Open the **Responses** tab → click **Link to Sheets** → **Create a new spreadsheet**.
6. Copy the **Form ID** from the browser URL:
   ```text
   https://docs.google.com/forms/d/YOUR_FORM_ID_HERE/edit
   ```

---

## Step 2 — Create Two Google Drive Folders

1. Go to [drive.google.com](https://drive.google.com).
2. Create a folder named **`GECW MAGAZINE SUBMISSIONS`**.
3. Inside it, create two subfolders:
   - **`Creative Works`**
   - **`Student Photos`**
4. Open **`Creative Works`** and copy its **Folder ID** from the URL (`/drive/folders/FOLDER_ID`).
5. Open **`Student Photos`** and copy its **Folder ID** from the URL.

*(Keep both folders private to your magazine account — students do NOT need folder access.)*

---

## Step 3 — Set Up Google Apps Script (Backend + Email OTP)

1. Go to [script.google.com](https://script.google.com) → click **New project** (or inside your Google Form click **⋮ → Script editor**).
2. Delete any starter code in `Code.gs`.
3. Open [`backend/Code.gs`](./Code.gs), copy everything, and paste it into `Code.gs`.
4. Replace the three IDs near the top of `Code.gs`:
   ```javascript
   FORM_ID: "YOUR_FORM_ID_HERE",
   WORK_FOLDER_ID: "YOUR_CREATIVE_WORKS_FOLDER_ID_HERE",
   PHOTO_FOLDER_ID: "YOUR_STUDENT_PHOTOS_FOLDER_ID_HERE",
   ```
5. Click **Save** (`Ctrl+S`) and name the project `GECW Magazine Backend`.

---

## Step 4 — Deploy as a Web App (Required for OTP & Submissions)

1. Click **Deploy → New deployment**.
2. Click the gear icon next to *Select type* → choose **Web app**.
3. Set:
   - **Description**: `GECW Magazine Content Call`
   - **Execute as**: **Me** *(this is what allows `MailApp` to send 3-digit OTP emails from your Gmail, and `DriveApp`/`FormApp` to save files & responses)*
   - **Who has access**: **Anyone** *(so students can submit without signing into Google)*
4. Click **Deploy**.
5. Click **Authorize access** → choose your Google account → grant permissions for Gmail (`MailApp`), Drive (`DriveApp`), and Forms (`FormApp`). *(If Google shows "This app isn't verified", click **Advanced → Go to GECW Magazine Backend (unsafe) → Allow**.)*
6. Copy the **Web app URL** ending in **`/exec`**.

---

## Step 5 — Connect Apps Script to Your Website

1. Open [`js/config.js`](../js/config.js).
2. Paste your `/exec` URL into `SUBMISSION_API_URL`:
   ```javascript
   const SUBMISSION_API_URL = "https://script.google.com/macros/s/AKfycb.../exec";
   ```
3. Commit and push to GitHub Pages.

*(Whenever you edit `Code.gs` later, go to **Deploy → Manage deployments → Edit → New version → Deploy** so the same `/exec` URL runs your updated code.)*

---

## Step 6 — Test Both Email OTP and Real Submission

1. Open your `/exec` URL in a browser tab — confirm it shows `{"ok":true,"service":"GECW Magazine Content Call 2026-27 Backend (OTP + Google Form)"}`.
2. Open your website → click **SUBMIT YOUR WORK** → verify the **Demo Mode** notice is gone.
3. Type your email → click **GET CODE** → check your Inbox (or Spam) for the 3-digit code → type it into the 3 digit boxes and click **VERIFY CODE** → confirm the green **`✓ Verified`** badge appears.
4. Select a category (test both `Poem` and `Drawing`), attach a file/text and your photo, and click **SUBMIT**.
5. Confirm **`SUBMISSION RECEIVED.`** appears, the entry shows in **Google Forms → Responses** (and linked Sheet), and the uploaded files appear in your Drive folders.

---

## Important Limitations

1. **Gmail Daily Quota (`MailApp`)**: Free `@gmail.com` accounts can send **100 emails per day** (Google Workspace accounts get ~1,500/day). If more than 100 OTPs are requested in one day on a personal Gmail, `MailApp` stops until the quota resets.
2. **3-Digit OTP Lockout**: A 3-digit code (`100–999`) has 900 combinations, so `Code.gs` locks the code after **5 wrong attempts** and throttles resends to **25 seconds**.
3. **Spam / Promotions Folder**: Emails sent by personal `@gmail.com` scripts sometimes land in Spam.
4. **File Upload Cap**: `UPLOAD_CONFIG` / `MAX_FILE_BYTES` limits each upload to **8 MB** for reliable browser-to-Apps-Script `POST` transfer.
5. **Multiple Entries**: With `Limit to 1 response` **OFF**, students can submit multiple entries using **SUBMIT ANOTHER ENTRY** (the verified token stays valid for 1 hour).
