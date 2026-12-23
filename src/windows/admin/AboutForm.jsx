import { useState } from 'react';
import { Star, X } from 'lucide-react';
import { Field, PictureButton, Preview } from './Field';
import useContentStore from '#store/content';

// The bio and photos. Photos already saved are addresses, new ones are files until they are uploaded.
const AboutForm = ({ work, busy }) => {
    const about = useContentStore((s) => s.about);
    const updateAbout = useContentStore((s) => s.updateAbout);
    const [bio, setBio] = useState(about.bio.join('\n'));
    const [photos, setPhotos] = useState(about.photos);

    const submit = async (e) => {
        e.preventDefault();
        const saved = await work(() => updateAbout({ name: about.name, subtitle: about.subtitle, bio, photos }), 'Saved');
        if (saved) setPhotos(saved.photos); // the uploaded files are addresses from now on
    };
    return (
        <form className="admin-form" onSubmit={submit}>
            <h3>About</h3>
            <Field label="Bio" lines={7} value={bio} onChange={setBio} hint="One paragraph on each line. It follows the introduction in the About window." />
            <fieldset className="picture-field">
                <legend>Photos</legend>
                <p className="hint">The first one is on the home screen. Use a clear picture of your face.</p>
                <ul className="admin-photos">
                    {photos.map((photo, i) => {
                        const isFile = photo instanceof File;
                        return (
                            <li key={isFile ? `${photo.name}-${photo.lastModified}` : photo}>
                                <Preview file={isFile ? photo : null} src={photo} />
                                {i > 0 && <button type="button" className="plain" onClick={() => setPhotos([photo, ...photos.filter((other) => other !== photo)])} aria-label="Put this photo first" title="Put first"><Star /></button>}
                                <button type="button" className="plain" onClick={() => setPhotos(photos.filter((other) => other !== photo))} aria-label="Remove this photo" title="Remove"><X /></button>
                            </li>
                        );
                    })}
                </ul>
                <PictureButton label="Add photos" multiple onPick={(files) => setPhotos([...photos, ...files])} />
            </fieldset>
            <div className="actions"><button type="submit" className="button button-main" disabled={busy}>{busy ? 'Saving' : 'Save'}</button></div>
        </form>
    );
};

export default AboutForm;
