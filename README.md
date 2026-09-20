# TaskFlow - Real-Time Collaborative Project Management Tool

A modern, full-stack real-time Project Management web application (similar to Trello and Asana) built with **Next.js**, **Tailwind CSS**, **Node.js**, **Express**, **MongoDB (Mongoose)**, and **Socket.io**.

---

## Features

- 🔐 **JWT Authentication**: Secure user registration, password hashing with bcrypt, and login with instant 1-click test accounts.
- 📋 **Project Workspaces**: Create team projects, customize board columns, and manage collaborators.
- 🎯 **Kanban Board with Fluid Drag-and-Drop**: Move task cards seamlessly across columns (`To Do`, `In Progress`, `In Review`, `Done`) with optimistic local updates.
- ⚡ **Real-Time WebSocket Sync (Socket.io)**: Instant bi-directional updates when any team member moves a card, adds a task, or updates attributes.
- 💬 **Live Task Discussions**: Full task detail modal with editable properties and a real-time commenting thread.
- 📜 **Live Activity Stream**: Real-time project audit log tracking recent actions and movements.
- 🎨 **Modern Aesthetics**: Built with Tailwind CSS, sleek dark/light mode accents, glassmorphic touches, priority color badges, and Lucide icons.
- 🚀 **Zero-Config Database Engine**: Automatically connects to MongoDB/Atlas via `MONGODB_URI`, with an automatic high-speed in-memory database fallback so anyone can run and test the project out-of-the-box without manual database setups!

---

## Project Structure

```text
Task 3/
├── backend/
│   ├── src/
│   │   ├── config/          # Database & Socket configuration
│   │   ├── controllers/     # Auth, Project, Task, and Comment controllers
│   │   ├── middleware/      # JWT Protect & Error handling middlewares
│   │   ├── models/          # User, Project, Task, Comment, and Activity schemas
│   │   ├── routes/          # REST API route handlers
│   │   ├── socket/          # Socket.io room orchestration
│   │   └── server.js        # Server entry point
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router pages (login, register, dashboard, project board)
│   │   ├── components/      # KanbanBoard, KanbanColumn, TaskCard, TaskDetailModal, CommentSection
│   │   ├── context/         # AuthContext & SocketContext
│   │   └── lib/             # API client & utilities
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

---

## Getting Started

### 1. Start the Backend Server

```bash
cd backend
npm install
npm run dev
```
The backend server and WebSocket engine will run at: `http://localhost:5000`

### 2. Start the Frontend Application

```bash
cd frontend
npm install
npm run dev
```
Open your browser at: `http://localhost:3000`

---

## 1-Click Demo Accounts

On the `/login` page, you can click on any of the demo account buttons to test immediately:
- **Alex Rivera** (Project Lead): `alex@taskflow.dev` / `password123`
- **Sarah Chen** (Product Designer): `sarah@taskflow.dev` / `password123`
- **Marcus Vance** (Software Engineer): `marcus@taskflow.dev` / `password123`
