# Online Library Management System

This is a complete full-stack web development project for an Online Library Management System, built as a college mini-project.

## Features
- **User Authentication**: Register and Login system with JWT.
- **Admin Roles**: Only Librarians (Admins) can add or delete books.
- **Student Portal**: Students can view and issue books.
- **Home**: Overview with university announcements and rules.
- **Books List**: View all available books with real-time status.
- **Issue/Return**: Track book movement.

## Technologies Used
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas (Mongoose ODM)
- **Other**: CORS, dotenv, body-parser

---

## How to Run 🚀

### 1. Prerequisites
- Install [Node.js](https://nodejs.org/)
- MongoDB Atlas account (for connection string)

### 2. Setup Database
- Create a Cluster on MongoDB Atlas.
- Get your connection string (like `mongodb+srv://...`).
- Create a file named `.env` in the root folder.
- Add your connection string in `.env`:
  ```env
  MONGO_URI=your_mongodb_atlas_connection_string
  PORT=5000
  ```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run the Server
```bash
node server/server.js
```
Open [http://localhost:5000](http://localhost:5000) in your browser.

---

## GitHub Setup Steps 💻

1. **Initialize Git**:
   ```bash
   git init
   ```
2. **Add all files**:
   ```bash
   git add .
   ```
3. **Commit changes**:
   ```bash
   git commit -m "library project"
   ```
4. **Create branch**:
   ```bash
   git branch -M main
   ```
5. **Add remote and push**:
   ```bash
   git remote add origin YOUR_REPO_URL
   git push -u origin main
   ```

---

## Hosting
This project is ready to be deployed on platforms like:
- **Render** / **Railway** / **Vercel** (for backend)
- **MongoDB Atlas** (for database)

---
*Created as a Student Mini Project*
