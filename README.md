# 🖥️ macOS Portfolio

A macOS-style interactive developer portfolio built with **React 19**, **Vite**, and **Tailwind CSS v4**, with a live backend powered by **Express** and **PostgreSQL** (via Prisma + Neon).

> Live demo: [my-portfoilo-delta.vercel.app](https://my-portfoilo-delta.vercel.app)

---

## ✨ Features

- 🖱️ macOS-style desktop with draggable, resizable windows
- 📁 **Finder** — browse projects in a file-folder structure
- 🌐 **Safari** — view blog posts with a built-in browser UI
- 💻 **Terminal** — interactive terminal with custom portfolio commands
- 🖼️ **Photos** — gallery with favorites and tag filtering
- 📄 **Resume** — embedded Google Drive PDF viewer
- 📬 **Contact** — social links window
- 🍎 Apple-style animated boot / loading screen
- 🔐 **Admin** portal for full content management (projects, blog, gallery, socials)
- ☁️ **Cloudinary** integration for seamless image uploads in the Admin portal
- ⚡ Saved content shows at once, then refreshes from PostgreSQL on every load

---

## 🗂️ Project Structure

```
portfolio/
├── public/            # Static assets (app icons, images)
├── prisma/            # Prisma schema & migrations
│   └── schema.prisma
├── scripts/
│   ├── seed.cjs       # Database seed
│   └── snapshot.js    # Saves database content into the build
├── api/               # Vercel Function that runs the Express app
│   └── index.js
├── server/            # Express REST API
│   ├── app.js         # Routes
│   ├── db.js          # Prisma client
│   └── index.js       # Local development server
└── src/
    ├── App.jsx        # Root app component
    ├── main.jsx       # Entry point
    ├── index.css      # Global styles
    ├── components/    # Reusable UI (Dock, Navbar, BootScreen, etc.)
    ├── constants/     # Default / fallback data
    ├── hoc/           # Higher-order components (WindowWrapper)
    ├── store/         # Zustand state management
    └── windows/       # Individual window apps
        ├── Admin.jsx
        ├── Contact.jsx
        ├── Finder.jsx
        ├── Photos.jsx
        ├── Resume.jsx
        ├── Safari.jsx
        └── Terminal.jsx
```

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
| **Animations** | GSAP 3 + `@gsap/react` |
| **State Management** | Zustand 5 + Immer |
| **Backend** | Node.js, Express 5, Multer |
| **ORM** | Prisma 5 |
| **Database** | PostgreSQL (hosted on Neon) |
| **Cloud Storage** | Cloudinary |
| **Icons** | Lucide React |
| **Utilities** | clsx, dayjs, react-tooltip |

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

### Update personal info

Edit `src/constants/index.js` to change:
- About Me description
- Social links (fallback data)
- Finder folder structures and default projects

### Update your resume

Replace the Google Drive embed URL in `src/windows/Resume.jsx`:

```jsx
src="https://drive.google.com/file/d/YOUR_FILE_ID/preview"
```

### Manage content (projects, blog posts, photos)

Type `admin` in the Terminal window inside the running app. You can create, update, and delete all content directly in your database — no code edits needed.

### Terminal commands

The built-in Terminal supports custom commands defined in `src/windows/Terminal.jsx`. Add your own commands by extending the command handler map.

---

## � Deployment

The site and the API deploy together as one [Vercel](https://vercel.com/) project, with the database on [Neon](https://neon.tech/).

1. Import the repository into Vercel. `vercel.json` sets the framework and sends `/api` requests to the Express app.
2. Add `DATABASE_URL`, `ADMIN_SECRET` and the three `CLOUDINARY_` variables to the project's environment variables. Use Neon's **pooled** connection string.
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
