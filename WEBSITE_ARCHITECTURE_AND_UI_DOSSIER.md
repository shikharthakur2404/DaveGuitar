# Future Guitarist (@Futureguitarist) | Complete Product, UI & Architecture Dossier

**Project Root:** `/Users/shikharthakur/Downloads/DaveGuitar`  
**Owner & Artist:** Sh. Davinder Singh (`@Futureguitarist`, Guitar Faculty at Pracheen Kala Kendra, Sector 70, Mohali)  
**Target Geography:** Chandigarh Tricity (Mohali Sector 70, Chandigarh Sectors 34-44, Panchkula, Zirakpur) + Pan-India Online & Course Learners  
**Live Local URL:** `http://127.0.0.1:8787` | **Control Desk:** `http://127.0.0.1:8787/#admin` (passcode `7070`)

---

## 1. Core Idea: Why This Website Exists & Who It Is Made For

### Who It Serves
1. **Primary Creator / Vendor (Sh. Davinder Singh):**
   - Experienced Guitar Faculty at **Pracheen Kala Kendra** (Department of Music, Mohali), host of **Sector 70 Mohali house classes**, **1-on-1 private tuitions**, and **Zoom / Google Meet live classes**.
   - Creator of **Future Guitarist** (`youtube.com/@Futureguitarist`, `1.1K+` subscribers, `93` videos, `97.7K+` views) and earlier `Strings Duet` tabbed performances.
   - Needs a distraction-free, zero-tech-jargon Control Desk (`#admin`) he can operate from his phone or laptop to manage videos, themes, layouts, courses, open IST call windows, and incoming student leads.
2. **Audience Segments:**
   - **Tricity Parents & Local Beginners (Mohali / Chandigarh / Panchkula / Zirakpur):** Looking for a verified, disciplined offline teacher near Sector 70 / Pracheen Kala Kendra who handles posture, certification exams, and beginner acoustic foundations (available in both **English** and **ਪੰਜਾਬੀ**).
   - **YouTube Viewers Converting From Covers & Shorts (`97.7K+` views):** Fans of his viral anime/soundtrack fingerstyle (`Demon Slayer` 3.6K views, `Game of Thrones` 1.7K views) and Bollywood/Rock solos (`Hotel California`, `Sadda Haq`, `Gulabi Aankhen`, `Dil To Bachcha Hai Ji`) who want structured tabs, chords, or guided lessons.
   - **Pan-India Self-Paced Course Buyers:** Guitar learners across India purchasing `Beginner Guitar Foundation` (`₹999`) or `Advanced Fingerstyle & Electric Lead` (`₹1,999`), gated behind anti-piracy playback and hybrid live check-in perks.

### Strategic Thesis & Reverse-Engineered Conversion Funnel
Instead of dumping generic links or "AI template clutter", the site merges proven conversion mechanics from top global guitar platforms:
- **JustinGuitar Pattern (Free Trust Hook):** Lesson 1 of every course plays free without login or credit card so skeptical students sample Davinder's teaching clarity before paying.
- **Fender Play Pattern ("Find Your Guitar Path" Micro-Commitment):** Interactive 3-goal selector (`Starting from Zero`, `Bollywood & Fingerstyle`, `Rock Solos & Grade Exams`) removes beginner choice paralysis and routes users straight into a free lesson or trial booking.
- **Pickup Music Pattern (Pain-Point Cure & Direct Feedback Moat):** Emphasizes included practice tabs + direct WhatsApp doubt support + **Free Sec 70 / Zoom Check-In Classes** (`+1` for Beginner, `+2` for Advanced), creating a personal-coaching moat pirated Telegram clips can never replicate.
- **TrueFire Pattern (Categorized Library & Interactive Practice Tools):** Instant genre filtering (`Fingerstyle`, `Electric Solos`, `Bollywood`, `Anime & OST`), inline ASCII Guitar Tab drawer, 6-string Web Audio Guitar Tuner, and playable 7-chord SVG Fretboard Trainer.

