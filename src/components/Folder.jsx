import { useState } from 'react';
import { sized } from '#lib/image';

// A folder with the project's screenshot sticking out of it.
const Folder = ({ image }) => {
    const [failed, setFailed] = useState(null);
    return (
        <span className="folder" aria-hidden="true">
            <span className="folder-back" />
            {image && failed !== image && (
                <img src={sized(image, 'c_fill,g_north,w_240,h_150')} alt="" fetchPriority="low" draggable="false" onError={() => setFailed(image)} />
            )}
            <span className="folder-front" />
        </span>
    );
};

export default Folder;
