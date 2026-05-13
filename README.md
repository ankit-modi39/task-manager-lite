# TaskManager

Task Manager web app built with Node.js (Express + EJS + Sequelize + SQLite).

## Stack
- Express + EJS (server-rendered templates)
- Sequelize ORM with SQLite (`instance/task_manager.db`)
- Passport (local + Google OAuth2)
- CSRF protection (csurf), express-session, connect-flash
- express-rate-limit, nodemailer

## Setup

```bash
npm install
cp .env.example .env   # then edit .env with your secrets
npm run dev            # or: npm start
```

Server runs at http://localhost:5000.

## Project layout
- `server.js` — entry point (boots Sequelize, starts Express)
- `app.js` — Express setup (middleware, routes, view engine)
- `config/database.js` — Sequelize connection
- `models/` — User, Task
- `routes/` — auth, oauth, tasks
- `auth/passport.js` — Passport strategies
- `middleware/auth.js` — auth guard
- `utils/` — email, validators
- `views/` — EJS templates
- `static/` — CSS and JS
