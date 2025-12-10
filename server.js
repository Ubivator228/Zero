// --- Zero Trust Demo Server ---
const express = require("express");
const cookieParser = require("cookie-parser");
const crypto = require("crypto");
const path = require("path");

const app = express();
app.use(express.json());
app.use(cookieParser());

const PORT = 3000;
const SESSION_TTL_MS = 20 * 1000; // 20 seconds timeout

// Simple users
const USERS = {
  "user":  { password: "user123", role: "user" },
  "admin": { password: "admin123", role: "admin" }
};

const sessions = new Map(); // sessionId -> { username, role, expiresAt }

function createSession(username, role){
  const sid = crypto.randomBytes(16).toString("hex");
  const expiresAt = Date.now() + SESSION_TTL_MS;
  sessions.set(sid, { username, role, expiresAt });
  return sid;
}

function verifySession(req){
  const sid = req.cookies.sessionId;
  if(!sid) return null;
  const s = sessions.get(sid);

  if(!s || s.expiresAt < Date.now()){
    sessions.delete(sid);
    return null;
  }
  return s;
}

app.post("/api/login", (req,res)=>{
  const { username, password } = req.body;
  const u = USERS[username];
  if(!u || u.password !== password)
    return res.status(401).json({ error: "Invalid credentials" });

  const sid = createSession(username, u.role);

  res.cookie("sessionId", sid, {
    httpOnly: true,
    sameSite: "strict",
    secure: false
  });

  res.json({ success: true, username, role: u.role });
});

app.post("/api/logout",(req,res)=>{
  const sid = req.cookies.sessionId;
  if(sid) sessions.delete(sid);
  res.clearCookie("sessionId");
  res.json({ success: true });
});

app.get("/api/session-status",(req,res)=>{
  const s = verifySession(req);
  if(!s) return res.json({ authenticated: false });

  const remaining = s.expiresAt - Date.now();

  res.json({
    authenticated: true,
    user: { username: s.username, role: s.role },
    expiresInMs: remaining
  });
});

app.get("/api/protected-data",(req,res)=>{
  const s = verifySession(req);
  if(!s) return res.status(401).json({ error: "Unauthorized" });

  res.json({
    message: "Protected resource",
    now: new Date().toISOString()
  });
});

app.get("/api/admin",(req,res)=>{
  const s = verifySession(req);
  if(!s) return res.status(401).json({ error: "Unauthorized" });

  if(s.role !== "admin")
    return res.status(403).json({ error: "Forbidden - admin only" });

  res.json({ secret: "Top secret admin data" });
});

app.use(express.static(path.join(__dirname,"public")));

app.listen(PORT, ()=> console.log("Server running on http://localhost:"+PORT));
