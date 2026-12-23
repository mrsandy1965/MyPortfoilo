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
- Admin for editing all content: open `/#/admin`, or type `admin` in the Terminal
- Saved content shows at once, then refreshes from the database

## Where things are

```
api/, server/      Express API and the Vercel Function that runs it
prisma/            Database schema
scripts/           Seed, build-time content snapshot, sharing tags and the no-JavaScript page
src/components/    Desktop, phone home screen, windows, dock, menus, widgets, search
src/windows/       One file per app
src/lib/           Visitor's system, workflow engine, game and regression rules, menus, search, routing and text helpers
src/store/         Content, open windows and visitor settings
src/data/          Facts from the résumé, and merged pull requests
tests/             Unit and API tests
```

Projects, skills, photos, links and the bio are edited in Admin. Experience, education and the introduction are in `src/data/profile.js`. Merged pull requests are in `src/data/contributions.js`, and notes about each live site (such as one that is down) in `src/lib/sites.js`.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) **v18+**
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

Create a `.env` file in the **root** of the project:

```env
# PostgreSQL connection string (required)
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"

# Admin secret for authentication (required for Admin portal)
ADMIN_SECRET="your_secure_admin_token"

# Cloudinary credentials (required for image uploads)
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

> **Tip:** Get a free connection string from [Neon](https://neon.tech/). Copy the **Prisma** connection string from your project dashboard.

### 4. Push the database schema

```bash
npx prisma db push
npx prisma generate
```

### 5. Seed the database _(optional)_

Add the default social links from `src/constants/index.js`:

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
| `POST` | `/api/admin/verify` | Verify admin authentication token |
| `POST` | `/api/upload` | Upload image to Cloudinary |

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

---

## 📝 Customization

### Introduction, experience and résumé

Edit `src/data/profile.js`. To change the résumé, replace `public/resume.pdf`. That file is public, so leave out a phone number or address you don't want online.

### Projects, skills, posts, photos, links and bio

Open `/#/admin`, or type `admin` in the Terminal. Changes go straight to the database.

### Terminal commands

Commands live in `src/lib/shell.js`. Add one to `COMMANDS`, and to `HELP` if visitors should see it.

---

## Deployment

The site and the API deploy together as one [Vercel](https://vercel.com/) project, with the database on [Neon](https://neon.tech/).

1. Import the repository into Vercel. `vercel.json` sets the framework and sends `/api` requests to the Express app.
2. Add `DATABASE_URL`, `ADMIN_SECRET` and the three `CLOUDINARY_` variables to the project's environment variables. Use Neon's **pooled** connection string.
   If the site moves to another address, set `SITE_URL` too, so sharing previews point to it.
3. Deploy. The build also saves a copy of the database content into the site, so visitors still see it if the API is down.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT — feel free to use and adapt this for your own portfolio!
