// Shown only when neither the saved content nor the API is available. Manage content in Admin.
export const socials = [
  { id: 1, text: "Github", icon: "/icons/github.svg", bg: "#24292f", link: "https://github.com/mrsandy1965" },
  { id: 2, text: "Email", icon: "/icons/atom.svg", bg: "#1f7a5c", link: "mailto:8055sandesh8055@gmail.com" },
  { id: 4, text: "LinkedIn", icon: "/icons/linkedin.svg", bg: "#0a66c2", link: "https://www.linkedin.com/in/sandesh-lendve" },
];

export const albums = [
  { tag: "all", title: "All photos" },
  { tag: "favorites", title: "Favourites" },
  { tag: "memories", title: "Memories" },
  { tag: "places", title: "Places" },
  { tag: "people", title: "People" },
];

// Every app the desktop can open. `dock: false` keeps it out of the dock and home screen.
export const apps = [
  { id: "projects", title: "Projects", width: 980, height: 660 },
  { id: "about", title: "About", width: 760, height: 660 },
  { id: "resume", title: "Résumé", width: 820, height: 700 },
  { id: "robot", title: "Robot lab", width: 400, height: 700, side: "right" },
  { id: "photos", title: "Photos", width: 860, height: 620 },
  { id: "reading", title: "Reading list", width: 720, height: 560, dock: false },
  { id: "terminal", title: "Terminal", width: 720, height: 460 },
  { id: "contact", title: "Contact", width: 620, height: 580 },
  { id: "settings", title: "Settings", width: 420, height: 520, dock: false },
  { id: "admin", title: "Admin", width: 900, height: 660, dock: false },
];

export const MATS = [
  { id: "green", title: "Green", light: "#1e6f5c", dark: "#0e382e" },
  { id: "blue", title: "Blue", light: "#24509c", dark: "#13294f" },
  { id: "graphite", title: "Graphite", light: "#454c50", dark: "#1d2123" },
  { id: "pink", title: "Pink", light: "#a83f64", dark: "#4d1c30" },
];
