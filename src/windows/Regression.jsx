import { useEffect, useMemo, useRef, useState } from 'react';
import { bestLine, descendOnce, errorOf, errorsAt, makePoints } from '#lib/regression';
import { useCommand } from '#store/ui';
import { playground } from '#owner';

const { about, code } = playground.regression;

const DATA = { x: [0, 10], y: [-12, 34] };
const MAP = { m: [-3, 7], b: [-10, 16] };
const RATES = [{ rate: 0.001, name: '0.001, too small' }, { rate: 0.01, name: '0.01, works' }, { rate: 0.1, name: '0.1, too big' }];
const STEPS = 50;
const W = 420;
const H = 280;
const PAD = { left: 38, right: 12, top: 10, bottom: 30 };

const scale = ([from, to], a, b) => (value) => a + ((value - from) / (to - from)) * (b - a);
const across = (range) => scale(range, PAD.left, W - PAD.right);
const up = (range) => scale(range, H - PAD.bottom, PAD.top);
const back = ([from, to], a, b) => (pixel) => from + ((pixel - a) / (b - a)) * (to - from);
const plotPoint = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    return { px: ((e.clientX - box.left) / box.width) * W, py: ((e.clientY - box.top) / box.height) * H };
};
const short = (value) => (value >= 1000 ? value.toExponential(1).replace('e+', ' × 10^') : value.toFixed(2));

const Axes = ({ xs, ys, x, y, xName, yName, text = String }) => (
    <g className="axes">
        {ys.map((v) => <g key={v}><line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} /><text x={PAD.left - 6} y={y(v) + 4} textAnchor="end">{text(v)}</text></g>)}
        {xs.map((v) => <text key={v} x={x(v)} y={H - PAD.bottom + 15} textAnchor="middle">{v}</text>)}
        <text x={W - PAD.right} y={H - 2} textAnchor="end">{xName}</text>
        {yName && <text x={PAD.left + 5} y={PAD.top + 10}>{yName}</text>}
    </g>
);

