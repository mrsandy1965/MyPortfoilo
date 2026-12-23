import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SLIDE, sized } from '#lib/image';
import { techOf } from '#lib/stack';
import useWindowStore from '#store/window';

const SWIPE = 36;

// Projects in a row that turns: the one in front faces you, the others lean away on both sides.
const Showcase = ({ projects }) => {
    const openWindow = useWindowStore((s) => s.openWindow);
    const [at, setAt] = useState(0);
    const [broken, setBroken] = useState([]);
    const from = useRef(null); // where a swipe began
    const swiped = useRef(false);
    const items = projects.filter(({ image, slug, down }) => image && !down && !broken.includes(slug));
    const count = items.length;
    if (!count) return null;

    const front = ((at % count) + count) % count;
    const item = items[front];
    // Steps from the front, the short way round.
    const stepsTo = (i) => {
        const gap = (((i - front) % count) + count) % count;
        return gap > count / 2 ? gap - count : gap;
    };
    const press = (i) => {
        if (swiped.current) return;
        const steps = stepsTo(i);
        if (steps) setAt(at + steps);
        else openWindow('projects', item.slug);
    };
    const release = (e) => {
        if (from.current === null) return;
        const moved = e.clientX - from.current;
        from.current = null;
        swiped.current = Math.abs(moved) > SWIPE;
        if (swiped.current) setAt(at + (moved < 0 ? 1 : -1));
        // The click that ends the swipe comes right after this, and must not open anything.
        setTimeout(() => { swiped.current = false; }, 0);
    };

    return (
        <section className="showcase" aria-label="Projects" aria-roledescription="carousel"
            onKeyDown={(e) => {
                const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                if (step) { e.preventDefault(); setAt(at + step); }
            }}>
            <div className="stage" onPointerDown={(e) => { from.current = e.clientX; }} onPointerUp={release} onPointerCancel={() => { from.current = null; }}>
                {items.map(({ slug, title, image }, i) => {
                    const steps = stepsTo(i);
                    return (
                        <button key={slug} type="button" className="slide" data-front={!steps} tabIndex={steps ? -1 : 0} aria-hidden={Math.abs(steps) > 2 || undefined}
                            aria-label={steps ? `Show ${title}` : `Open ${title}`} onClick={() => press(i)}
                            style={{ '--side': Math.sign(steps), '--far': Math.max(0, Math.abs(steps) - 1), '--away': Math.min(1, Math.abs(steps)), zIndex: 10 - Math.abs(steps), opacity: Math.abs(steps) > 2 ? 0 : 1 }}>
                            <img src={sized(image, SLIDE)} fetchPriority={steps ? 'low' : 'high'} alt="" draggable="false" onError={() => setBroken((all) => [...all, slug])} />
                        </button>
                    );
                })}
            </div>
            <div className="caption">
                <button type="button" onClick={() => setAt(at - 1)} aria-label="Previous project"><ChevronLeft aria-hidden="true" /></button>
                <button type="button" className="caption-text" onClick={() => openWindow('projects', item.slug)}>
                    <span key={item.slug} aria-live="polite">
                        <strong>{item.title}</strong>
                        <span>{item.subtitle || techOf(item.project).slice(0, 3).join(', ')}</span>
                    </span>
                </button>
                <button type="button" onClick={() => setAt(at + 1)} aria-label="Next project"><ChevronRight aria-hidden="true" /></button>
            </div>
        </section>
    );
};

export default Showcase;