---

## 2. Visual Design System & 6 Multi-Dimensional Themes

Themes live in `styles.css`, are exposed publicly via topbar swatches (`#publicThemeSwitch`), mobile pills (`#mobileThemeSwitch`), and inside `#admin` (`#themePicker`), and apply equally to **both the public site and `#admin` Control Desk** via shared CSS custom properties (`--bg`, `--bg-tint`, `--surface`, `--border`, `--border-strong`, `--text`, `--text-muted`, `--text-dim`, `--accent`, `--accent-hover`, `--btn-on-accent`, `--tab-color`, `--bg-atmosphere`, `--bg-size`, `--theme-display`, `--theme-sans`, `--card-radius`, `--btn-radius`, `--card-blur`, `--card-shadow`).

| Theme ID | Mood & Typography | Palette Tokens | Surface, Radius & Atmosphere |
| :--- | :--- | :--- | :--- |
| **`amber-studio`** *(Default)* | Dark acoustic studio; `Cormorant Garamond` serif display + `Plus Jakarta Sans` body | `--bg: #0c0c0f`<br>`--surface: #16161c`<br>`--accent: #dfa642`<br>`--text: #f3ede4` | Subtle warm brass overhead spotlight (`radial-gradient` at `72% 8%`), `16px` cards, `999px` pill buttons |
| **`warm-parchment`** | Daylight editorial cream; `Cormorant Garamond` + `Plus Jakarta Sans` | `--bg: #f6f1e7`<br>`--surface: #fcf9f3`<br>`--accent: #a45b17`<br>`--text: #1c1915` | Soft top-right bronze warmth, `10px` cards, `8px` buttons, light warm shadow (`0 2px 12px rgba(28,25,21,0.04)`) |
| **`midnight-stage`** | Dark frosted slate + champagne; `Cormorant Garamond` + `Space Grotesk` | `--bg: #080c14`<br>`--surface: rgba(18,26,43,0.78)`<br>`--accent: #e3b574`<br>`--text: #eef2f7` | Top center champagne stage glow, `blur(12px)` glass cards with inset top highlight, `14px` cards, `999px` buttons |
| **`gibson-sunburst`** | Vintage mahogany wood stage; `Cormorant Garamond` + `Plus Jakarta Sans` | `--bg: #0e0b0a`<br>`--surface: #1b1512`<br>`--accent: #e07a32`<br>`--text: #f5ece2` | Flame-copper radial glow (`78% 12%`), soft rounded `20px` cards, copper drop shadow |
| **`rosewood-forest`** | Daylight conservatory print sheet; `Cormorant Garamond` + `Plus Jakarta Sans` | `--bg: #f7f4ec`<br>`--surface: #ffffff`<br>`--accent: #255c42`<br>`--text: #1c1816` | Horizontal subtle staff-ledger hairlines (`40px` repeat) + crisp `4px` sharp corners & buttons, flat hairline borders |
| **`midnight-cobalt`** | Modern futuristic studio stage; `Syne` geometric display + `Space Grotesk` body | `--bg: #080d17`<br>`--surface: rgba(17,27,46,0.72)`<br>`--accent: #38bdf8`<br>`--text: #f1f5f9` | Electric cobalt/indigo glow + `48px` blueprint studio grid, translucent `blur(16px)` glass cards, `12px` cards, `10px` buttons |

