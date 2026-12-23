// Car Racer without the drawing. Sizes, steering, scoring and spawning follow the phone game;
// here the road also speeds up, and traffic uses its whole width.
export const VIEW = { w: 390, h: 640 };
export const ROAD = { x: 32, w: 326 };
export const CAR = { w: 60, h: 100 };
const SPEED = 250; // pixels a second at the start
const TOP_SPEED = 620;
const FASTER = 6; // added every second
const SPACING = 450; // pixels of road between two cars
const SMOOTHING = 0.15; // of the way to the target, every 1/60 second
const PLAYER_Y = VIEW.h - CAR.h - 40;

export const clampToRoad = (x) => Math.max(ROAD.x, Math.min(ROAD.x + ROAD.w - CAR.w, x));

export const newRace = () => {
    const middle = ROAD.x + (ROAD.w - CAR.w) / 2;
    return { x: middle, target: middle, cars: [], next: 120, time: 0, road: 0, distance: 0, overtakes: 0, crashed: false };
};

export const scoreOf = ({ distance, overtakes }) => Math.round(distance * 5 + overtakes * 15);

const touching = (a, b) => a.x < b.x + CAR.w && a.x + CAR.w > b.x && a.y < b.y + CAR.h && a.y + CAR.h > b.y;

export const stepRace = (race, dt, random = Math.random) => {
    if (race.crashed) return race;
    const time = race.time + dt;
    const gone = Math.min(TOP_SPEED, SPEED + time * FASTER) * dt;
    const x = race.x + (race.target - race.x) * (1 - (1 - SMOOTHING) ** (dt * 60));
    const moved = race.cars.map((car) => ({ ...car, y: car.y + gone }));
    const cars = moved.filter(({ y }) => y <= VIEW.h);
    let next = race.next - gone;
    if (next <= 0) {
        cars.push({ x: ROAD.x + random() * (ROAD.w - CAR.w), y: -CAR.h });
        next += SPACING;
    }
    return {
        ...race, x, cars, next, time, road: race.road + gone,
        distance: race.distance + dt * 0.75,
        overtakes: race.overtakes + moved.length - moved.filter(({ y }) => y <= VIEW.h).length,
        crashed: cars.some((car) => touching(car, { x, y: PLAYER_Y })),
    };
};

export const playerY = PLAYER_Y;
