# Zero Trust Authentication Model - Demo Project

## What this archive contains
- A simple Node.js + Express backend implementing session-based authentication,
  role-based access control, and session timeout to illustrate Zero Trust principles.
- A static frontend (HTML/CSS/JS) with pages: Landing, Login, Registration, Protected, Admin.
- Report and Deployment Plan files in the `docs/` folder.

## Run locally (Linux / macOS / WSL)
1. Install Node.js (v18+ recommended).
2. In the project root:
   ```bash
   cd /mnt/data/Zero
   npm install
   node server.js
   ```
3. Open http://localhost:3000 in your browser.

## Notes
- Session timeout is set to 10 minutes by default (config in server.js).
- This is a demo: user store is in `data/users.json`. For production use a proper database and HTTPS.
