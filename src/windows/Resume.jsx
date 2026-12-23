import { ArrowUpRight, Download } from 'lucide-react';
import { useIsPhone } from '#lib/useMedia';
import useWindowStore from '#store/window';
import { profile } from '#data/profile';

// Phones cannot show a PDF inside a page, so they get the buttons and a way to the same facts.
const Resume = () => {
    const phone = useIsPhone();
    const openWindow = useWindowStore((s) => s.openWindow);
    return (
        <div className="resume">
            <div className="toolbar">
                <a className="button button-main" href={profile.resumeUrl} download="Sandesh-Lendve-resume.pdf"><Download aria-hidden="true" />Download PDF</a>
                <a className="button" href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">Open in a new tab<ArrowUpRight aria-hidden="true" /></a>
            </div>
            {phone
                ? <div className="page"><p>The PDF opens in a new tab. The same experience, education and certificates are also in the About app.</p><div className="actions"><button type="button" className="button" onClick={() => openWindow('about', null)}>Open About</button></div></div>
                : <iframe src={`${profile.resumeUrl}#view=FitH`} title={`${profile.name}, résumé`} />}
        </div>
    );
};

export default Resume;
