import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import useContentStore from '#store/content';
import { albums } from '#constants';
import { sized } from '#lib/image';
import { formatDate } from '#lib/text';

const inAlbum = (photo, tag) =>
    tag === 'all' || (tag === 'favorites' ? photo.isFavorite : photo.tags?.includes(tag));

const Viewer = ({ photos, index, onMove, onClose }) => {
    const ref = useRef(null);
    const photo = photos[index];
    useEffect(() => { ref.current?.focus(); }, []);
    const step = (by) => onMove((index + by + photos.length) % photos.length);

    return (
        <div className="viewer" ref={ref} tabIndex={-1} role="group" aria-label={photo.title}
            onKeyDown={(e) => {
                if (e.key === 'ArrowRight') step(1);
                if (e.key === 'ArrowLeft') step(-1);
                if (e.key === 'Escape') onClose();
            }}>
            <img src={sized(photo.img, 'c_limit,w_1600,h_1600')} alt={photo.title} />
            <p><strong>{photo.title.trim()}</strong> {formatDate(photo.date)}</p>
            <button type="button" className="viewer-close" onClick={onClose} aria-label="Back to all photos"><X /></button>
            {photos.length > 1 && (
                <>
                    <button type="button" className="viewer-prev" onClick={() => step(-1)} aria-label="Previous photo"><ChevronLeft /></button>
                    <button type="button" className="viewer-next" onClick={() => step(1)} aria-label="Next photo"><ChevronRight /></button>
                </>
            )}
        </div>
    );
};

const Photos = () => {
    const gallery = useContentStore((s) => s.gallery);
    const [album, setAlbum] = useState('all');
    const [open, setOpen] = useState(null);
    const shown = gallery.filter((photo) => inAlbum(photo, album));
    const filled = albums.filter(({ tag }) => gallery.some((photo) => inAlbum(photo, tag)));

    if (open !== null && shown[open]) {
        return <Viewer photos={shown} index={open} onMove={setOpen} onClose={() => setOpen(null)} />;
    }

    return (
        <div className="page page-wide">
            <div className="segmented" role="group" aria-label="Albums">
                {filled.map(({ tag, title }) => (
                    <button key={tag} type="button" aria-pressed={album === tag} onClick={() => setAlbum(tag)}>{title}</button>
                ))}
            </div>
            {!shown.length && <p className="empty">No photos yet.</p>}
            <ul className="photos">
                {shown.map((photo, i) => (
                    <li key={photo.id}>
                        <button type="button" onClick={() => setOpen(i)}>
                            <img src={sized(photo.img, 'c_limit,w_600')} alt={photo.title} loading="lazy" />
                            <span>{photo.title.trim()}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Photos;
