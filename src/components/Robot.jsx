import { forwardRef } from 'react';

// Top view of a two-wheel line follower, pointing right. The origin is the middle of the wheel axle.
const Robot = forwardRef(function Robot({ still = false, ...events }, ref) {
    return (
        <g ref={ref} className="robot" {...events}>
            <circle r="30" fill="transparent" />
            <g fill="#15211e">
                <rect x="-11" y="-24" width="22" height="8" rx="2.5" />
                <rect x="-11" y="16" width="22" height="8" rx="2.5" />
            </g>
            <g fill="#ffc61a">
                <rect x="-19" y="-16" width="24" height="8" rx="1.5" />
                <rect x="-19" y="8" width="24" height="8" rx="1.5" />
            </g>
            <path d="M-24 -9a4 4 0 0 1 4-4H8l9 5v16l-9 5h-28a4 4 0 0 1-4-4z" fill="#1f4fd8" />
            <rect x="-20" y="-7" width="15" height="14" rx="2" fill="#15211e" />
            <rect x="-1" y="-5" width="10" height="10" rx="1" fill="#0d2a80" />
            <rect x="17" y="-18" width="8" height="36" rx="2" fill="#0d2a80" />
            {[-14, -7, 0, 7, 14].map((y, i) => (
                <circle key={y} className="robot-led" cx="21" cy={y} r="2.3" fill="#ff4b33" opacity={still && i === 2 ? 1 : 0.2} />
            ))}
        </g>
    );
});

export default Robot;
