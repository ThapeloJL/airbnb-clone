/* eslint-disable react-refresh/only-export-components */

function Icon({ name, fontSize = 'medium', className = '' }) {
  const size = fontSize === 'small' ? 18 : fontSize === 'large' ? 28 : 24;

  const paths = {
    language: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    account: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3-7 8-7s8 3 8 7" /></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
    facebook: <path d="M14 21v-8h3l.5-4H14V7c0-1 .5-2 2-2h2V1.5C17.5 1.2 16.5 1 15.5 1 12 1 10 3.2 10 7v2H7v4h3v8" />,
    twitter: <path d="M21 5.5c-.7.3-1.5.5-2.3.6A4 4 0 0 0 11.8 9c0 .3 0 .6.1.9A11.3 11.3 0 0 1 3.7 6a4 4 0 0 0 1.2 5.3c-.6 0-1.2-.2-1.8-.5 0 2 1.4 3.7 3.3 4.1-.6.2-1.2.2-1.8.1.5 1.7 2.1 3 4 3A8.2 8.2 0 0 1 3 19.7 11.5 11.5 0 0 0 9.3 21c7.5 0 11.7-6.2 11.7-11.7v-.5c.8-.6 1.5-1.3 2-2.1" />,
    instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></>,
    cleaning: <><path d="m4 20 7-7M14 3l7 7M12 5l7 7M3 21l7-7" /><circle cx="7" cy="17" r="2" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18m-13 5 2 2 4-4" /></>,
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v11h14V10M9 21v-7h6v7" /></>,
    key: <><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l2 2M14 9l2 2" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
    snow: <path d="M12 2v20M4 7l16 10M4 17 20 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4 2-1 4M21 14l-4-2 1-4" />,
    desktop: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></>,
    car: <><path d="m5 11 2-5h10l2 5M3 11h18v7H3zM6 18v2M18 18v2" /><circle cx="7" cy="14" r="1" /><circle cx="17" cy="14" r="1" /></>,
    kitchen: <><path d="M4 3v18M8 3v18M4 8h4M10 3h10v18H10zM14 8h2M14 12h2" /></>,
    laundry: <><rect x="4" y="3" width="16" height="18" rx="2" /><circle cx="12" cy="13" r="5" /><path d="M7 7h.01M10 7h.01" /></>,
    pool: <><path d="M3 10c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2M3 15c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2M3 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2" /><path d="m6 5 2-2 2 2" /></>,
    thermostat: <><path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0Z" /><path d="M12 8v8" /></>,
    tv: <><rect x="3" y="5" width="18" height="13" rx="2" /><path d="m8 2 4 3 4-3M8 21h8" /></>,
    wifi: <><path d="M3 8a15 15 0 0 1 18 0M6 11a11 11 0 0 1 12 0M9 14a7 7 0 0 1 6 0M12 18h.01" /></>
    ,accessTime: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    celebration: <><path d="m4 20 16-16M7 4l2 5-5-2M17 20l-2-5 5 2" /><path d="m4 14 2-2M18 10l2-2" /></>,
    fire: <path d="M12 22c4 0 7-3 7-7 0-5-4-8-7-13 0 4-2 6-4 8-2 2-3 4-3 6 0 3 3 6 7 6Z" />,
    logout: <><path d="M10 4H5v16h5M14 8l4 4-4 4M9 12h9" /></>,
    payment: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h3" /></>,
    sensors: <><circle cx="12" cy="12" r="2" /><path d="M8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" /></>,
    smokeFree: <><circle cx="12" cy="12" r="9" /><path d="M5 19 19 5M8 16h8M10 12h6M12 8h4" /></>,
    star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
    verified: <><path d="m12 3 3 2 3.5-.5.5 3.5 2 3-2 3-.5 3.5-3.5-.5-3 2-3-2-3.5.5-.5-3.5-2-3 2-3 .5-3.5L9 5Z" /><path d="m8 12 3 3 5-6" /></>,
    premium: <><path d="m12 3 3 5 6-1-2 6 2 6-6-1-3 3-3-3-6 1 2-6-2-6 6 1Z" /><path d="m9 12 2 2 4-4" /></>
  };

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

const icon = (name) => function IconComponent(props) {
  return <Icon name={name} {...props} />;
};

export const Language = icon('language');
export const Menu = icon('menu');
export const Close = icon('close');
export const AccountCircle = icon('account');
export const Search = icon('search');
export const Facebook = icon('facebook');
export const Twitter = icon('twitter');
export const Instagram = icon('instagram');
export const CleaningServicesOutlined = icon('cleaning');
export const EventAvailableOutlined = icon('calendar');
export const HomeOutlined = icon('home');
export const VpnKeyOutlined = icon('key');
export const CheckCircleOutlined = icon('check');
export const AcUnitOutlined = icon('snow');
export const DesktopWindowsOutlined = icon('desktop');
export const DirectionsCarOutlined = icon('car');
export const KitchenOutlined = icon('kitchen');
export const LocalLaundryServiceOutlined = icon('laundry');
export const PoolOutlined = icon('pool');
export const ThermostatOutlined = icon('thermostat');
export const TvOutlined = icon('tv');
export const WifiOutlined = icon('wifi');
export const AccessTimeOutlined = icon('accessTime');
export const CelebrationOutlined = icon('celebration');
export const LocalFireDepartmentOutlined = icon('fire');
export const LogoutOutlined = icon('logout');
export const PaymentsOutlined = icon('payment');
export const SensorsOutlined = icon('sensors');
export const SmokeFreeOutlined = icon('smokeFree');
export const StarBorderOutlined = icon('star');
export const VerifiedUserOutlined = icon('verified');
export const WorkspacePremiumOutlined = icon('premium');
