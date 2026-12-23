// Mission Control: a place on screen for every open window, as large as they can all be.
const GAP = 34;
const LABEL = 34;

export const missionSlots = (rects, view) => {
    if (!rects.length) return [];
    let best = null;
    for (let cols = 1; cols <= rects.length; cols++) {
        const rows = Math.ceil(rects.length / cols);
        const cell = { w: (view.w - GAP * (cols + 1)) / cols, h: (view.h - GAP * (rows + 1)) / rows - LABEL };
        const scale = Math.min(1, ...rects.map(({ w, h }) => Math.min(cell.w / w, cell.h / h)));
        if (!best || scale > best.scale) best = { cols, rows, cell, scale };
    }
    const { cols, rows, cell, scale } = best;
    return rects.map((rect, i) => {
        const row = Math.floor(i / cols);
        const inRow = row === rows - 1 ? rects.length - row * cols : cols;
        const left = view.x + (view.w - inRow * cell.w - (inRow - 1) * GAP) / 2;
        const cx = left + (i % cols) * (cell.w + GAP) + cell.w / 2;
        const cy = view.y + GAP + row * (cell.h + LABEL + GAP) + cell.h / 2;
        return { scale, dx: cx - (rect.x + rect.w / 2), dy: cy - (rect.y + rect.h / 2) };
    });
};
