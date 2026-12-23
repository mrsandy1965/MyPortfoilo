import AppIcon from './AppIcon';
import { buildNotices } from '#lib/notices';
import useProjects from '#lib/useProjects';
import useNotices from '#store/notices';
import useWindowStore from '#store/window';

const NoticeList = ({ onClose }) => {
    const notices = buildNotices(useProjects());
    const start = useNotices((s) => s.start);
    const openWindow = useWindowStore((s) => s.openWindow);
    return (
        <div className="notice-list" role="group" aria-label="Notifications">
            {notices.map(({ id, title, text, open }) => (
                <button key={id} type="button" className="notice notice-main" onClick={() => { onClose(); openWindow(...open); }}>
                    <AppIcon id={id} />
                    <span><strong>{title}</strong><span>{text}</span></span>
                </button>
            ))}
            <button type="button" className="notice notice-tour" onClick={() => { onClose(); start(); }}>Show me these one by one</button>
        </div>
    );
};

export default NoticeList;
