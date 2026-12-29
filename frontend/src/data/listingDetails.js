import {
  AcUnitOutlined,
  CheckCircleOutlined,
  DesktopWindowsOutlined,
  DirectionsCarOutlined,
  KitchenOutlined,
  LocalLaundryServiceOutlined,
  PoolOutlined,
  ThermostatOutlined,
  TvOutlined,
  WifiOutlined
} from '../components/Icons/Icons';

export const AMENITY_ICONS = {
  wifi: WifiOutlined,
  kitchen: KitchenOutlined,
  'free parking': DirectionsCarOutlined,
  washer: LocalLaundryServiceOutlined,
  dryer: LocalLaundryServiceOutlined,
  'air conditioning': AcUnitOutlined,
  heating: ThermostatOutlined,
  tv: TvOutlined,
  workspace: DesktopWindowsOutlined,
  pool: PoolOutlined
};

export const DEFAULT_AMENITY_ICON = CheckCircleOutlined;

export const REVIEW_CATEGORIES = [
  { key: 'cleanliness', label: 'Cleanliness' },
  { key: 'communication', label: 'Communication' },
  { key: 'checkIn', label: 'Check-in' },
  { key: 'accuracy', label: 'Accuracy' },
  { key: 'location', label: 'Location' },
  { key: 'value', label: 'Value' }
];
