# Sandesh Lendve, portfolio

A portfolio that works like a computer. It looks like macOS, Windows, Linux, iOS or Android, depending on what the visitor uses, and they can switch to another system. The icons, wallpapers and logo are drawn for this site.

Built with **React 19**, **Vite** and **Tailwind CSS v4**, with an **Express** API and **PostgreSQL** (Prisma and Neon) running as a Vercel Function.

> Live: [my-portfoilo-delta.vercel.app](https://my-portfoilo-delta.vercel.app)

## What it does

- A first screen with a hello that writes itself, the projects in a row that turns, and an email one press away
- A home screen for each system: a menu bar and dock on macOS, a taskbar and Start menu on Windows, a top bar and side dock on Linux
- A switch for the system on the home screen, in the control panel, in Settings, on a right-click, and in the Terminal (`system linux`)
- Windows that drag, resize, snap to the edges, maximise and minimise
- Menus that change with the app in front, a control panel, notifications that double as a tour, and facts on the home screen that open where they come from
- Mission Control for every open window, and a grid of all apps
- Projects in a Finder: folders or a list, tags for each technology, and Quick Look with the Space key
- A browser window that opens the live projects inside the desktop
- Apps to play with: NextFlow mini (a workflow canvas), Car Racer and Linear Regression
- Open source: merged pull requests, with the change itself. Activity Monitor: skills, and the projects that use them
- A separate phone layout, for iOS and Android: a home screen with full-screen apps, where the back button works
- About, Résumé, Photos, Terminal, Contact and a Reading list
- Search with ⌘K or Ctrl+K. Alt with L, ↑, W or M opens all apps, opens Mission Control, closes a window or minimises it
- Light and dark appearance, six wallpapers
- A link for every view, such as `/#/projects/engagecart`
- A contact form that sends messages to Admin and, if set up, to an email address. Without a database it opens the visitor's email app
- Admin for projects, skills, photos, links, the bio and visitors' messages: open `/#/admin`, or type `admin` in the Terminal
- Saved content shows at once, then refreshes from the database

## Where things are

```
api/, server/      Express API and the Vercel Function that runs it
prisma/            Database schema
scripts/           Seed, small copies of the pictures, build-time content snapshot, sharing tags and the no-JavaScript page
src/components/    Desktop, phone home screen, windows, dock, menus, widgets, search
src/windows/       One file per app
src/lib/           Visitor's system, workflow engine, game and regression rules, menus, search, routing and text helpers
src/store/         Content, open windows and visitor settings
src/owner/         Everything about one person: name, introduction, projects, experience, facts, tour
tests/             Unit and API tests
```

Projects, skills, photos, links and the bio are edited in Admin. Everything else about the person is in `src/owner`, and `npm test` checks it for links that lead nowhere and pictures that are missing. With `admin: false` in `src/owner/profile.js` the site needs no database at all.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) **v20.19+** (v22.12+ to run the tests)
- A PostgreSQL database — [Neon](https://neon.tech/) offers a free tier

---

### 1. Clone the repository

```bash
git clone https://github.com/mrsandy1965/MyPortfoilo.git
cd MyPortfoilo
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill it in. Only `DATABASE_URL` and `ADMIN_SECRET` are needed for Admin.

> **Tip:** Get a free connection string from [Neon](https://neon.tech/). Copy the **Prisma** connection string from your project dashboard.

### 4. Push the database schema

```bash
npx prisma db push
npx prisma generate
```

### 5. Seed the database _(optional)_

Add the default social links from `src/owner/profile.js`:

```bash
npm run seed
```

### 6. Start the development servers

Two servers need to run in parallel:

```bash
# Terminal 1 — Express API (http://localhost:3000)
npm run server

# Terminal 2 — Vite frontend (http://localhost:5173)
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

---

## ⚙️ Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite frontend dev server |
| `npm run server` | Start the Express API server |
| `npm run build` | Build the frontend for production |
| `npm run preview` | Preview the production build locally |
| `npm run seed` | Seed the database with the default social links |
| `npm run lint` | Run ESLint |
| `npm test` | Run the tests |

---

## 🌐 API Endpoints

All endpoints share the site's own address. In development, Vite forwards `/api` to `http://localhost:3000`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Check the server and database, with the reason if the database fails |
| `GET` | `/api/about` | Fetch about me details |
| `GET` | `/api/projects` | Fetch all projects |
| `GET` | `/api/blog-posts` | Fetch all blog posts (latest first) |
| `GET` | `/api/gallery` | Fetch all gallery photos |
| `GET` | `/api/tech-stack` | Fetch tech stack categories |
| `GET` | `/api/socials` | Fetch social profile links |
| `GET` | `/api/contact` | Whether visitors' messages can be received |
| `POST` | `/api/contact` | Send a message, at most five an hour from one address |
| `POST` | `/api/admin/verify` | Sign in with the password in `X-Admin-Token`; sets a cookie for eight hours |
| `POST` | `/api/admin/sign-out` | End the session |
| `POST` | `/api/upload` | Upload a picture to Cloudinary (JPG, PNG, WebP, GIF or AVIF, up to 4 MB) |

Every change needs a session, or the password in `X-Admin-Token`. Ten wrong passwords from one address lock it out for 15 minutes.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite 7, Tailwind CSS v4 |
| **State Management** | Zustand 5 + Immer |
| **Backend** | Node.js, Express 5, Multer |
| **ORM** | Prisma 5 |
| **Database** | PostgreSQL (hosted on Neon) |
| **Cloud Storage** | Cloudinary |
| **Icons** | Lucide React |
| **Tests** | Vitest |

---

## 🗄️ Database Models

| Model | Key Fields |
|---|---|
| `Project` | `name`, `icon`, `description[]`, `link`, `githubLink`, `imageUrl`, `techStack[]` |
| `BlogPost` | `title`, `date`, `image`, `link`, `tags[]` |
| `GalleryPhoto` | `title`, `img`, `date`, `tags[]`, `isFavorite` |
| `TechStack` | `category` _(unique)_, `items[]` |
| `SocialProfile` | `text`, `icon`, `bg`, `link` |
| `About` | `name`, `subtitle`, `bio[]`, `photos[]` |
| `Message` | `name`, `email`, `subject`, `text`, `read` |

---

## 📝 Customization

### Introduction, experience and résumé

Edit the files in `src/owner`. To change the résumé, replace `public/resume.pdf`. That file is public, so leave out a phone number or address you don't want online.

### Projects, skills, posts, photos, links and bio

Open `/#/admin`, or type `admin` in the Terminal. Changes go straight to the database.

### Terminal commands

Commands live in `src/lib/shell.js`. Add one to `COMMANDS`, and to `HELP` if visitors should see it.

---

## Deployment

The site and the API deploy together as one [Vercel](https://vercel.com/) project, with the database on [Neon](https://neon.tech/).

1. Import the repository into Vercel. `vercel.json` sets the framework and sends `/api` requests to the Express app.
2. Add `DATABASE_URL`, `ADMIN_SECRET` and the three `CLOUDINARY_` variables to the project's environment variables. Use Neon's **pooled** connection string.
   To get messages by email too, add `RESEND_API_KEY` and `CONTACT_EMAIL`. If the site moves to another address, set `SITE_URL`, so sharing previews point to it.
3. Run `npx prisma db push` once against the database, so the contact form has a table for messages. Until then it opens the visitor's email app.
4. Deploy. The build also saves a copy of the database content into the site, so visitors still see it if the API is down.

## Licence

Copyright Sandesh Lendve. The code is public to read and learn from. Please ask before you use it for your own site or product.