### Typography & Responsive Sizing Guardrails
- **Global Base:** `18px` desktop (`Plus Jakarta Sans`), `16.5px` on viewports `<= 680px`, container width `--container: 1560px` (`width: min(1560px, calc(100% - 3rem))`), `overflow-x: clip` on `html` & `body`, `min-width: 0` on all grid columns (verified zero horizontal overflow at `390px` mobile).
- **Lining Numerals:** `.hero-proof-bar strong` (`1.55rem`, `700`) and `.tuner-peg strong` (`1.1rem`, `700`) explicitly use `var(--font-sans)` with `font-variant-numeric: lining-nums` so numbers (`1.1K+`, `93`, `97.7K+`, `6 · E` to `1 · e`) stay aligned and crisp rather than curly old-style serif figures.
- **Zero Status Dots / Technical Font Clutter:** Live call availability uses plain editorial copy instead of blinking green dots or monospace pills; `#admin` badges and controls render in generous `0.94rem` to `1.55rem` sizing without monospace jargon.

---

## 3. Complete Public UI Breakdown (`index.html`, `styles.css`, `app.js`)

### A. Sticky Glass Header & Mobile Drawer
- **Brand Wordmark:** Custom inline SVG guitar pick emblem (`22x22` in `--accent`) + `Davinder Singh` (`1.55rem` display) + `FUTURE GUITARIST`.
- **Navigation:** `Listen`, `Courses`, `Classes`, `Book Call`.
- **Theme Switcher:** 6 dual-tone circular swatches (`amber-studio`, `warm-parchment`, `midnight-stage`, `gibson-sunburst`, `rosewood-forest`, `midnight-cobalt`) persisted per visitor in `localStorage` (`stringsDuetVisitorTheme`).
- **Bilingual Toggle (`EN` / `ਪੰਜਾਬੀ`):** Translates navigation, hero headline/lead/Tricity callout, section headings, and CTAs while keeping button SVG icons intact via `<span class="btn-label">`.
- **Direct Channel Link:** `YouTube ->` (`https://www.youtube.com/@Futureguitarist`).

### B. Hero Section (`#heroSection`)
- **Eyebrow:** `SECTOR 70, MOHALI · PRACHEEN KALA KENDRA FACULTY · 97.7K+ VIEWS`
- **Headline (`clamp(3rem, 4.8vw, 4.85rem)`):** *"Where strings tell stories: lessons & covers."*
- **Tricity Callout Bar (`.tricity-pill`):** Left brass border highlighting Mohali Sec 70, Chandigarh Sec 34-44, Panchkula, Zirakpur + availability of studio guitars for trial sessions.
- **CTAs:** `Book a Trial Class` (calendar icon, scrolls to `#contact`) and `Watch Covers` (play icon, scrolls to `#listen`).
- **Proof Bar (`.hero-proof-bar`):** `1.1K+` YouTube Subscribers, `93` Guitar Covers, `97.7K+` Channel Views.
- **Hero Visual:** Local studio photography (`/assets/hero-studio.jpg`) with subtle accent drop glow and smooth hover zoom (`scale(1.028)`).

### C. Selected Performances & Practice Tools (`#listen`)
- **Filter Bar & Instant Search:** Real-time title search + 5 category filter pills matching the 15-video catalog (`All`, `Fingerstyle`, `Electric Solos`, `Bollywood`, `Anime & OST`).
- **Stage Player (`16:9`):** Lazy poster thumbnail + brass circular play button (`poster-play` with hover ring glow) that swaps cleanly into YouTube embed on click.
- **Playlist (`#playlist`):** Active item highlights in `--accent` with animated 3-bar CSS equalizer (`span.eq-bars`).
- **Inline Practice Drawers (`caption-actions`):**
  1. **Tab Drawer (`Show Tab Snippet`):** ASCII tablature + tuning metadata (`<pre class="tab-pre">`) + `"Learn this in class ->"` button that jumps to `#contact` and pre-fills the Goal input with the song title.
  2. **Acoustic 6-String Tuner (`Guitar Tuner`):** Zero-dependency Web Audio API synthesizer generating triangle + sine harmonic pluck decay for `6 · E` (`82.41 Hz`), `5 · A` (`110 Hz`), `4 · D` (`146.83 Hz`), `3 · G` (`196 Hz`), `2 · B` (`246.94 Hz`), `1 · e` (`329.63 Hz`) with 2.5s auto-repeat loop + `Stop Tone`.
  3. **Interactive SVG Chord Trainer (`Chord Trainer`):** 7 playable guitar chord diagrams (`Em`, `Am`, `C`, `G`, `D`, `F Barre`, `Bm`) rendered dynamically as `<svg viewBox="0 0 510 156">` with open (`○`) / muted (`×`) string markers, numbered finger circles (`1-4`), barre pill bar, and **Strum Chord** audio (`36ms` staggered 6-string Web Audio downstroke).

