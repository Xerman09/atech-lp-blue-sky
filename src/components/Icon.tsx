import { SVGProps } from 'react';

export type IconName =
  | 'confirmation_number'
  | 'menu'
  | 'close'
  | 'ac_unit'
  | 'wb_sunny'
  | 'nights_stay'
  | 'auto_awesome'
  | 'motion_photos_on'
  | 'motion_photos_off'
  | 'play_circle'
  | 'celebration'
  | 'keyboard_double_arrow_down'
  | 'attractions'
  | 'location_on'
  | 'verified'
  | 'workspace_premium'
  | 'event_available'
  | 'check_circle'
  | 'send'
  | 'schedule'
  | 'local_parking'
  | 'account_balance'
  | 'expand_more'
  | 'videocam'
  | 'visibility'
  | 'visibility_off'
  | 'play_arrow'
  | 'pause'
  | 'close_fullscreen'
  | 'bolt'
  | 'roller_skating'
  | 'sailing'
  | 'vertical_align_bottom'
  | 'sports_motorsports'
  | 'festival'
  | 'train'
  | 'directions_car'
  | 'cyclone'
  | 'chevron_left'
  | 'chevron_right'
  | 'grid_view'
  | 'center_focus_strong'
  | 'chat'
  | 'mail'
  | 'facebook'
  | 'share'
  | 'volume_up'
  | 'volume_off';

interface IconProps extends SVGProps<SVGSVGElement> {
  name: string;
  size?: number;
}

