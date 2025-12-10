# Report: Design and Development of a Zero Trust Authentication Model (Demo)

## Team
- Annayev Eziz 
- 
## GitHub link
Put your repository link here: https://github.com/your-org/zero-trust-demo

## Screenshots
(Please replace these placeholder lines with actual screenshots after you run the project and capture pages)
![img_6.png](img_6.png)- `screens/landing.png` — Landing page
![img_7.png](img_7.png)- `screens/login.png` — Login form
![img_5.png](img_5.png)- `screens/register.png` — Register form
![img_8.png](img_8.png)- `screens/protected` — Protected page (after login)
![img_10.png](img_10.png)- `screens/admin.png` — Admin panel (admin user)
![img_9.png](img_9.png)- `screens/adminasuser.png` — Admin panel (as user)
## Description & Data Flow
1. **Registration**: user posts /api/register with username+password+role. Server stores password hash (bcrypt).
2. **Login**: user posts /api/login. Server verifies credentials and creates a minimal session object `{ id, username, role }`.
3. **Session & Least-Privilege**: Server keeps only necessary information in session (no passwords). Cookie `httpOnly` and short `maxAge` (10 minutes) enforce short-lived sessions.
4. **Protected resource**: client requests /api/protected-data; server checks session and role before returning data.
5. **RBAC**: Admin-only endpoints (like `/api/users`) check user's role in session and deny access if role insufficient.
6. **Session expiry & logout**: express-session `rolling` set so activity refreshes expiry; inactivity for the configured period causes session to expire and user must authenticate again.

