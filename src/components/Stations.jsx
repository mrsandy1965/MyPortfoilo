import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import useWindowStore from '#store/window';
import { useRun } from '#lib/live';
import { placeLabels } from '#lib/stations';
import { sized } from '#lib/image';

const CARD = { w: 270, h: 256 };
const PLAIN_CARD = { w: 270, h: 180 };
const BLOCKS = '.intro h1 span, .intro p, .intro button, .dock, .desk-icons, .widgets';

// Where the text itself is, not the box around it.
const boxOf = (node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const { x, y, width, height } = (node.matches('h1 span, p') ? range : node).getBoundingClientRect();
    return { x, y, w: width, h: height };
};
const blockers = () => [...document.querySelectorAll(BLOCKS)].map(boxOf);

const Card = ({ station, at, index, samples, area, ...events }) => {
    const [failed, setFailed] = useState(false);
    const pictured = station.image && !failed && area.h > 740; // short screens have no room for a picture
    const [spot] = useState(() => {
        const ahead = Array.from({ length: 45 }, (_, i) => samples[(index + i) % samples.length]);
        const names = [...document.querySelectorAll('.stops button')].map(boxOf);
        return placeLabels([{ ...at, ...(pictured ? CARD : PLAIN_CARD) }], samples, [...blockers(), ...names], { ...area, h: area.h - 84 }, { ahead, gaps: [18, 50, 90, 130] })[0];
    });
    return (
        <button type="button" tabIndex={-1} className="stop-card" style={{ left: spot.x, top: spot.y, width: CARD.w }} aria-hidden="true" {...events}>
            {pictured && (
                <img src={sized(station.image, 'c_fill,g_north,w_540,h_338')} alt="" onError={() => setFailed(true)} />
            )}
            <span className="stop-card-kind">{station.kind}</span>
            <strong>{station.title}</strong>
            <span>{station.text}</span>
        </button>
    );
};

// The names along the line. The one the robot is passing lights up; pointing at one shows a card.
const Stations = ({ stations, stops, samples, area, quiet }) => {
    const openWindow = useWindowStore((s) => s.openWindow);
    const passing = useRun((s) => s.station);
    const [picked, setPicked] = useState(null);
    const [spots, setSpots] = useState([]);
    const ref = useRef(null);
    const timer = useRef(null);

    useLayoutEffect(() => {
        const place = () => {
            const labels = [...ref.current.querySelectorAll('button')].map((node, i) => ({ ...boxOf(node), ...samples[stops[i]] }));
            setSpots(placeLabels(labels, samples, blockers(), area));
        };
        place();
        document.fonts?.ready.then(() => { if (ref.current) place(); });
    }, [samples, stops, area]);

    // A short wait before letting go, so the pointer can cross from the name to the card.
    const pick = (i) => { clearTimeout(timer.current); setPicked(i); };
    const release = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setPicked(null), 140); };
    useEffect(() => () => clearTimeout(timer.current), []);

    const shown = picked ?? (quiet ? null : passing);
    const at = picked !== null && samples[stops[picked]];

    return (
        <>
            <ul className="stops" ref={ref} aria-label="Stops along the line">
                {stations.map((station, i) => (
                    <li key={station.id}>
                        <button
                            type="button"
                            data-shown={shown === i}
                            style={spots[i] ? { left: spots[i].x, top: spots[i].y } : { visibility: 'hidden' }}
                            onClick={() => openWindow(...station.open)}
                            onPointerEnter={() => pick(i)} onPointerLeave={release}
                            onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) pick(i); }} onBlur={release}
                        >
                            {station.title}
                        </button>
                    </li>
                ))}
            </ul>
            {at && (
                <Card key={stations[picked].id} station={stations[picked]} at={at} index={stops[picked]} samples={samples} area={area}
                    onClick={() => openWindow(...stations[picked].open)} onPointerEnter={() => pick(picked)} onPointerLeave={release} />
            )}
        </>
    );
};

export default Stations;
