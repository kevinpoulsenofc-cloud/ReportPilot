# ReportPilot

A personal, offline case organizer for social media reports. No login, no account, no server — all data stays on your own device.

> **Important:** ReportPilot does **not** submit reports by itself. It does not do mass reporting, it does not bypass CAPTCHAs, and it cannot remove or ban any account. It is a place to organize your cases, keep evidence, draft complaint text, and track progress. You submit every report yourself, on the platform's official page, with true information. Whether an account stays or goes is the platform's decision.

## Features

- **Dashboard:** total cases by category and status, recent and high-priority cases, follow-ups, monthly stats.
- **12 platforms:** Facebook, Instagram, TikTok, YouTube, X, Telegram, WhatsApp, Snapchat, Reddit, Pinterest, LinkedIn, Other — each with its own dashboard, categories, official reporting links and guidance.
- **Case form:** 21 fields — platform, category, username, URL, date/time, description, priority, status, confirmation number.
- **Evidence Center:** upload photo/video files with SHA-256 hashes (duplicates are detected), preview, URL evidence, evidence list export.
- **Quality score (0–100):** shows how complete a case is (category, URL, description, evidence, date, policy). The score only measures completeness — it does not predict the platform's decision.
- **Report generator:** drafts complaint text in 6 languages (Bengali, English, German, French, Spanish, Japanese) and 5 formats (short, detailed, formal, follow-up, appeal), using only the true information you entered. Copy it and submit it yourself.
- **Submission tracker:** full timeline of status changes, submission dates and confirmation numbers.
- **Follow-up center:** follow-up dates, notes, platform replies, appeal deadlines.
- **Analytics:** calculated from your real records only. An account is counted as removed only from a result you verified yourself.
- **Backup:** JSON export of all cases, export of selected cases, CSV summary, Import (with preview and duplicate-ID detection).
- **Settings:** Bengali/English language, light/dark theme, delete-all-data option.

## Use it

Just open `index.html` in any modern browser — no build step, no server. It also ships as an Android app (the same web app wrapped in a WebView); APK releases are published under [Releases](../../releases).

## Data & backup — please read

- All reports stay **on this device**; nothing is sent to any server.
- Uninstalling the app or clearing its data **deletes everything** — take regular JSON backups from Backup & Restore (saved to `Downloads/ReportPilot/`). Evidence file bytes are not inside the backup JSON — download each evidence file separately from the Evidence Center.
- This version has no login, so anyone holding the phone can see the reports — **keep your phone locked**.
- Local storage is not an encrypted vault; do not store highly sensitive information in it.

## Privacy

No accounts, no tracking, no analytics, no network requests. Your data never leaves your device.

## License

MIT — see [LICENSE](LICENSE).