export function Icon({ name, size = 18, className = '', ...rest }: IconProps) {
  const props: SVGProps<SVGSVGElement> = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    className: `inline-block shrink-0 ${className}`,
    ...rest,
  };

  switch (name) {
    case 'confirmation_number':
      return (
        <svg {...props}>
          <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
          <path d="M13 5v2" />
          <path d="M13 17v2" />
          <path d="M13 11v2" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...props}>
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
      );
    case 'close':
      return (
        <svg {...props}>
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      );
    case 'chevron_left':
      return (
        <svg {...props}>
          <polyline points="15 18 9 12 15 6" />
        </svg>
      );
    case 'chevron_right':
      return (
        <svg {...props}>
          <polyline points="9 18 15 12 9 6" />
        </svg>
      );
    case 'grid_view':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'center_focus_strong':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M5 9V5h4" />
          <path d="M19 9V5h-4" />
          <path d="M5 15v4h4" />
          <path d="M19 15v4h-4" />
        </svg>
      );
    case 'chat':
      return (
        <svg {...props}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
        </svg>
      );
    case 'mail':
      return (
        <svg {...props}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
    case 'facebook':
      return (
        <svg {...props}>
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case 'share':
      return (
        <svg {...props}>
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </svg>
      );
    case 'volume_up':
      return (
        <svg {...props}>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      );
    case 'volume_off':
      return (
        <svg {...props}>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      );
    case 'ac_unit':
      return (
        <svg {...props}>
          <line x1="12" y1="2" x2="12" y2="22" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
          <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
        </svg>
      );
    case 'wb_sunny':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      );
    case 'nights_stay':
      return (
        <svg {...props}>
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      );
    case 'auto_awesome':
      return (
        <svg {...props}>
          <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
        </svg>
      );
    case 'motion_photos_on':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'motion_photos_off':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <line x1="5" y1="5" x2="19" y2="19" />
        </svg>
      );
    case 'play_circle':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'play_arrow':
      return (
        <svg {...props}>
          <polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'pause':
      return (
        <svg {...props}>
          <rect x="6" y="4" width="4" height="16" fill="currentColor" stroke="none" rx="1" />
          <rect x="14" y="4" width="4" height="16" fill="currentColor" stroke="none" rx="1" />
        </svg>
      );
    case 'bolt':
      return (
        <svg {...props}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    case 'celebration':
      return (
        <svg {...props}>
          <path d="M5.8 11.3 2 22l10.7-3.79" />
          <path d="M4 3h.01M22 8h.01M15 2h.01M22 20h.01" />
          <path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10" />
          <path d="m11 13 4 4" />
        </svg>
      );
    case 'keyboard_double_arrow_down':
      return (
        <svg {...props}>
          <polyline points="7 6 12 11 17 6" />
          <polyline points="7 13 12 18 17 13" />
        </svg>
      );
    case 'attractions':
      return (
        <svg {...props}>
          <circle cx="12" cy="11" r="7" />
          <circle cx="12" cy="11" r="2" />
          <path d="M12 4v5m0 4v5M5 11h5m4 0h5" />
          <path d="M8 21l4-4 4 4" />
        </svg>
      );
    case 'location_on':
      return (
        <svg {...props}>
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    case 'verified':
    case 'check_circle':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      );
    case 'workspace_premium':
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      );
    case 'event_available':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <polyline points="9 16 11 18 15 14" />
        </svg>
      );
    case 'send':
      return (
        <svg {...props}>
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </svg>
      );
    case 'schedule':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case 'local_parking':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
        </svg>
      );
    case 'account_balance':
      return (
        <svg {...props}>
          <polygon points="12 2 2 7 22 7 12 2" />
          <line x1="6" y1="11" x2="6" y2="17" />
          <line x1="12" y1="11" x2="12" y2="17" />
          <line x1="18" y1="11" x2="18" y2="17" />
          <line x1="2" y1="21" x2="22" y2="21" />
        </svg>
      );
    case 'expand_more':
      return (
        <svg {...props}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      );
    case 'videocam':
      return (
        <svg {...props}>
          <polygon points="23 7 16 12 23 17 23 7" />
          <rect x="1" y="5" width="15" height="14" rx="2" />
        </svg>
      );
    case 'visibility':
      return (
        <svg {...props}>
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'visibility_off':
      return (
        <svg {...props}>
          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
          <line x1="2" y1="2" x2="22" y2="22" />
        </svg>
      );
    case 'close_fullscreen':
      return (
        <svg {...props}>
          <polyline points="4 14 10 14 10 20" />
          <polyline points="20 10 14 10 14 4" />
          <line x1="14" y1="10" x2="21" y2="3" />
          <line x1="3" y1="21" x2="10" y2="14" />
        </svg>
      );
    case 'roller_skating':
      return (
        <svg {...props}>
          <path d="M2 17c3-9 6-9 9 0s6-9 11-5" />
          <line x1="2" y1="20" x2="22" y2="20" />
        </svg>
      );
    case 'sailing':
      return (
        <svg {...props}>
          <path d="M2 16h20l-3 5H5l-3-5Z" />
          <path d="M12 3v13" />
          <path d="M12 4l7 9h-7" />
        </svg>
      );
    case 'vertical_align_bottom':
      return (
        <svg {...props}>
          <line x1="12" y1="3" x2="12" y2="17" />
          <polyline points="7 12 12 17 17 12" />
          <line x1="4" y1="21" x2="20" y2="21" />
        </svg>
      );
    case 'sports_motorsports':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3" />
          <line x1="12" y1="3" x2="12" y2="9" />
        </svg>
      );
    case 'festival':
      return (
        <svg {...props}>
          <path d="M2 21h20" />
          <path d="M4 21v-9l8-7 8 7v9" />
          <path d="M12 5V2" />
          <path d="M9 21v-6a3 3 0 0 1 6 0v6" />
        </svg>
      );
    case 'train':
      return (
        <svg {...props}>
          <rect x="4" y="4" width="16" height="13" rx="2" />
          <path d="M4 11h16" />
          <path d="M12 4v7" />
          <path d="m8 17-2 4" />
          <path d="m16 17 2 4" />
          <circle cx="8" cy="14" r="1" fill="currentColor" />
          <circle cx="16" cy="14" r="1" fill="currentColor" />
        </svg>
      );
    case 'directions_car':
      return (
        <svg {...props}>
          <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2-4H8L6 10l-2.5 1.1C2.7 11.3 2 12.1 2 13v3c0 .6.4 1 1 1h2" />
          <circle cx="7" cy="17" r="2" />
          <circle cx="17" cy="17" r="2" />
        </svg>
      );
    case 'cyclone':
      return (
        <svg {...props}>
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          <path d="M15 12a3 3 0 1 1-3-3" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}
