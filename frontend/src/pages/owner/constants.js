import {
  Gauge,
  LayoutDashboard,
  MessageSquare,
  QrCode,
  Sparkles,
  Upload,
} from 'lucide-react';

export const OWNER_NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'insights', label: 'AI Insights', icon: Sparkles },
  { key: 'menu', label: 'Menu Manager', icon: Upload },
  { key: 'qr', label: 'QR Codes', icon: QrCode },
  { key: 'history', label: 'Chat History', icon: MessageSquare },
  { key: 'analytics', label: 'Analytics', icon: Gauge },
];
