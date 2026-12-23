import { useCallback, useEffect, useRef, useState } from 'react';
import { CAR, ROAD, VIEW, clampToRoad, newRace, playerY, scoreOf, stepRace } from '#lib/racer';
import { useCommand } from '#store/ui';
import useWindowStore, { frontWindow } from '#store/window';

const BEST = 'portfolio-racer-best';
const HAND_SPEED = 430; // pixels a second with a key held down
const KEYS = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
const canTilt = typeof DeviceOrientationEvent !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

const readBest = () => { try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; } };

const drawCar = (g, x, y, [body, edge, stripe]) => {
    const box = (left, top, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x + left, y + top, w, h, r); g.fill(); };
    box(0, 0, CAR.w, CAR.h, 10, edge);
    box(3, 3, CAR.w - 6, CAR.h - 6, 8, body);
    box(18, 3, CAR.w - 36, CAR.h - 6, 5, stripe);
    box(10, 18, CAR.w - 20, 30, 6, 'rgb(255 255 255 / 0.85)');
    box(10, 6, 14, 8, 4, '#ffe66d'); box(CAR.w - 24, 6, 14, 8, 4, '#ffe66d');
    box(10, CAR.h - 14, 14, 8, 4, '#ff4d4d'); box(CAR.w - 24, CAR.h - 14, 14, 8, 4, '#ff4d4d');
};
const MINE = ['#4c8bff', '#163a85', '#8af5ff'];
const TRAFFIC = ['#ff6b6b', '#702323', '#fbc531'];

const draw = (canvas, race) => {
    const g = canvas.getContext('2d');
    const ratio = (window.devicePixelRatio || 1) * (canvas.clientWidth / VIEW.w);
    if (canvas.width !== Math.round(VIEW.w * ratio)) { canvas.width = Math.round(VIEW.w * ratio); canvas.height = Math.round(VIEW.h * ratio); }
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.fillStyle = '#17512f';
    g.fillRect(0, 0, VIEW.w, VIEW.h);
    g.fillStyle = '#2b2f33';
    g.fillRect(ROAD.x - 5, 0, ROAD.w + 10, VIEW.h);
    g.fillStyle = '#f3f5ef';
    g.fillRect(ROAD.x - 2, 0, 3, VIEW.h);
    g.fillRect(ROAD.x + ROAD.w - 1, 0, 3, VIEW.h);
    g.globalAlpha = 0.6;
    for (let y = (race.road % 80) - 80; y < VIEW.h; y += 80) g.fillRect(VIEW.w / 2 - 2, y, 4, 42);
    g.globalAlpha = 1;
    race.cars.forEach(({ x, y }) => drawCar(g, x, y, TRAFFIC));
    drawCar(g, race.x, playerY, MINE);
};

const Racer = () => {
    const canvas = useRef(null);
    const root = useRef(null);
    const race = useRef(null);
    const held = useRef(new Set());
    const lean = useRef(0); // how far the phone is tilted, in degrees
    const [phase, setPhase] = useState('ready'); // 'ready', 'racing' or 'crashed'
    const [facts, setFacts] = useState({ score: 0, distance: 0, overtakes: 0 });
    const [best, setBest] = useState(readBest);
    const [tilting, setTilting] = useState(false);
    const front = useWindowStore((s) => frontWindow(s.windows) === 'racer');

    const start = useCallback(() => {
        race.current = newRace();
        held.current.clear();
        setFacts({ score: 0, distance: 0, overtakes: 0 });
        setPhase('racing');
        root.current?.focus({ preventScroll: true });
    }, []);
    useCommand('racer', { restart: start });

    // The race waits while another window is in front.
    useEffect(() => {
        race.current ??= newRace();
        if (phase !== 'racing' || !front) { draw(canvas.current, race.current); return; }
        let frame;
        let last = performance.now();
        let ticks = 0;
        const tick = (now) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            const push = [...held.current].reduce((sum, key) => sum + KEYS[key], 0) * HAND_SPEED + lean.current * 16;
            const next = stepRace({ ...race.current, target: clampToRoad(race.current.target + push * dt) }, dt);
            race.current = next;
            draw(canvas.current, next);
            ticks += 1;
            if (ticks % 8 === 0 || next.crashed) setFacts({ score: scoreOf(next), distance: next.distance, overtakes: next.overtakes });
            if (next.crashed) {
                setPhase('crashed');
                setBest((before) => {
                    const top = Math.max(before, scoreOf(next));
                    try { localStorage.setItem(BEST, String(top)); } catch { /* the score lasts until the page is closed */ }
                    return top;
                });
                return;
            }
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [phase, front]);

    useEffect(() => {
        const observer = new ResizeObserver(() => { if (canvas.current && race.current) draw(canvas.current, race.current); });
        observer.observe(canvas.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!tilting) return;
        const onTilt = (e) => { const gamma = e.gamma ?? 0; lean.current = Math.abs(gamma) < 2 ? 0 : Math.max(-30, Math.min(30, gamma)); };
        window.addEventListener('deviceorientation', onTilt);
        return () => { window.removeEventListener('deviceorientation', onTilt); lean.current = 0; };
    }, [tilting]);

    const tilt = async () => {
        // iPhones ask the visitor first.
        const answer = await DeviceOrientationEvent.requestPermission?.().catch(() => 'denied') ?? 'granted';
        setTilting(answer === 'granted');
        start();
    };

    const steerTo = (e) => {
        if (phase !== 'racing' || (e.type === 'pointermove' && e.pointerType === 'mouse' && !e.buttons)) return;
        const box = canvas.current.getBoundingClientRect();
        race.current.target = clampToRoad(((e.clientX - box.left) / box.width) * VIEW.w - CAR.w / 2);
    };
    const onKeyDown = (e) => {
        if (KEYS[e.code]) { e.preventDefault(); held.current.add(e.code); }
        if (phase !== 'racing' && e.key === 'Enter' && e.target === root.current) start();
    };

    return (
        <div className="racer" ref={root} tabIndex={-1} onKeyDown={onKeyDown} onKeyUp={(e) => held.current.delete(e.code)} onBlur={() => held.current.clear()}>
            <div className="racer-road">
                <canvas ref={canvas} role="img" aria-label="A road seen from above, with your blue car and traffic ahead" onPointerDown={steerTo} onPointerMove={steerTo} />
                <dl className="racer-facts">
                    <div><dt>Score</dt><dd>{facts.score}</dd></div>
                    <div><dt>Distance</dt><dd>{facts.distance.toFixed(1)} km</dd></div>
                    <div><dt>Overtakes</dt><dd>{facts.overtakes}</dd></div>
                </dl>
                {phase !== 'racing' && (
                    <div className="racer-card">
                        <h3>{phase === 'crashed' ? 'Crash!' : 'Car Racer'}</h3>
                        <p>{phase === 'crashed'
                            ? `You scored ${facts.score}. Your best is ${best}.`
                            : 'I built this for phones with React Native, where you tilt to steer. Here the arrow keys or your finger steer, and the road gets faster.'}</p>
                        <button type="button" className="button button-main" onClick={start}>{phase === 'crashed' ? 'Race again' : 'Start'}</button>
                        {canTilt && !tilting && <button type="button" className="button" onClick={tilt}>Steer by tilting</button>}
                        <a className="link" href="https://github.com/mrsandy1965/car-racer" target="_blank" rel="noopener noreferrer">See the phone version’s code</a>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Racer;
