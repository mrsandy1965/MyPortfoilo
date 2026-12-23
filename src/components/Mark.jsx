import { profile } from '#owner';

// The owner's own mark, in the place of a system's logo.
const Mark = ({ className }) => (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
        {profile.mark?.length
            ? profile.mark.map((d) => <path key={d} d={d} fill="currentColor" />)
            : <text x="32" y="53" textAnchor="middle" fontSize="60" fontWeight="800" fill="currentColor">{profile.name.charAt(0)}</text>}
    </svg>
);

export default Mark;