const FitChart = ({ points, line, onAdd }) => {
    const x = across(DATA.x);
    const y = up(DATA.y);
    const [near, setNear] = useState(null);
    const find = (e) => {
        const { px, py } = plotPoint(e);
        const gap = (p) => Math.hypot(x(p.x) - px, y(p.y) - py);
        const closest = points.reduce((best, p) => (gap(p) < gap(best) ? p : best), points[0]);
        setNear(gap(closest) < 16 ? closest : null);
    };
    const add = (e) => {
        const { px, py } = plotPoint(e);
        const point = { x: back(DATA.x, PAD.left, W - PAD.right)(px), y: back(DATA.y, H - PAD.bottom, PAD.top)(py) };
        if (point.x >= 0 && point.x <= 10 && point.y >= DATA.y[0] && point.y <= DATA.y[1]) onAdd(point);
    };
    return (
        <figure className="plot">
            <figcaption>The points and your line{near && <span>x {near.x.toFixed(1)}, y {near.y.toFixed(1)}, off by {Math.abs(near.y - line.m * near.x - line.b).toFixed(1)}</span>}</figcaption>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${points.length} points and the line y = ${line.m.toFixed(2)} x + ${line.b.toFixed(2)}`} onPointerMove={find} onPointerLeave={() => setNear(null)} onClick={add} style={{ cursor: 'copy' }}>
                <clipPath id="fit-area"><rect x={PAD.left} y={PAD.top} width={W - PAD.left - PAD.right} height={H - PAD.top - PAD.bottom} /></clipPath>
                <Axes xs={[0, 2, 4, 6, 8, 10]} ys={[-10, 0, 10, 20, 30]} x={x} y={y} xName="x" yName="y" />
                <g clipPath="url(#fit-area)">
                    {points.map((p, i) => <line key={i} className="miss" x1={x(p.x)} x2={x(p.x)} y1={y(p.y)} y2={y(line.m * p.x + line.b)} />)}
                    {points.map((p, i) => <circle key={i} className="dot" cx={x(p.x)} cy={y(p.y)} r={p === near ? 6 : 4} />)}
                    <line className="fit" x1={x(0)} y1={y(line.b)} x2={x(10)} y2={y(line.m * 10 + line.b)} />
                </g>
            </svg>
        </figure>
    );
};

// Every possible line is one spot on this map. Darker means less error.
const ErrorMap = ({ points, line, trail, onPick }) => {
    const canvas = useRef(null);
    const [over, setOver] = useState(null);
    const best = useMemo(() => bestLine(points), [points]);
    const x = across(MAP.m);
    const y = up(MAP.b);

    useEffect(() => {
        const size = 64;
        const g = canvas.current.getContext('2d');
        const image = g.createImageData(size, size);
        const low = Math.log(errorOf(points, best) + 1);
        const high = Math.log(errorOf(points, { m: MAP.m[0], b: MAP.b[0] }) + 1);
        const [light, dark] = [[226, 234, 252], [22, 48, 140]];
        for (let row = 0; row < size; row++) {
            for (let col = 0; col < size; col++) {
                const m = MAP.m[0] + ((col + 0.5) / size) * (MAP.m[1] - MAP.m[0]);
                const b = MAP.b[1] - ((row + 0.5) / size) * (MAP.b[1] - MAP.b[0]);
                // Ten bands, like the lines on a hill map.
                const height = Math.min(1, (Math.log(errorOf(points, { m, b }) + 1) - low) / (high - low));
                const t = Math.floor(height * 10) / 9;
                light.forEach((_, i) => { image.data[(row * size + col) * 4 + i] = dark[i] + (light[i] - dark[i]) * Math.min(1, t); });
                image.data[(row * size + col) * 4 + 3] = 255;
            }
        }
        g.putImageData(image, 0, 0);
    }, [points, best]);

    const lineAt = (e) => {
        const { px, py } = plotPoint(e);
        const m = back(MAP.m, PAD.left, W - PAD.right)(px);
        const b = back(MAP.b, H - PAD.bottom, PAD.top)(py);
        return m >= MAP.m[0] && m <= MAP.m[1] && b >= MAP.b[0] && b <= MAP.b[1] ? { m, b } : null;
    };
    const inside = (p) => p.m >= MAP.m[0] && p.m <= MAP.m[1] && p.b >= MAP.b[0] && p.b <= MAP.b[1];
    const path = trail.filter(inside).map((p) => `${x(p.m).toFixed(1)} ${y(p.b).toFixed(1)}`).join('L');

    return (
        <figure className="plot">
            <figcaption>The error of every line{over && <span>slope {over.m.toFixed(1)}, start {over.b.toFixed(1)}, error {short(errorOf(points, over))}</span>}</figcaption>
            <div className="error-map">
                <canvas ref={canvas} width="64" height="64" style={{
                    left: `${(PAD.left / W) * 100}%`, top: `${(PAD.top / H) * 100}%`,
                    width: `${((W - PAD.left - PAD.right) / W) * 100}%`, height: `${((H - PAD.top - PAD.bottom) / H) * 100}%`,
                }} />
                <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Map of the error. The lowest point is at slope ${best.m.toFixed(2)} and start ${best.b.toFixed(2)}.`}
                    onPointerMove={(e) => setOver(lineAt(e))} onPointerLeave={() => setOver(null)} onClick={(e) => { const next = lineAt(e); if (next) onPick(next); }}>
                    <g className="axes">
                        {[-2, 0, 2, 4, 6].map((v) => <text key={v} x={x(v)} y={H - PAD.bottom + 15} textAnchor="middle">{v}</text>)}
                        {[-10, 0, 10].map((v) => <text key={v} x={PAD.left - 6} y={y(v) + 4} textAnchor="end">{v}</text>)}
                        <text x={W - PAD.right} y={H - 2} textAnchor="end">slope (m)</text>
                    </g>
                    <text className="map-name" x={PAD.left + 7} y={PAD.top + 15}>start (b)</text>
                    {inside(best) && <g className="best"><circle cx={x(best.m)} cy={y(best.b)} r="9" /><text x={x(best.m) + 15} y={y(best.b) + 5}>best</text></g>}
                    {path && <path className="trail" d={`M${path}`} />}
                    {inside(line) && <circle className="here" cx={x(line.m)} cy={y(line.b)} r="6" />}
                </svg>
            </div>
        </figure>
    );
};

// Three learning rates from the same start. The scale goes up in tens, because the big one runs away.
const RateChart = ({ points }) => {
    const runs = useMemo(() => RATES.map(({ rate, name }) => ({ name, errors: errorsAt(points, rate, STEPS) })), [points]);
    const [at, setAt] = useState(null);
    const x = across([0, STEPS - 1]);
    const y = up([-1, 6]);
    const spot = (error) => y(Math.max(-1, Math.log10(error)));
    return (
        <figure className="plot">
            <figcaption>Error after each step, at three learning rates{at !== null && <span>step {at}</span>}</figcaption>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="With 0.001 the error falls slowly, with 0.01 it settles, and with 0.1 it grows without end"
                onPointerMove={(e) => setAt(Math.max(0, Math.min(STEPS - 1, Math.round(back([0, STEPS - 1], PAD.left, W - PAD.right)(plotPoint(e).px)))))} onPointerLeave={() => setAt(null)}>
                <clipPath id="rate-area"><rect x={PAD.left} y={PAD.top} width={W - PAD.left - PAD.right} height={H - PAD.top - PAD.bottom} /></clipPath>
                <Axes xs={[0, 10, 20, 30, 40]} ys={[0, 2, 4, 6]} x={x} y={y} xName="steps" text={(v) => (10 ** v).toLocaleString('en', { notation: 'compact' })} />
                <g clipPath="url(#rate-area)">
                    {at !== null && <line className="cross" x1={x(at)} x2={x(at)} y1={PAD.top} y2={H - PAD.bottom} />}
                    {runs.map(({ name, errors }, i) => (
                        <path key={name} className={`run run-${i + 1}`} d={`M${errors.map((error, step) => `${x(step).toFixed(1)} ${Math.max(-400, spot(error)).toFixed(1)}`).join('L')}`} />
                    ))}
                </g>
            </svg>
            <ul className="legend">
                {runs.map(({ name, errors }, i) => <li key={name}><i className={`run-${i + 1}`} />{name}{at !== null && <b>{short(errors[at])}</b>}</li>)}
            </ul>
        </figure>
    );
};

