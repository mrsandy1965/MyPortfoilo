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

// Every app the desktop can open. `dock: false` keeps it out of the dock, `hidden` out of every list, `last` ends the first group in the dock.
export const apps = [
  { id: "projects", title: "Projects", width: 1000, height: 640 },
  { id: "about", title: "About", width: 760, height: 660 },
  { id: "resume", title: "Résumé", width: 820, height: 700 },
  { id: "contact", title: "Contact", width: 620, height: 690, last: true },
  { id: "browser", title: "Browser", width: 1060, height: 700 },
  { id: "flow", title: "NextFlow mini", width: 1040, height: 640 },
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
