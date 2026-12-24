# Shri Raghavendra Agro Exports — Website

Static B2B export website for **Shri Raghavendra Agro Exports** (registered proprietorship trade name: **Sri Raghavendra Agro Exports**, India), focused on bulk turmeric sourcing coordination through vetted domestic suppliers.

- **Architecture:** Pure static HTML5, CSS3, and vanilla JavaScript (no framework or build step)
- **Live Domain:** `https://ragroexports.com`
- **Repository:** `https://github.com/Faizu46/buisness-website`

---

## Project Structure

```text
.
├── index.html                      # Main editorial landing page
├── styles.css                      # Shared design system (Forest #173D2E, Gold #D4A64A, Ivory #F7F4EC)
├── script.js                       # Mobile nav, reveals, parallax, PDF dialog, async Web3Forms handler
├── favicon.svg                     # Brand monogram favicon
├── robots.txt                      # Search crawler directives (excludes /certificates/)
├── sitemap.xml                     # XML sitemap for main and product pages
├── vercel.json                     # Static security and caching headers
├── .vercelignore                   # Excludes unredacted certificates/ from public deployment
├── products/
│   ├── turmeric-fingers.html       # Dedicated product detail page
│   └── turmeric-powder.html        # Dedicated product detail page
├── certificates/                   # Local originals ONLY (excluded from Vercel deployment via .vercelignore)
│   ├── gst-certificate.pdf         # Verified Form GST REG-06 (unredacted original)
│   ├── iec-certificate.pdf         # Verified DGFT IEC certificate (unredacted original)
│   └── udyam-certificate.pdf       # Verified MSME Udyam registration (unredacted original)
└── assets/
    └── images/                     # Optimized editorial photography (see setup note below)
        ├── hero-turmeric.jpg
        ├── sourcing-editorial.jpg
        ├── product-fingers.jpg
        └── product-powder.jpg
```

---

## Local Preview

Because the site is pure static HTML/CSS/JS, no `npm install` or build step is required. Serve it over HTTP so that relative paths, PDF previews, and URL parameters work properly:

### Option A — Python 3
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000`.

### Option B — Node.js (`serve`)
```bash
npx serve .
```

### Option C — VS Code Live Server
Open the project folder in VS Code and click **Go Live** on `index.html`.

---

## Recommended Git Branch Workflow (Before Publishing)

To keep `main` and production untouched until you review and approve the changes:

```bash
git checkout -b renovation
git status
# Review files locally, copy editorial images, then test in a browser
git add .
git commit -m "Renovate brand design, compliance cards, Incoterms, SEO, and B2B form"
git push -u origin renovation
```

Vercel will automatically build a **Preview Deployment** URL for the `renovation` branch without modifying production (`ragroexports.com`). Merge to `main` only after final owner review.

---

## Vercel Deployment & Custom Domain Verification

1. **Framework Preset:** `Other` (static site)
2. **Build Command:** *(leave empty)*
3. **Output Directory:** `.` (repository root)
4. **Domain Checklist (`ragroexports.com`):**
   - Go to **Vercel Dashboard → Project → Settings → Domains**.
   - Confirm `ragroexports.com` (and `www.ragroexports.com` redirect if desired) shows **Valid Configuration** with active SSL certificate.
   - Verify DNS records match Vercel's recommendation (`A` record / `CNAME` record) at your registrar — **do not alter DNS unless required and approved**.

---

## Updating Compliance Certificates (Privacy-Safe)

Original unredacted PDFs are kept untouched in `certificates/` for private buyer KYC only and are **excluded from public Vercel deployments via `.vercelignore`** because they contain personal proprietor details (photo, home/registered address, personal email/phone, social category).

Currently verified registrations summarized on the site:
- **GST (Form REG-06):** `29BNWPY3344R1ZH` — Registered trade name `SRI RAGHAVENDRA AGRO EXPORTS` (effective `02 May 2026`, regular/ongoing)
- **IEC (DGFT):** `BNWPY3344R` (issued `14 May 2026`, annual DGFT update required)
- **Udyam (MSME):** `UDYAM-KR-03-0663668` — Registered trade name `SRI RAGHAVENDRA AGRO EXPORTS` (registered `21 Feb 2026`, Micro / Trading)

**Pending / Not Yet Obtained:**
- **FSSAI Licence** — pending issuance
- **Spices Board CRES** — not yet obtained

To publish any certificate publicly later:
1. Create a **redacted public copy** removing unnecessary personal details (photos, residential addresses, personal phone/email, social category, PAN line). Visually confirm the redacted PDF is accurate and legible.
2. Save the approved redacted copy inside a public folder such as `public-certificates/` (leaving the untouched original inside `certificates/`).
3. Update the corresponding card in `index.html` under `#certifications` with verified status, number, validity date, and preview/open/download controls pointing to `public-certificates/...`.

---

## Inquiry Form (Web3Forms) Configuration

- The form submits asynchronously to `https://api.web3forms.com/submit` using the existing public access key linked to `sales@ragroexports.com`.
- Web3Forms access keys are intentionally client-side (never put private API keys or SMTP passwords in frontend code).
- **Recommended Dashboard Hardening:**
  1. In your Web3Forms dashboard, add `ragroexports.com` (and your Vercel preview domain during testing) under **Allowed Domains**.
  2. Enable hCaptcha or Cloudflare Turnstile in Web3Forms if spam increases.
- If Web3Forms fails or times out, the form preserves all user entries and presents direct user-initiated **WhatsApp** (`+91 98864 37109`) and **`mailto:`** (`sales@ragroexports.com`) fallbacks.