const Slider = ({ label, value, text, onChange, ...range }) => (
    <label className="tuner"><span>{label}</span><output>{text ?? value}</output>
        <input type="range" value={value} onChange={(e) => onChange(Number(e.target.value))} {...range} />
    </label>
);

const Regression = () => {
    const [setup, setSetup] = useState({ seed: 42, count: 50, noise: 1, outliers: false });
    const [added, setAdded] = useState([]);
    const [line, setLine] = useState({ m: 0, b: 0 });
    const [rate, setRate] = useState(0.01);
    const [trail, setTrail] = useState([]);
    const [steps, setSteps] = useState(0); // steps left to take
    const points = useMemo(() => [...makePoints(setup), ...added], [setup, added]);
    const error = errorOf(points, line);
    const lost = error > 1e5;

    // One step of gradient descent at a time, so the line can be seen moving.
    useEffect(() => {
        if (!steps) return;
        const frame = requestAnimationFrame(() => {
            const next = descendOnce(points, line, rate);
            const gone = errorOf(points, next) > 1e5;
            setLine(next);
            setTrail((before) => [...before, next]);
            setSteps(gone ? 0 : steps - 1);
        });
        return () => cancelAnimationFrame(frame);
    }, [steps, points, line, rate]);

    const pick = (next) => { setSteps(0); setTrail([]); setLine(next); };
    const descend = () => {
        const from = lost ? { m: 0, b: 0 } : line;
        setLine(from);
        setTrail([from]);
        setSteps(200);
    };
    const change = (values) => { setSteps(0); setTrail([]); setSetup({ ...setup, ...values }); };
    const fresh = () => { change({ seed: setup.seed + 1 }); setAdded([]); };
    useCommand('regression', { fresh, descend });

    return (
        <div className="regression">
            <div className="regression-controls">
                <p>Move the line until it fits, then let gradient descent do it. {about} {code && <a className="link" href={code.href} target="_blank" rel="noopener noreferrer">{code.text}</a>}</p>
                <dl className="laps">
                    <div><dt>Your line</dt><dd>y = {lost ? '?' : `${line.m.toFixed(2)}x ${line.b < 0 ? '−' : '+'} ${Math.abs(line.b).toFixed(2)}`}</dd></div>
                    <div><dt>Error (mean squared)</dt><dd>{short(error)}</dd></div>
                </dl>
                <Slider label="Slope (m)" min="-3" max="7" step="0.05" value={Math.max(-3, Math.min(7, line.m))} text={line.m.toFixed(2)} onChange={(m) => pick({ ...line, m })} />
                <Slider label="Start (b)" min="-10" max="16" step="0.1" value={Math.max(-10, Math.min(16, line.b))} text={line.b.toFixed(1)} onChange={(b) => pick({ ...line, b })} />
                <Slider label="Learning rate" min="0.001" max="0.05" step="0.001" value={rate} text={rate.toFixed(3)} onChange={(next) => { setSteps(0); setRate(next); }} />
                <button type="button" className="button button-main" onClick={descend} disabled={steps > 0}>{steps > 0 ? 'Stepping down' : 'Run gradient descent'}</button>
                {lost && <p role="status">The steps were too big, so every step made it worse. Try a smaller learning rate.</p>}
                <Slider label="Noise" min="0" max="5" step="0.1" value={setup.noise} text={setup.noise.toFixed(1)} onChange={(noise) => change({ noise })} />
                <Slider label="Points" min="10" max="150" step="10" value={setup.count} onChange={(count) => change({ count })} />
                <label className="switch"><span>Add two outliers</span><input type="checkbox" role="switch" checked={setup.outliers} onChange={(e) => change({ outliers: e.target.checked })} /></label>
                {added.length > 0 && <button type="button" className="button" onClick={() => { pick(line); setAdded([]); }}>Remove the {added.length === 1 ? 'point' : `${added.length} points`} you added</button>}
            </div>
            <div className="regression-plots">
                <FitChart points={points} line={line} onAdd={(point) => { pick(line); setAdded([...added, point]); }} />
                <ErrorMap points={points} line={line} trail={trail} onPick={pick} />
                <RateChart points={points} />
                <p className="hint">Press the first chart to add a point. Press the map to try the line at that spot. In the map, darker means less error.</p>
            </div>
        </div>
    );
};

export default Regression;
