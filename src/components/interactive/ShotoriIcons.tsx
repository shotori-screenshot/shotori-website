import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

export function ShotoriLogo({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="22 22 1210 1210" className={className} aria-hidden="true">
      <defs>
        <clipPath id="shotori-ribbon-clip">
          <path d="M713 302 C730 294 750 294 766 302 L839 345 C856 355 866 365 866 380 V433 C866 449 863 458 856 463 L819 489 C811 495 803 496 792 496 H570 L826 640 C854 655.75 866 676 866 706 V758 C866 782 862 793 853 803 C848 808 841 811 833 814 L548 935 C529 943.066667 510 946 492 938 L410 890 C391 878.878049 387 872 387 852 V802 C387 784 389 776 400 768 L429 748 C441 739.724138 447 738 467 738 H646 L418 609.75 C395 596.8125 387 582 387 562 V483 C387 460 395 448 414 439 Z" />
        </clipPath>
      </defs>
      <path
        fill="#1C2026"
        d="M320 22 H934 C1124 22 1232 130 1232 320 V934 C1232 1124 1124 1232 934 1232 H320 C130 1232 22 1124 22 934 V320 C22 130 130 22 320 22 Z"
      />
      <g fill="#FB7319">
        <path d="M244 185 H390 Q407 185 407 202 V215 Q407 232 390 232 H254 Q237 232 237 249 V381 Q237 398 220 398 H207 Q190 398 190 381 V246 Q190 185 244 185 Z" />
        <path
          d="M244 185 H390 Q407 185 407 202 V215 Q407 232 390 232 H254 Q237 232 237 249 V381 Q237 398 220 398 H207 Q190 398 190 381 V246 Q190 185 244 185 Z"
          transform="translate(1254 0) scale(-1 1)"
        />
        <path d="M190 870 Q190 851 207 851 H220 Q237 851 237 868 V986 Q237 1004 254 1004 H390 Q407 1004 407 1021 V1035 Q407 1052 390 1052 H244 Q190 1052 190 995 Z" />
        <path
          d="M190 870 Q190 851 207 851 H220 Q237 851 237 868 V986 Q237 1004 254 1004 H390 Q407 1004 407 1021 V1035 Q407 1052 390 1052 H244 Q190 1052 190 995 Z"
          transform="translate(1254 0) scale(-1 1)"
        />
      </g>
      <g clipPath="url(#shotori-ribbon-clip)">
        <rect x="380" y="290" width="495" height="660" fill="#F66314" />
        <path fill="#FC7919" d="M0 0 H1254 V880.75 L0 175.375 Z" />
        <path fill="#FC791A" d="M0 374.625 L1254 1080 V1254 H0 Z" />
      </g>
    </svg>
  );
}

export type ToolbarIconId =
  | 'select'
  | 'rectangle'
  | 'ellipse'
  | 'line'
  | 'polyline'
  | 'arrow'
  | 'number'
  | 'pencil'
  | 'highlighter'
  | 'mosaic'
  | 'magnifier'
  | 'spotlight'
  | 'eraser'
  | 'text'
  | 'clear'
  | 'ocr'
  | 'qr'
  | 'pin'
  | 'scroll'
  | 'save'
  | 'copy'
  | 'settings'
  | 'cancel';

