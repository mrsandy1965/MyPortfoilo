import { useEffect, useId, useState } from 'react';
import { ImageUp, X } from 'lucide-react';

export const Field = ({ label, hint, lines, check, type = 'text', value, onChange, ...rest }) => {
    const id = useId();
    const props = { id, 'aria-describedby': hint ? `${id}-hint` : undefined, ...rest };
    if (check) return <label className="field-check" htmlFor={id}><input {...props} type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />{label}</label>;
    return (
        <div className="field">
            <label htmlFor={id}>{label}{!rest.required && <small> (optional)</small>}</label>
            {lines
                ? <textarea {...props} rows={lines} value={value} onChange={(e) => onChange(e.target.value)} />
                : <input {...props} type={type} value={value} onChange={(e) => onChange(e.target.value)} />}
            {hint && <p id={`${id}-hint`} className="hint">{hint}</p>}
        </div>
    );
};

// Shows a file that has not been uploaded yet.
export const Preview = ({ file, src }) => {
    const [url, setUrl] = useState(null);
    useEffect(() => {
        if (!file) return undefined;
        const made = URL.createObjectURL(file);
        setUrl(made); // eslint-disable-line react-hooks/set-state-in-effect
        return () => URL.revokeObjectURL(made);
    }, [file]);
    const shown = file ? url : src;
    return shown ? <img src={shown} alt="" /> : null;
};

export const PictureButton = ({ label, multiple, onPick }) => (
    <label className="button picture-button">
        <ImageUp aria-hidden="true" />{label}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple={multiple}
            onChange={(e) => { onPick([...e.target.files]); e.target.value = ''; }} />
    </label>
);

// A picture is uploaded, or written as an address such as /images/atlas.jpg for a file in public/.
export const PictureField = ({ value, file, required, onValue, onFile }) => (
    <fieldset className="picture-field">
        <legend>Picture</legend>
        {(file || value) && (
            <div className="picture-shown">
                <Preview file={file} src={value} />
                <button type="button" className="plain" onClick={() => { onFile(null); onValue(''); }} aria-label="Remove the picture"><X /></button>
            </div>
        )}
        <PictureButton label={file || value ? 'Choose another' : 'Choose a picture'} onPick={([first]) => first && onFile(first)} />
        {!file && <Field label="Or its address" value={value} required={required} onChange={onValue} hint="https://… or /images/name.jpg for a file in the public folder" />}
    </fieldset>
);
