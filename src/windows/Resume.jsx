import { ArrowUpRight, Download } from 'lucide-react';
import { useIsPhone } from '#lib/useMedia';
import History from '#components/History';
import { profile } from '#owner';

// Phones cannot show a PDF inside a page, so they get the same facts as text under the buttons.
const Resume = () => {
    const phone = useIsPhone();
    return (
        <div className="resume">
            <div className="toolbar">
                <a className="button button-main" href={profile.resumeUrl} download={`${profile.name.replace(/\s+/g, '-')}-resume.pdf`}><Download aria-hidden="true" />Download PDF</a>
                <a className="button" href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">Open in a new tab<ArrowUpRight aria-hidden="true" /></a>
            </div>
            {phone
                ? <div className="page"><h3>{profile.name}</h3><p className="lede">{profile.intro}</p><History /></div>
                : <iframe src={`${profile.resumeUrl}#view=FitH`} title={`${profile.name}, résumé`} />}
        </div>
    );
};

export default Resume;
