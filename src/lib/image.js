// The pictures in public/images that the build made smaller copies of, by address. Filled in by scripts/pictures.js.
const made = typeof __PICTURES__ === 'undefined' ? {} : __PICTURES__;
export const WIDTHS = [320, 960, 1400];

// A smaller, compressed copy: from Cloudinary, or made at build time. Other addresses are returned unchanged.
export const sized = (url = '', transform = 'c_limit,w_1200', pictures = made) => {
    if (/res\.cloudinary\.com\/.+\/image\/upload\/v?\d/.test(url)) return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,${transform}/`);
    if (!Object.hasOwn(pictures, url)) return url;
    const wanted = Number(/w_(\d+)/.exec(transform)?.[1]);
    return `/assets/${pictures[url]}-${WIDTHS.find((width) => width >= wanted) ?? WIDTHS.at(-1)}.webp`;
};

export const SLIDE = 'c_fill,g_north,w_960,h_600';
