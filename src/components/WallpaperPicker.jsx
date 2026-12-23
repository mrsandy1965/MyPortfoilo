import usePrefs from '#store/prefs';
import { WALLPAPERS } from '#lib/systems';
import useSystem from '#lib/useSystem';

const WallpaperPicker = ({ name }) => {
    const { wallpaper, setWallpaper } = usePrefs();
    const own = useSystem().scene;
    const shown = WALLPAPERS.filter(({ id }) => id !== own); // the system's own picture is the first choice already
    return (
        <div className="wallpapers">
            {shown.map(({ id, title }) => (
                <label key={id} title={title}>
                    <input type="radio" name={name} value={id} checked={wallpaper === id || (id === 'auto' && wallpaper === own)} onChange={() => setWallpaper(id)} aria-label={title} />
                    <span className="swatch" data-scene={id === 'auto' ? own : id} />
                </label>
            ))}
        </div>
    );
};

export default WallpaperPicker;
