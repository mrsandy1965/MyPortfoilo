const navLinks = [
  {
    id: 1,
    name: "Projects",
    type: "finder",
  },
  {
    id: 3,
    name: "Contact",
    type: "contact",
  },
  {
    id: 4,
    name: "Resume",
    type: "resume",
  },
];

const navIcons = [
  {
    id: 1,
    img: "/icons/wifi.svg",
  },
  {
    id: 2,
    img: "/icons/search.svg",
  },
  {
    id: 3,
    img: "/icons/user.svg",
  },
  {
    id: 4,
    img: "/icons/mode.svg",
  },
];

const dockApps = [
  {
    id: "finder",
    name: "Portfolio", // was "Finder"
    icon: "finder.png",
    canOpen: true,
  },
  {
    id: "safari",
    name: "Articles", // was "Safari"
    icon: "safari.png",
    canOpen: true,
  },
  {
    id: "photos",
    name: "Gallery", // was "Photos"
    icon: "photos.png",
    canOpen: true,
  },
  {
    id: "contact",
    name: "Contact", // or "Get in touch"
    icon: "contact.png",
    canOpen: true,
  },
  {
    id: "terminal",
    name: "Skills", // was "Terminal"
    icon: "terminal.png",
    canOpen: true,
  },
  {
    id: "trash",
    name: "Archive", // was "Trash"
    icon: "trash.png",
    canOpen: false,
  },
];

// Shown only when neither the saved content nor the API is available. Manage content in the Admin window.
const blogPosts = [];

const techStack = [];

const socials = [
  {
    id: 1,
    text: "Github",
    icon: "/icons/github.svg",
    bg: "#f4656b",
    link: "https://github.com/mrsandy1965",
  },
  {
    id: 4,
    text: "LinkedIn",
    icon: "/icons/linkedin.svg",
    bg: "#05b6f6",
    link: "https://www.linkedin.com/in/sandesh-lendve",
  },
];

const photosLinks = [
  {
    id: 1,
    icon: "/icons/gicon1.svg",
    title: "Library",
    tag: "all",
  },
  {
    id: 2,
    icon: "/icons/gicon2.svg",
    title: "Memories",
    tag: "memories",
  },
  {
    id: 3,
    icon: "/icons/file.svg",
    title: "Places",
    tag: "places",
  },
  {
    id: 4,
    icon: "/icons/gicon4.svg",
    title: "People",
    tag: "people",
  },
  {
    id: 5,
    icon: "/icons/gicon5.svg",
    title: "Favorites",
    tag: "favorites",
  },
];

const gallery = [];

export {
  navLinks,
  navIcons,
  dockApps,
  blogPosts,
  techStack,
  socials,
  photosLinks,
  gallery,
};

const WORK_LOCATION = {
  id: 1,
  type: "work",
  name: "Work",
  icon: "/icons/work.svg",
  kind: "folder",
  children: [], // filled from the database
};

const ABOUT_LOCATION = {
  id: 2,
  type: "about",
  name: "About me",
  icon: "/icons/info.svg",
  kind: "folder",
  children: [
    {
      id: 4,
      name: "about-me.txt",
      icon: "/images/txt.png",
      kind: "file",
      fileType: "txt",
      position: "top-60 left-5",
      subtitle: "Meet the Developer Behind the Code",
      description: [
        "Hey there! 👋 I'm Sandesh, CS student who loves building cool stuff—whether it's web apps, mobile experiences, or tinkering with IoT and AI.",
        "I've worked on real projects, love collaborating with teams, and enjoy helping others level up their skills.",
        "When I'm not coding, you'll probably find me solving competitive programming problems or automating something that definitely didn't need automating. 🤖",
      ],
    },
  ],
};

const RESUME_LOCATION = {
  id: 3,
  type: "resume",
  name: "Resume",
  icon: "/icons/file.svg",
  kind: "folder",
  children: [
    {
      id: 1,
      name: "Resume.pdf",
      icon: "/images/pdf.png",
      kind: "file",
      fileType: "pdf",
      // you can add `href` if you want to open a hosted resume
      // href: "/your/resume/path.pdf",
    },
  ],
};

const TRASH_LOCATION = {
  id: 4,
  type: "trash",
  name: "Trash",
  icon: "/icons/trash.svg",
  kind: "folder",
  children: [
    {
      id: 1,
      name: "trash1.png",
      icon: "/images/image.png",
      kind: "file",
      fileType: "img",
      position: "top-10 left-10",
      imageUrl: "/images/trash-1.png",
    },
    {
      id: 2,
      name: "trash2.png",
      icon: "/images/image.png",
      kind: "file",
      fileType: "img",
      position: "top-40 left-80",
      imageUrl: "/images/trash-2.png",
    },
  ],
};

export const locations = {
  work: WORK_LOCATION,
  about: ABOUT_LOCATION,
  resume: RESUME_LOCATION,
  trash: TRASH_LOCATION,
};

const INITIAL_Z_INDEX = 1000;

const WINDOW_CONFIG = {
  finder: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null, width: 800, height: 600 },
  contact: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null, width: 800, height: 600 },
  resume: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null, width: 900, height: 700 },
  safari: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null, width: 1000, height: 700 },
  photos: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null, width: 900, height: 700 },
  terminal: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null, width: 800, height: 500 },
  txtfile: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null, width: 700, height: 500 },
  imgfile: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null, width: 800, height: 600 },
  admin: { isOpen: false, zIndex: INITIAL_Z_INDEX, data: null, width: 800, height: 600 },
};

export { INITIAL_Z_INDEX, WINDOW_CONFIG };