### D. Structured Guitar Courses & Anti-Piracy Modal (`#courses`, `#courseModal`)
- **Trust Strip:** Free Lesson 1 Preview, Includes Free Sec 70 / Zoom Check-In Class, Practice Tabs & Direct WhatsApp Support.
- **Interactive Path Finder (`#pathFinder`):** 3 goal pills (`Starting from Zero`, `Bollywood & Fingerstyle`, `Rock Solos & Grade Exams`) dynamically updating `#pathResultText` (`is-swapping` transition) + CTA opening the matching course or booking scheduler.
- **Course Grid (`#coursesGrid`):**
  - `Beginner Guitar Foundation` (`₹999`, 3 lessons, Lesson 1 free preview, `+ 1 Free Sec 70 / Zoom Class`)
  - `Advanced Fingerstyle & Electric Lead` (`₹1,999`, 3 lessons, Lesson 1 free preview, `+ 2 Free Sec 70 / Zoom Classes`)
- **Course Modal & Content Protection (`#courseModal`):**
  - Split player (`video-frame`) + scrollable curriculum (`#courseCurriculumList`) with play/lock SVG status indicators.
  - **Server-Side Redaction:** Unpurchased paid lessons have `videoFile` and `youtubeId` stripped cleanly by `redactCourseForPublic()` in `server.js`.
  - **Dual Checkout:**
    1. **Razorpay Orders + HMAC-SHA256 Verification** (`POST /api/courses/order` -> checkout -> `POST /api/courses/verify` -> immediate `DAV-XXXX` unlock).
    2. **Zero-Fee Direct UPI Deep Link + Access Code Redeem:** Generates `upi://pay` link if UPI ID is set, logs enrollment inquiry, and lets student redeem any issued `DAV-XXXX` code.
  - **Deterrence Layers:** Authenticated HTTP `206 Range` video streaming (`/api/courses/stream/:courseId/:lessonId`), `controlsList="nodownload noplaybackrate"`, `disablePictureInPicture`, disabled right-click, **2-device limit per code** (`x-device-id` / `deviceId`), and a drifting corner-to-corner `.video-watermark` displaying `<Student Name> · <DAV-XXXX> · Future Guitarist`.

### E. Experience & Classes (`#classes`)
- Side-by-side studio hand-technique photo (`/assets/fretboard-session.jpg`) + structured timeline cards:
  1. `Pracheen Kala Kendra` (`Dept. of Music · Mohali` | Guitar Faculty)
  2. `House Guitar Classes` (`Sector 70, Mohali · In-Person` | Home Studio Batches & Individual Slots)
  3. `Private 1-on-1 & Online Classes` (`Mohali · Zoom & Google Meet` | In-Person or Live Video Sessions)

### F. Live IST Call & Class Scheduler (`#contact`)
- **Availability Engine (`Asia/Kolkata`):** Reads `weeklyHours` (0-6) and `slotStepMinutes` (`30`) to compute open 7-day rolling slots (`#dayStrip` + `#slotGrid`), hiding past times on today's date (`istNow.totalMinutes + 15`) and showing Davinder's live/next IST window (`#liveStatus`).
- **4 Session Types:** `15-Min Call` (`15 min`), `House Class · Sec 70` (`30 min`), `Online · Zoom / Meet` (`45 min`, reveals Google Meet / Zoom selector), `Private Tuition` (`45 min`, reveals platform selector).
- **Direct Actions:** One-tap `Call Davinder Now` (`tel:`) + `WhatsApp Now` (`wa.me/`) when phone number is configured, plus **Google Calendar link**, downloadable **`.ics` invite**, and pre-filled **WhatsApp summary** upon submission.

