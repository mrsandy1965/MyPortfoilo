import { ArrowUpRight, Download } from 'lucide-react';
import { profile } from '#data/profile';

const Resume = () => (
    <div className="resume">
        <div className="toolbar">
            <a className="button button-main" href={profile.resumeDownload}><Download aria-hidden="true" />Download PDF</a>
            <a className="button" href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">Open in Google Drive<ArrowUpRight aria-hidden="true" /></a>
        </div>
        <iframe src={profile.resumePreview} title={`${profile.name}, résumé`} />
    </div>
);

export default Resume;
