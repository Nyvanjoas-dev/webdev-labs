# Web Development Labs — DAUST Fall 2026

**Student:** Yvan-joas Noutchogouin

## Lab 1 — JavaScript and the DOM

| Exercise | Topic | Open |
|---|---|---|
| 1 | Strings (Console) | [exercise1](lab1/Excercise1/index.html) |
| 2 | Conditionals and loops (Console) | [exercise2](lab1/Excercise2/index.html) |
| 3 | Arrays of objects (Console) | [exercise3](lab1/Excercise3/index.html) |
| 4 | Selecting and changing elements | [exercise4](lab1/Excercise4/index.html) |
| 5 | Creating elements from data | [exercise5](lab1/Excercise5/index.html) |
| 6 | Click, input, focus, and blur | [exercise6](lab1/Excercise6/index.html) |
| 7 | A form | [exercise7](lab1/Excercise7/index.html) |

## Lab 3 — Asynchronous JavaScript

| Exercise | Topic | Open |
|---|---|---|
| 1 | Understanding asynchronous execution | [exercise1](lab3/exercise1/index.html) |
| 2 | Callbacks and delayed work | [exercise2](lab3/exercise2/index.html) |
| 3 | Your first Promises | [exercise3](lab3/exercise3/index.html) |
| 4 | Promises and errors | [exercise4](lab3/exercise4/index.html) |
| 5 | Rewrite Promises using async/await | [exercise5](lab3/exercise5/index.html) |
| 6 | Your first fetch() | [exercise6](lab3/exercise6/index.html) |
| 7 | Build a user list | [exercise7](lab3/exercise7/index.html) |
| 8 | Loading and error states | [exercise8](lab3/exercise8/index.html) |
| 9 | Sequential vs parallel requests | [exercise9](lab3/exercise9/index.html) |
| 10 | A search interface | [exercise10](lab3/exercise10/index.html) |
| 11 | The race condition challenge | [exercise11](lab3/exercise11/index.html) |
| 12 | Mini project: Course Dashboard | [exercise12](lab3/exercise12/index.html) |
| Final | Student Dashboard | [final-challenge](lab3/final-challenge/index.html) |

Answers: [Lab 1](lab1/ANSWERS.md) · [Lab 2 — Git](lab2/ANSWERS.md) · [Lab 3](lab3/ANSWERS.md) · [Lab 4](lab4/ANSWERS.md) · [Lab 6](lab6/ANSWERS.md)

## Lab 4 — React State, Hooks, and Forms

| Project | Topic | Open |
|---|---|---|
| `lab4` | DAUST course catalogue (Vite + React; run `npm install` then `npm run dev`) | [lab4](lab4/) |
| `lab4-challenge` | Assignment Tracker (final challenge) | [README](lab4-challenge/README.md) |

Answers and predictions: [Lab 4](lab4/ANSWERS.md)

## Lab 5 — Full Stack: Campus Events

| Project | Topic | Open |
|---|---|---|
| `lab5/server` | Express API on port 3000 (`GET`, `POST`, `DELETE /api/events`) | [server.js](lab5/server/src/server.js) |
| `lab5/client` | React + Vite on port 5173, `/api` proxy to Express | [App.jsx](lab5/client/src/App.jsx) |

Run the server with `npm run dev` in `lab5/server`, then the client with `npm run dev` in
`lab5/client`.

## Lab 6 — Authentication: Campus Events With Accounts

| Project | Topic | Open |
|---|---|---|
| `lab6/server` | Express + `bcryptjs` + `express-session`: register, login, `/me`, logout, ownership and role checks | [server.js](lab6/server/src/server.js) |
| `lab6/client` | React login form, session header, conditional Delete buttons, admin panel | [App.jsx](lab6/client/src/App.jsx) |
| `lab6-challenge` | Final challenge: JWT access token + rotating refresh token | [README](lab6-challenge/README.md) |

Answers: [Lab 6](lab6/ANSWERS.md)

## Lab 7 — Databases: Campus Events Keeps Its Data

| Project | Topic | Open |
|---|---|---|
| `lab7/server` | SQLite through `better-sqlite3`, then Drizzle ORM; migrations in `drizzle/` | [server.js](lab7/server/src/server.js) |
| `lab7/client` | Same React app, plus the **Going?** toggle button | [App.jsx](lab7/client/src/App.jsx) |

Run `npm install`, `npm run db:migrate`, `npm run db:seed`, then `npm run dev` in
`lab7/server`, and `npm run dev` in `lab7/client`.