export function ToolbarIcon({ id, size = 16, className = '' }: IconProps & { id: ToolbarIconId }) {
  const base = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
  };

  switch (id) {
    case 'select':
      // Exact assets/icons/select.svg
      return (
        <svg {...base}>
          <path d="M12.586 12.586 19 19" />
          <path d="M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z" />
        </svg>
      );
    case 'rectangle':
      return (
        <svg {...base}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
        </svg>
      );
    case 'ellipse':
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
    case 'line':
      return (
        <svg {...base}>
          <path d="M5 19 19 5" />
        </svg>
      );
    case 'polyline':
      return (
        <svg {...base}>
          <circle cx="5" cy="18" r="2" />
          <circle cx="12" cy="7" r="2" />
          <circle cx="19" cy="14" r="2" />
          <path d="M6.2 16.3 10.8 8.7" />
          <path d="M13.5 8.5 17.5 12.5" />
        </svg>
      );
    case 'arrow':
      return (
        <svg {...base}>
          <path d="M6 18 18 6" />
          <path d="M9 6h9v9" />
        </svg>
      );
    case 'number':
      return (
        <svg {...base}>
          <path d="M10 6h11" />
          <path d="M10 12h11" />
          <path d="M10 18h11" />
          <path d="M4 6h1v4" />
          <path d="M4 10h2" />
          <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
        </svg>
      );
    case 'pencil':
      return (
        <svg {...base}>
          <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
          <path d="m15 5 4 4" />
        </svg>
      );
    case 'highlighter':
      return (
        <svg {...base}>
          <path d="m9 11-6 6v3h9l3-3" />
          <path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" />
        </svg>
      );
    case 'mosaic':
      // Exact assets/icons/mosaic.svg
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" className={className}>
          <path d="M5 3h4v6H3V5a2 2 0 0 1 2-2ZM15 3h4a2 2 0 0 1 2 2v4h-6ZM9 9h6v6H9ZM3 15h6v6H5a2 2 0 0 1-2-2ZM15 15h6v4a2 2 0 0 1-2 2h-4Z" />
        </svg>
      );
    case 'magnifier':
      return (
        <svg {...base}>
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
          <path d="M11 8v6" />
          <path d="M8 11h6" />
        </svg>
      );
    case 'spotlight':
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
        </svg>
      );
    case 'eraser':
      return (
        <svg {...base}>
          <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
          <path d="M22 21H7" />
          <path d="m5 11 9 9" />
        </svg>
      );
    case 'text':
      return (
        <svg {...base}>
          <polyline points="4 7 4 4 20 4 20 7" />
          <line x1="9" y1="20" x2="15" y2="20" />
          <line x1="12" y1="4" x2="12" y2="20" />
        </svg>
      );
    case 'clear':
      return (
        <svg {...base}>
          <path d="M3 6h18" />
          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
        </svg>
      );
    case 'ocr':
      return (
        <svg {...base}>
          <path d="M3 7V5a2 2 0 0 1 2-2h2" />
          <path d="M17 3h2a2 2 0 0 1 2 2v2" />
          <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
          <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
          <path d="M7 9h10" />
          <path d="M7 13h10" />
          <path d="M7 17h6" />
        </svg>
      );
    case 'qr':
      return (
        <svg {...base}>
          <rect width="5" height="5" x="3" y="3" rx="1" />
          <rect width="5" height="5" x="16" y="3" rx="1" />
          <rect width="5" height="5" x="3" y="16" rx="1" />
          <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
          <path d="M21 21v.01" />
          <path d="M12 7v3a2 2 0 0 1-2 2H7" />
          <path d="M3 12h.01" />
          <path d="M12 3h.01" />
          <path d="M12 16v.01" />
          <path d="M16 12h1" />
          <path d="M21 12v.01" />
          <path d="M12 21v-1" />
        </svg>
      );
    case 'pin':
      // Exact assets/icons/pin.svg
      return (
        <svg {...base}>
          <path d="M12 17v5" />
          <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
        </svg>
      );
    case 'scroll':
      // Exact assets/icons/scroll.svg
      return (
        <svg {...base}>
          <rect x="5" y="2" width="14" height="20" rx="2" />
          <path d="M12 6v7" />
          <path d="m9 10 3 3 3-3" />
          <path d="M8 17h8" strokeDasharray="2.5 3" />
        </svg>
      );
    case 'save':
      return (
        <svg {...base}>
          <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
          <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" />
          <path d="M7 3v4a1 1 0 0 0 1 1h7" />
        </svg>
      );
    case 'copy':
      return (
        <svg {...base}>
          <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    case 'cancel':
      return (
        <svg {...base}>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      );
  }
}