### G. Ambient Stage Particles, Motion & Floating Studio Dock (`#studioParticles`, `#studioDock`)
- **Canvas Particles (`#studioParticles`):** Fixed full-viewport `60fps` `requestAnimationFrame` canvas rendering 34 gentle falling/drifting motes tinted to warm cream (`240, 232, 220`) on dark themes and subtle warm brown (`120, 82, 42`) on light themes (`FX On/Off` toggle in dock + auto-hidden under `prefers-reduced-motion: reduce`).
- **Animations (`styles.css` & `app.js`):** Staged Hero fade-up (`studioFadeUp` + `heroVisualIn`), `IntersectionObserver` section/card reveals (`.reveal-el` with staggered `--reveal-delay`), tactile press feedback (`scale(0.97)`), hover shadows, `modalPop` dialog entrance, and active track equalizer bars.
- **Floating Frosted Studio Command Dock (`#studioDock`):** Fixed glass pill (`backdrop-filter: blur(22px)`) with glowing top frost crest (`.dock-frost-crest`), corner shimmer gradients, magnifying-glass live autocomplete across all **15 covers**, **7 chords**, **2 courses**, and **booking**, quick jump pills (`Chords`, `Tuner`, `Courses`, `Book Call`), `FX On` switch, and animated 3-bar wave submit button. Auto-hides on `#admin`.

---

## 4. Davinder's Studio Control Desk (`#admin` Route)

Designed in plain non-technical language (`STUDIO CONTROL`, `Online & Live`, `Saved & Live`) with `Passcode Gate` (`ADMIN_PASSCODE`, default `7070`, HMAC-signed session bearer token stored in `sessionStorage`) and 7 tabs:
1. **Theme & 9 Layouts (`appearance`):** Pick any of the **6 Theme Presets** (with dual-dot palette previews), switch across **9 responsive structural layouts** (`studio-split`, `teacher-first`, `booking-forward`, `editorial-grid`, `cinema-stage`, `minimal-dossier`, `acoustic-reversed`, `tricity-hub`, `compact-studio`), reorder/hide sections (`sectionsManager`), and toggle hero photo, Tricity bar, or tab drawer (`blocksManager`).
2. **Custom Look (`ai-studio`, 4-Use Quota):** Plain-English prompt box + 3 starter presets calling server-side Gemini (`gemini-4-hydrogen`, `GEMINI_API_KEY` env var or private server store) to apply custom color palettes/font pairings/layouts with free history restore (`aiHistoryList`) and reset button (`resetAiDesignBtn`). API key UI was intentionally omitted from `#admin` to keep the desk non-technical.
3. **Courses (`courses`):** Upload private lesson videos (`POST /api/admin/upload-video`, MP4/WebM/MOV/M4V up to `250 MB` with live XHR progress bar) or link unlisted YouTube videos, create/delete courses, edit pricing, view `Sales Summary` (Paid Orders, Total Revenue `₹`, Active Access Codes), configure Razorpay keys or direct UPI ID, generate/revoke `DAV-XXXX` unlock codes (capped at 2 devices), and approve pending manual enrollments.
4. **Videos (`videos`):** Add/remove YouTube covers, Shorts links, categories, durations, and optional ASCII tabs.
5. **Classes (`classes`):** Add/remove Pracheen Kala Kendra, Sector 70 studio batch, and private tuition entries.
6. **Hours & Profile (`hours`):** Edit phone/WhatsApp number, location line, Tricity text, hero headline, and Mon-Sun IST start/end call windows.
7. **Inbox (`inbox`):** Review and delete incoming student trial call & class booking inquiries.

