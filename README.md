# 💬 Community Discussion Forum with Real-Time Chat

> A full-stack MERN application combining community discussion threads with real-time Socket.IO chat — built as an industry-level GitHub proof-of-work project.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![React](https://img.shields.io/badge/react-18.x-61DAFB)
![MongoDB](https://img.shields.io/badge/database-MongoDB-47A248)
![Socket.IO](https://img.shields.io/badge/realtime-Socket.IO-010101)

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Problem Statement](#-problem-statement)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Folder Structure](#-folder-structure)
- [API Endpoints](#-api-endpoints)
- [Socket.IO Events](#-socketio-events)
- [Database Schema](#-database-schema)
- [Installation & Setup](#-installation--setup)
- [How to Run](#-how-to-run)
- [Screenshots](#-screenshots)
- [Demo Accounts](#-demo-accounts)
- [Learning Outcomes](#-learning-outcomes)
- [Interview Q&A](#-interview-qa)

---

## 🌟 Project Overview

**CommunityHub** is a full-featured community platform that merges asynchronous discussion threads (like Reddit/Stack Overflow) with real-time chat (like Discord/Slack). Users can create discussion posts, vote on content, leave threaded comments, and simultaneously chat in real-time within any discussion room or general channels.

**Simple Explanation:**  
Think of it as Reddit + Discord combined. You can post and discuss topics like Reddit, and chat live like Discord — all in one place.

**Technical Explanation:**  
A MERN stack application using JWT authentication, REST APIs for CRUD operations, and Socket.IO for bidirectional real-time communication. Features include room-based messaging, presence detection, typing indicators, voting systems, threaded comments, live notifications, and role-based access control.

---

## 🎯 Problem Statement

Online communities often need to use separate tools:
- A forum (Reddit/Discourse) for structured discussions
- A chat app (Discord/Slack) for real-time communication

This forces context switching and splits community interaction. **CommunityHub** solves this by providing both in a single, seamless platform.

---

## ✨ Features

### Forum Features
- ✅ User registration and JWT authentication
- ✅ Create, read, update, delete discussions
- ✅ Threaded comments with nested replies
- ✅ Upvote / Downvote system (discussions + comments)
- ✅ Category filtering (Technology, Science, Gaming, etc.)
- ✅ Tag system for discovery
- ✅ Full-text search
- ✅ Pagination
- ✅ View counter per discussion
- ✅ Pin & lock discussions (moderator)

### Real-Time Chat Features
- ✅ Live discussion-specific chat rooms (Socket.IO)
- ✅ General community channels (#general, #tech, #help)
- ✅ Real-time message delivery
- ✅ Typing indicators (debounced)
- ✅ Message history loaded on room join
- ✅ Online users presence list
- ✅ Connection status indicator

### Notifications
- ✅ Real-time notifications via Socket.IO
- ✅ Notification types: comment, reply, vote, mention
- ✅ Mark individual / all as read
- ✅ Unread badge counter

### User Features
- ✅ User profiles with stats (reputation, discussions, comments)
- ✅ Role system: user, moderator, admin
- ✅ Online status tracking
- ✅ Last seen timestamp

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React.js 18, React Router v6, Context API |
| **Styling** | Custom CSS (no framework dependency) |
| **Real-Time** | Socket.IO Client |
| **HTTP Client** | Axios |
| **Backend** | Node.js, Express.js |
| **Real-Time Server** | Socket.IO |
| **Database** | MongoDB (Atlas or local) |
| **ODM** | Mongoose |
| **Auth** | JSON Web Tokens (JWT), bcryptjs |
| **Date Formatting** | date-fns |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (React)                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │  Pages   │  │ Context  │  │ Services │  │  Socket.IO   │  │
│  │ (Views)  │  │(Auth,    │  │(API axio │  │  (real-time) │  │
│  │          │  │ Socket)  │  │  calls)  │  │              │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────────────┘
         │ HTTP REST                    │ WebSocket
         ▼                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                     SERVER (Node + Express)                     │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    Express REST API                      │   │
│  │  /api/auth  /api/discussions  /api/comments             │   │
│  │  /api/messages  /api/notifications  /api/users          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  Socket.IO Server                        │   │
│  │  Events: room:join, message:send, typing:start/stop     │   │
│  │  Broadcasts: message:new, comment:new, notification:new │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │               JWT Auth Middleware                        │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────┐
│                     MongoDB Atlas / Local                       │
│  Collections: users, discussions, comments, messages,           │
│               notifications                                     │
└─────────────────────────────────────────────────────────────────┘
```

### Socket.IO Communication Flow
```
Client                           Server
  │── room:join(discussionId) ──► joins socket room
  │◄─ messages:history ─────────── sends last 50 messages
  │
  │── message:send({content, room})
  │                                saves to MongoDB
  │◄─ message:new ──────────────── broadcasts to all in room
  │
  │── typing:start({room}) ─────►
  │◄─ typing:user ──────────────── broadcasts to others
  │
  │── disconnect ───────────────►
  │                                updates isOnline = false
  │◄─ users:online ─────────────── broadcasts updated list
```

---

## 📁 Folder Structure

```
Community-Discussion-Forum-RealTime-Chat/
│
├── client/                          # React Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── common/              # Navbar, LoadingSpinner
│   │   ├── context/
│   │   │   ├── AuthContext.js       # Global auth state (useReducer)
│   │   │   └── SocketContext.js     # Socket.IO connection manager
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── DashboardPage.js
│   │   │   ├── DiscussionsPage.js
│   │   │   ├── DiscussionDetailPage.js
│   │   │   ├── CreateDiscussionPage.js
│   │   │   ├── ChatPage.js
│   │   │   └── ProfilePage.js
│   │   ├── services/
│   │   │   └── api.js               # Axios API service layer
│   │   ├── App.js                   # Routes & providers
│   │   └── index.js                 # Entry point
│   ├── .env.example
│   └── package.json
│
├── server/                          # Node.js Backend
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── discussionController.js
│   │   ├── commentController.js
│   │   ├── messageController.js
│   │   ├── notificationController.js
│   │   └── userController.js
│   ├── middleware/
│   │   └── auth.js                  # JWT protect, authorize, optionalAuth
│   ├── models/
│   │   ├── User.js
│   │   ├── Discussion.js
│   │   ├── Comment.js
│   │   ├── Message.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── discussions.js
│   │   ├── comments.js
│   │   ├── messages.js
│   │   ├── notifications.js
│   │   └── users.js
│   ├── sockets/
│   │   └── socketHandler.js         # All Socket.IO event handlers
│   ├── utils/
│   │   └── seed.js                  # Database seeder
│   ├── .env.example
│   ├── index.js                     # Server entry point
│   └── package.json
│
├── docs/                            # Documentation & screenshots
├── .gitignore
└── README.md
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, returns JWT |
| GET | `/api/auth/me` | ✅ | Get current user |
| POST | `/api/auth/logout` | ✅ | Logout, set offline |

### Discussions
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/discussions` | ❌ | List (page, category, search, sort) |
| GET | `/api/discussions/:id` | ❌ | Get single (increments views) |
| POST | `/api/discussions` | ✅ | Create discussion |
| PUT | `/api/discussions/:id` | ✅ | Update (author/mod) |
| DELETE | `/api/discussions/:id` | ✅ | Delete (author/mod) |
| POST | `/api/discussions/:id/vote` | ✅ | Upvote or downvote |

### Comments
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/comments/:discussionId` | ❌ | Get comments for discussion |
| POST | `/api/comments` | ✅ | Add comment (supports parentCommentId) |
| PUT | `/api/comments/:id` | ✅ | Edit comment |
| DELETE | `/api/comments/:id` | ✅ | Soft delete |
| POST | `/api/comments/:id/vote` | ✅ | Vote on comment |

### Messages & Notifications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/messages/:room` | ✅ | Get message history for room |
| GET | `/api/notifications` | ✅ | Get user notifications |
| PUT | `/api/notifications/read-all` | ✅ | Mark all as read |
| PUT | `/api/notifications/:id/read` | ✅ | Mark one as read |

---

## ⚡ Socket.IO Events

### Client → Server (Emit)
| Event | Payload | Description |
|-------|---------|-------------|
| `room:join` | `discussionId` | Join a discussion room |
| `room:leave` | `discussionId` | Leave a discussion room |
| `general:join` | — | Join general chat |
| `message:send` | `{content, room, roomType}` | Send a chat message |
| `typing:start` | `{room}` | Start typing indicator |
| `typing:stop` | `{room}` | Stop typing indicator |

### Server → Client (Listen)
| Event | Payload | Description |
|-------|---------|-------------|
| `messages:history` | `Message[]` | Last 50 messages on join |
| `message:new` | `Message` | New chat message |
| `comment:new` | `Comment` | New comment posted |
| `discussion:new` | `Discussion` | New discussion created |
| `discussion:vote` | `{discussionId, score}` | Vote update |
| `typing:user` | `{userId, username, isTyping}` | Typing broadcast |
| `users:online` | `User[]` | Updated online users list |
| `notification:new` | `Notification` | Real-time notification |

---

## 🗄 Database Schema

### User
```js
{ username, email, password (hashed), avatar, bio,
  role: ['user','moderator','admin'],
  isOnline, lastSeen, discussionsCount, commentsCount, reputation }
```

### Discussion
```js
{ title, content, author(ref), category, tags[],
  upvotes[], downvotes[], score, views, commentsCount,
  isPinned, isLocked, isFlagged }
```

### Comment
```js
{ content, author(ref), discussion(ref), parentComment(ref),
  upvotes[], downvotes[], score, isDeleted }
```

### Message
```js
{ content, sender(ref), room (string key), roomType, 
  recipient(ref), isRead, messageType }
```

### Notification
```js
{ recipient(ref), sender(ref), type, message,
  discussion(ref), comment(ref), isRead, link }
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js >= 18.0.0
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/Community-Discussion-Forum-RealTime-Chat.git
cd Community-Discussion-Forum-RealTime-Chat
```

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your values
```

**server/.env:**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/community_forum
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Frontend Setup
```bash
cd ../client
npm install
cp .env.example .env
```

**client/.env:**
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

### 4. Seed the database (optional but recommended)
```bash
cd server
npm run seed
```

---

## 🚀 How to Run

### Start MongoDB (local)
```bash
# macOS (with Homebrew)
brew services start mongodb-community

# Windows
net start MongoDB

# Or use MongoDB Atlas (cloud) - update MONGO_URI in .env
```

### Start Backend
```bash
cd server
npm run dev
# Server runs at http://localhost:5000
```

### Start Frontend
```bash
cd client
npm start
# App runs at http://localhost:3000
```

### Verify
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api/health
- Socket.IO: Connected automatically on page load

---

## 🧑‍💻 Demo Accounts

After running `npm run seed`:

| Role | Email | Password |
|------|-------|----------|
| Admin | alice@example.com | password123 |
| Moderator | bob@example.com | password123 |
| User | charlie@example.com | password123 |
| User | diana@example.com | password123 |

---

## 📸 Screenshots

> Capture these pages for your GitHub proof-of-work:

1. **Register Page** – User registration form with branding
2. **Login Page** – Login with demo account buttons
3. **Discussions Feed** – Listing with categories, vote scores, tags
4. **Discussion Detail** – Full post, comments, live chat sidebar
5. **Create Discussion** – Form with live preview
6. **Chat Page** – Multi-channel live chat with typing indicators
7. **Dashboard** – Stats, notifications, online users
8. **Profile Page** – User profile with reputation stats
9. **MongoDB Compass** – Collections with real data
10. **Network Tab** – WebSocket connection visible

---

## 🎓 Learning Outcomes

By building this project you demonstrate:

| Skill | Implementation |
|-------|----------------|
| **React 18** | Hooks, Context API, useReducer, React Router v6 |
| **Node.js + Express** | REST API, middleware, error handling |
| **MongoDB + Mongoose** | Schema design, relationships, indexing, CRUD |
| **JWT Auth** | Register/Login, protected routes, token storage |
| **Socket.IO** | Rooms, events, broadcasting, presence, typing |
| **Full-Stack Integration** | Frontend ↔ Backend ↔ DB ↔ WebSocket |
| **State Management** | Context API + useReducer (no Redux needed) |
| **Responsive Design** | Custom CSS, mobile-first |
| **GitHub Workflow** | Commits, README, .gitignore, .env.example |

---

## 🎤 Interview Q&A

**Q1: Explain your project.**  
> "I built a full-stack community platform called CommunityHub using the MERN stack. It combines Reddit-style discussion threads with Discord-style real-time chat. Users can register, create and vote on discussions, leave threaded comments, and chat live using Socket.IO. The backend is an Express REST API with JWT authentication, and I used MongoDB with Mongoose for data modeling. The real-time features — live chat, typing indicators, presence detection, and instant notifications — are all powered by Socket.IO."

**Q2: Why Socket.IO instead of raw WebSockets?**  
> "Socket.IO provides fallback transports, automatic reconnection, and — most importantly — the room and namespace concept out of the box. This made it trivial to implement discussion-specific chat rooms and user personal notification channels without manually managing connections."

**Q3: How did you handle authentication?**  
> "I used JWT. On login, the server signs a token with the user ID and an expiry of 7 days. The client stores it in localStorage and sends it as a Bearer token in every API request. An Express middleware verifies the token on all protected routes and attaches the user object to `req.user`."

**Q4: Explain your database design choices.**  
> "I chose MongoDB because the data is document-oriented and I wanted schema flexibility. Discussions and comments are separate collections linked by ObjectId references. Messages use a `room` string key (like `discussion_<id>` or `general_chat`) for fast lookups. I added compound indexes for common query patterns like fetching comments by discussion ID sorted by creation time."

**Q5: How does real-time chat work?**  
> "When a user opens a discussion, the frontend emits a `room:join` event with the discussion ID. Socket.IO places that socket into a named room. The server immediately sends the last 50 messages. When anyone sends a message, it's saved to MongoDB and then broadcast to everyone in that room with `io.to(room).emit('message:new', msg)`. This way all connected clients receive it instantly without polling."

---

## 📤 GitHub Upload Guide

```bash
git init
git add .
git commit -m "Initial commit: MERN Community Forum with Socket.IO chat"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/Community-Discussion-Forum-RealTime-Chat.git
git push -u origin main
```

**Recommended Tags/Topics:** `mern`, `react`, `nodejs`, `mongodb`, `socketio`, `express`, `real-time`, `websocket`, `fullstack`, `jwt-authentication`, `forum`

> ⚠️ **NEVER** commit your `.env` files. They're already in `.gitignore`. Only commit `.env.example`.

---

## 📄 License

MIT — free to use for learning and portfolios.
