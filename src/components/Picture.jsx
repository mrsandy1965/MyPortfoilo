import { useState } from 'react';
import { sized } from '#lib/image';

// A project without a picture gets its name on the mat instead of an empty box.
const Picture = ({ src, title, wide }) => {
    const [failed, setFailed] = useState(false);
    if (!src || failed) return <span className="shot shot-name" aria-hidden="true">{title}</span>;
    return (
        <img className="shot" src={sized(src, wide ? 'c_limit,w_1400' : 'c_fill,g_north,w_720,h_450')} alt={wide ? `${title}, screenshot` : ''}
            width="1280" height="800" onError={() => setFailed(true)} />
    );
};

export default Picture;