Total inline SVG icon count rendered across the app: `33` (`svg.ui-ico` and `svg.brand-mark`).

---

## 5. Technical Stack, Backend Endpoints & Deployment (`server.js`)

Zero-dependency Node.js backend (`>=20.0.0`, tested on Node `v24.10.0`) with JSON file persistence (`DATA_DIR/siteData.json`), private secrets (`DATA_DIR/secrets.json`, gitignored), private uploaded videos (`DATA_DIR/course_videos/`), and live SSE synchronization (`/api/live-stream`).

### Implemented Routes (`server.js`)
| Method & Path | Purpose |
| :--- | :--- |
| `GET /api/health` | Health check (`ok: true`, `mode: "node-json-sse"`, `model: "gemini-4-hydrogen"`) |
| `GET /api/site` | Public site state with paid lesson URLs redacted via `toPublicSite()` |
| `GET /api/live-stream` | Server-Sent Events stream pushing admin edits live to visitors |
| `POST /api/auth` | Validates `ADMIN_PASSCODE` and issues 12h HMAC token |
| `GET /api/admin/site` | Authenticated full store + key configuration status flags |
| `POST /api/site` | Authenticated live update of theme, layout, section order, videos, classes, hours, UPI/profile |
| `POST /api/admin/razorpay-keys` | Stores or clears Razorpay Key ID / Secret in `secrets.json` |
| `POST /api/admin/gemini-key` | Backend endpoint for storing/clearing Gemini key in `secrets.json` |
| `POST /api/ai/design`, `POST /api/ai/restore` | Executes 4-prompt Gemini design transform & restores saved presets |
| `POST /api/admin/upload-video` | Authenticated raw stream upload (`<= 250 MB` `.mp4/.webm/.mov/.m4v`) to `course_videos/` |
| `POST /api/admin/courses/save` | Saves courses/lessons and unlinks orphaned video files automatically |
| `POST /api/admin/course-code`, `DELETE /api/admin/course-code/:code` | Generates (`DAV-XXXX`, `maxDevices: 2`) or revokes student access codes |
| `DELETE /api/admin/course-enrollment/:id` | Deletes enrollment inquiry record |
| `POST /api/courses/enroll` | Saves UPI / manual cash enrollment lead |
| `POST /api/courses/order`, `POST /api/courses/verify` | Creates Razorpay order (`api.razorpay.com/v1/orders`) and verifies HMAC-SHA256 payment signature |
| `POST /api/courses/redeem` | Redeems `DAV-XXXX` code, enforces 2-device limit, returns signed course token |
| `GET /api/courses/:id` | Returns unlocked curriculum if token verified or redacted list if locked |
| `GET /api/courses/stream/:courseId/:lessonId` | Streams uploaded course videos via authenticated HTTP `206 Partial Content` byte-ranges |
| `POST /api/inquiries`, `DELETE /api/inquiries/:id` | Creates or deletes student IST slot booking inquiries |
| `GET /robots.txt`, `GET /sitemap.xml` | Dynamic crawler directives and XML sitemap using request Host/Proto |

### Hosting & SEO Readiness
- **SEO Files:** Dynamic `/robots.txt`, `/sitemap.xml`, Open Graph / Twitter metadata, `geo.region: IN-PB`, and Schema.org `MusicSchool` + `Course` JSON-LD in `index.html`.
- **Cloud Configs:** Pre-configured in `render.yaml` (`plan: free`, `future-guitarist`), `fly.toml` (`bom` Mumbai region, `/data` persistent volume `future_guitarist_data`), and `Dockerfile` (`node:22-alpine`).
- **Video Hosting Scaling Path:** MVP local/Fly disk streaming works free for early students; **Bunny.net Stream** (`$1/mo` min, `$0.01/GB` storage, `$0.03/GB` India/Asia delivery, free MediaCage token auth) is recommended once active monthly course traffic scales past ~20-50 learners.
