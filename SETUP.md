# 🛠 Setup & Troubleshooting Guide

## Step-by-Step Setup (Windows / Mac / Linux)

---

## 1. Install Dependencies

Open **two separate terminals** (Command Prompt or PowerShell on Windows).

### Terminal 1 — Backend
```bash
cd Community-Discussion-Forum-RealTime-Chat\server
npm install
```

### Terminal 2 — Frontend
```bash
cd Community-Discussion-Forum-RealTime-Chat\client
npm install
```

> ⚠️ **IMPORTANT:** You must run `npm install` inside BOTH `server/` and `client/` folders separately.
> The `react-scripts not recognized` error means `npm install` was not run inside the `client/` folder.

---

## 2. Create Environment Files

### server/.env
Copy `server/.env.example` → `server/.env` and fill in:
```
PORT=5001
MONGO_URI=mongodb://localhost:27017/community_forum
JWT_SECRET=mysupersecretkey123
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### client/.env
Copy `client/.env.example` → `client/.env`:
```
REACT_APP_API_URL=http://localhost:5001/api
REACT_APP_SOCKET_URL=http://localhost:5001
```

---

## 3. Start MongoDB

### Windows
```bash
# Option A — if MongoDB is installed as a service:
net start MongoDB

# Option B — run mongod directly (find your MongoDB bin folder):
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe"

# Option C — use MongoDB Atlas (cloud, free tier):
# Go to https://www.mongodb.com/atlas
# Create a free cluster → get connection string → paste in server/.env as MONGO_URI
```

### Mac
```bash
brew services start mongodb-community
```

### Linux
```bash
sudo systemctl start mongod
```

---

## 4. Seed Sample Data (optional but recommended)
```bash
cd server
npm run seed
```
This creates 4 demo users, 5 discussions, and 6 comments.

---

## 5. Run the App

### Terminal 1 — Start Backend
```bash
cd server
npm run dev
# You should see: "🚀 Server running on http://localhost:5001"
```

### Terminal 2 — Start Frontend
```bash
cd client
npm start
# Browser opens at http://localhost:3000
```

---

## ❌ Common Errors & Fixes

### Error: `react-scripts is not recognized`
**Cause:** `npm install` was not run in the `client/` folder.
**Fix:**
```bash
cd client
npm install
npm start
```

---

### Error: `EADDRINUSE: address already in use :::5000`
**Cause:** Another program is using port 5000.
**Fix Option A — Change the port:**
1. Open `server/.env`
2. Change `PORT=5000` → `PORT=5001`
3. Open `client/.env`
4. Change URLs from `5000` → `5001`
5. Restart the server

**Fix Option B — Kill the process using port 5000 (Windows):**
```bash
# Find which process is using port 5000:
netstat -ano | findstr :5000

# You'll see output like:
#   TCP  0.0.0.0:5000  ...  LISTENING  12345
#                                       ^^^^^
#                                       This is the PID

# Kill it:
taskkill /PID 12345 /F
```

**Fix Option B — Kill the process (Mac/Linux):**
```bash
lsof -ti:5000 | xargs kill -9
```

> Note: Port 5000 is used by AirPlay on macOS Monterey+. Use PORT=5001.

---

### Error: `MongoDB connection error`
**Cause:** MongoDB is not running locally.
**Fix:**
- Start MongoDB service (see Step 3 above)
- Or use MongoDB Atlas cloud (free): https://www.mongodb.com/atlas
  - Create cluster → Connect → Get connection string
  - Paste as `MONGO_URI=mongodb+srv://...` in `server/.env`

---

### Error: `CORS error` in browser console
**Cause:** Backend and frontend ports don't match.
**Fix:** Make sure `CLIENT_URL` in `server/.env` matches where React is running (default: `http://localhost:3000`).

---

### Error: `Module not found` on client start
**Cause:** A package didn't install properly.
**Fix:**
```bash
cd client
rm -rf node_modules
npm install
```
On Windows, if `rm -rf` doesn't work:
```bash
rd /s /q node_modules
npm install
```

---

## ✅ Verify Everything Works

1. Open http://localhost:5001/api/health → should return `{"status":"OK"}`
2. Open http://localhost:3000 → should show the CommunityHub app
3. Register a new account or use demo: `alice@example.com` / `password123`
4. Open two browser tabs → send chat messages → they appear in both tabs instantly ✅

---

## 📁 Where to Set Environment Variables

```
Community-Discussion-Forum-RealTime-Chat/
├── server/
│   ├── .env           ← Create this (copy from .env.example)
│   └── .env.example   ← Template
└── client/
    ├── .env           ← Create this (copy from .env.example)
    └── .env.example   ← Template
```

**NEVER commit `.env` files to GitHub** — they are already in `.gitignore`.
