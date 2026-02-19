# Apartment Monitor - Project Plan

> **Last Updated:** 2026-02-17
> **Status:** ✅ Implementation Complete - Ready for Setup

## Goal
Monitor The Brooklyner apartments (Equity Apartments) daily and send email notifications when units containing "DEN" become available.

## Target URL
```
https://www.equityapartments.com/new-york-city/brooklyn/the-brooklyner-apartments#unit-availability-tile
```

## Technical Stack
| Component | Technology |
|-----------|------------|
| Language | TypeScript / Node.js |
| Browser Automation | Playwright (handles bot protection) |
| Email | Nodemailer + Gmail SMTP |
| Scheduler | GitHub Actions (daily cron) |
| State Persistence | JSON file via GitHub Artifacts |

## Project Structure
```
apartment-monitor/
├── src/
│   ├── scraper.ts       ✅ Playwright browser automation
│   ├── parser.ts        ✅ Extract & filter "den" units
│   ├── storage.ts       ✅ Track seen units (avoid duplicates)
│   ├── notifier.ts      ✅ Email notifications
│   └── index.ts         ✅ Main orchestration
├── .github/workflows/
│   └── check-apartments.yml  ✅ Daily 9 AM EST schedule
├── package.json         ✅
├── tsconfig.json        ✅
├── .env.example         ✅
├── .gitignore           ✅
└── PLAN.md              ✅ (this file)
```

## Implementation Status

### Completed ✅
- [x] Project structure (package.json, tsconfig.json)
- [x] Scraper with Playwright (handles dynamic content + bot protection)
- [x] Parser that filters for "den" keyword (case-insensitive)
- [x] Storage system to track seen units (prevents duplicate alerts)
- [x] Email notifier with HTML formatting
- [x] Main orchestration script
- [x] GitHub Actions workflow (daily at 9 AM EST)
- [x] Environment template (.env.example)
- [x] .gitignore

### User Setup Required 🔧
- [x] Run `npm install` ✅ Done
- [x] Run `npx playwright install chromium` ✅ Done
- [x] Create `.env` file with email credentials ✅ Done
- [x] Test locally with `npm run check` ✅ Done - Found 2 DEN units, email sent!
- [ ] Create GitHub repository
- [ ] Add GitHub Secrets (EMAIL_USER, EMAIL_PASS, NOTIFY_EMAIL)
- [ ] Push code and test workflow

## How It Works

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Scraper   │───▶│   Parser    │───▶│   Storage   │
│ (Playwright)│    │(filter den) │    │(seen units) │
└─────────────┘    └─────────────┘    └──────┬──────┘
                                             │
                                             ▼
                                    ┌─────────────┐
                                    │  Notifier   │
                                    │  (email)    │
                                    └─────────────┘
```

1. **Scraper** loads page with headless Chromium
2. **Parser** extracts units, filters for "den" keyword
3. **Storage** compares against previously seen units
4. **Notifier** sends email only for NEW den units
5. **Storage** saves current state for next run

## GitHub Secrets Required
| Secret | Description |
|--------|-------------|
| `EMAIL_USER` | Gmail address (e.g., `you@gmail.com`) |
| `EMAIL_PASS` | Gmail App Password (16 chars) |
| `NOTIFY_EMAIL` | Where to send notifications |

## Gmail App Password Setup
1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" and your device
3. Generate password
4. Use the 16-character code (no spaces) as `EMAIL_PASS`

## Commands
```bash
# Install dependencies
npm install
npx playwright install chromium

# Run locally (requires .env file)
npm run check

# Build TypeScript
npm run build

# Dev mode (uses tsx)
npm run dev
```

## Future Enhancements (Not Implemented)
- [ ] Support multiple apartment buildings
- [ ] Configurable keywords (not just "den")
- [ ] Slack/SMS notifications as alternatives
- [ ] Price change alerts
- [ ] Web dashboard to view history

## Troubleshooting

### 403 Forbidden
The website blocks direct HTTP requests. The Playwright scraper handles this by using a real browser.

### No units found
The page structure may have changed. Check the selectors in `src/scraper.ts`.

### Email not sending
- Verify Gmail App Password is correct
- Check GitHub Secrets are set properly
- Look at Actions logs for error details

---

## Session Recovery Notes
If resuming work on this project:
1. All core functionality is implemented
2. The project needs `npm install` before running
3. User needs to set up email credentials and GitHub secrets
4. Test locally with `npm run check` before pushing to GitHub
