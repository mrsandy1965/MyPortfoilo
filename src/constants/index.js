import { contributions, playground, profile } from '../owner/index.js';

export const albums = [
  { tag: "all", title: "All photos" },
  { tag: "favorites", title: "Favourites" },
  { tag: "memories", title: "Memories" },
  { tag: "places", title: "Places" },
  { tag: "people", title: "People" },
];

// Every app the desktop can open. `dock: false` keeps it out of the dock, `hidden` out of every list, `last` ends the first group in the dock.
const all = [
  { id: "projects", title: "Projects", width: 1000, height: 640 },
  { id: "about", title: "About", width: 760, height: 660 },
  { id: "resume", title: "Résumé", width: 820, height: 700 },
  { id: "contact", title: "Contact", width: 620, height: 690, last: true },
  { id: "browser", title: "Browser", width: 1060, height: 700 },
  { id: "flow", title: "Workflow", width: 1040, height: 640 },
  { id: "racer", title: "Car Racer", width: 400, height: 700 },
  { id: "regression", title: "Linear Regression", width: 960, height: 660 },
  { id: "opensource", title: "Open source", width: 900, height: 620 },
  { id: "terminal", title: "Terminal", width: 720, height: 460 },
  { id: "activity", title: "Activity Monitor", width: 860, height: 600, dock: false },
  { id: "photos", title: "Photos", width: 860, height: 620, dock: false },
  { id: "reading", title: "Reading list", width: 720, height: 560, dock: false },
  { id: "settings", title: "Settings", width: 420, height: 560, dock: false },
  { id: "admin", title: "Admin", width: 900, height: 660, dock: false, hidden: true },
];

const missing = (id) => playground[id]?.hide || (id === "opensource" && !contributions.length) || (id === "admin" && !profile.admin);
export const apps = all.filter(({ id }) => !missing(id)).map((app) => ({ ...app, title: playground[app.id]?.title ?? app.title }));
