# 💬 ChatApp — Real-time Messaging Application

A full-stack real-time chat application built with the MERN stack and Socket.io.

![ChatApp](https://img.shields.io/badge/MERN-Stack-green) ![Socket.io](https://img.shields.io/badge/Socket.io-Real--time-blue) ![JWT](https://img.shields.io/badge/JWT-Auth-orange)

## ✨ Features

- 🔐 **JWT Authentication** — Secure register & login
- ⚡ **Real-time messaging** — Instant message delivery with Socket.io
- 🟢 **Online/Offline status** — See who's currently online
- ✍️ **Typing indicators** — Know when someone is typing
- 💾 **Message persistence** — All messages saved in MongoDB
- 📱 **Responsive UI** — Works on all screen sizes

## 🛠️ Tech Stack

**Frontend:**
- React.js (Vite)
- Tailwind CSS
- Socket.io-client
- React Router DOM
- Axios

**Backend:**
- Node.js
- Express.js
- MongoDB + Mongoose
- Socket.io
- JWT (jsonwebtoken)
- bcryptjs

## 📁 Project Structure

```
chat-app/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Message.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── messages.js
│   │   └── users.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── hooks/
│   │   └── useSocket.js
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   └── Chat.jsx
│   ├── App.jsx
│   └── main.jsx
    └── package.json
```

## 🚀 Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/chat-app.git
cd chat-app
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Fill in your MONGO_URI and JWT_SECRET in .env
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Open in browser
```
http://localhost:5173
```

## 🔑 Environment Variables

Create a `.env` file in the `backend` folder:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/chatapp
JWT_SECRET=your_secret_key
PORT=5000
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/users | Get all users |
| GET | /api/messages/:userId | Get conversation |
| POST | /api/messages | Send a message |

## 🌐 Socket.io Events

| Event | Description |
|-------|-------------|
| user_online | User comes online |
| join_room | Join a chat room |
| send_message | Send a message |
| receive_message | Receive a message |
| typing | User is typing |
| stop_typing | User stopped typing |

---

Made with ❤️ using MERN Stack + Socket.io
