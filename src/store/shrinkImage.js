// Vercel rejects requests over 4.5 MB, so larger photos are scaled down before upload.
const MAX_BYTES = 4 * 1024 * 1024;
const MAX_SIDES = [2400, 1800, 1200];

const shrinkImage = async (file) => {
    if (file.size <= MAX_BYTES) return file;

    let bitmap;
    try {
        bitmap = await createImageBitmap(file);
    } catch {
        throw new Error('This image is over 4 MB and could not be resized. Try a JPG or PNG.');
    }

    for (const maxSide of MAX_SIDES) {
        const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
        if (blob && blob.size <= MAX_BYTES) {
            return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
        }
    }
    throw new Error('This image is too large to upload, even after resizing.');
};

export default shrinkImage;
