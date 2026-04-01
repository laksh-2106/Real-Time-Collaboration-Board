# 🚀 Real-Time Collaboration Board (Notion Clone Lite)

A modern, real-time collaborative task management board inspired by Notion, Trello, and Google Docs. This application allows multiple users to interact, manage tasks, and collaborate seamlessly in real-time.

---

## 🌟 Features

### 👥 Multi-User Authentication

* Secure sign up and sign in
* Personalized workspace for each user

### 🖱️ Live Cursor Tracking

* See other users' cursors in real-time
* Color-coded cursors with user names for easy identification

### ⚡ Real-Time Updates

* Instant synchronization across all connected users
* Powered by Bolt Database Realtime for low-latency updates

### 🧲 Drag & Drop Tasks

* Seamlessly move tasks between columns:

  * To Do
  * In Progress
  * Done

### 📝 Task Management

* Add new tasks
* Delete tasks
* Organize workflow efficiently with a clean UI

---

## 🧠 Tech Stack

* **Frontend:** React + TypeScript + Tailwind CSS
* **Backend/Realtime:** Bolt Database (Realtime Sync)
* **Authentication:** Built-in auth system
* **State Management:** React Hooks
* **Drag & Drop:** dnd-kit / react-beautiful-dnd

---

## 🏗️ System Design Overview

```
Client (React App)
      ↓
Realtime Engine (Bolt DB)
      ↓
Database Sync + Broadcast
      ↓
All Connected Clients Updated Instantly
```

---

## 🚀 How It Works

1. Users log in to the platform
2. Multiple users join the same board
3. Any action (add/move/delete task) is:

   * Instantly updated in the database
   * Broadcasted to all users in real-time

---

## 📸 Key Highlights

* Real-time collaboration similar to Google Docs
* Smooth drag-and-drop interactions
* Clean and intuitive UI
* Scalable architecture for multiple users


