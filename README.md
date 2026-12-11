# 📚 BookShlist

A book wishlist app where you can search for books, organize them into custom lists, and keep track of what you want to read next.

🔗 **Live demo:** [bookshlist.vercel.app](https://bookshlist.vercel.app)

![BookShlist screenshot](./screenshot.png)

## Features

- 🔍 Live search across a large book database (Open Library API)
- 📝 Create multiple wishlists to organize books by genre or category
- 📖 Add and remove books from any wishlist
- 🚫 Duplicate protection — the same book can't be added twice to one list
- 💾 Persistent storage via a REST API backend
- 📱 Fully responsive layout (mobile, tablet, desktop)
- ✅ Tested with Vitest and React Testing Library

## Good to know

- **Guest mode:** There are no accounts. Your wishlists are tied to the browser you use, so clearing your browser data, or opening the app in another browser or on another device, gives you empty lists.
- **Slow first load:** The backend runs on a free hosting plan and goes to sleep when it isn't used. The first load after a break can take up to a minute, and you'll see a "Loading..." message until it wakes up.

## Tech Stack

- **Frontend:** React + Vite, TypeScript, Tailwind CSS, hosted on Vercel
- **Backend:** Node.js + Express REST API with PostgreSQL, hosted on Render (API) and Neon (database) — [source code](https://github.com/GettMaaz/bookshlist-api)
- **Book data:** Open Library API
- **Testing:** Vitest + React Testing Library

## Running locally

This repository contains the frontend only. The backend lives in a separate repository, [bookshlist-api](https://github.com/GettMaaz/bookshlist-api) (setup instructions are in its README). The frontend expects the API at `http://localhost:3000` by default.

```bash
git clone https://github.com/GettMaaz/bookshlist.git
cd bookshlist
npm install
npm run dev
```

To use a different API, create a `.env.local` file in the project root:

```
VITE_API_URL=https://your-api-url
```

(without a trailing slash)

## Running tests

```bash
npm run test
```

The tests mock all network calls, so no backend is needed to run them.