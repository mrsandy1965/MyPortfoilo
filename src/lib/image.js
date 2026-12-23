// Asks Cloudinary for a resized, compressed copy. Other addresses are returned unchanged.
export const sized = (url = '', transform = 'c_limit,w_1200') =>
    /res\.cloudinary\.com\/.+\/image\/upload\/v?\d/.test(url)
        ? url.replace('/image/upload/', `/image/upload/f_auto,q_auto,${transform}/`)
        : url;
