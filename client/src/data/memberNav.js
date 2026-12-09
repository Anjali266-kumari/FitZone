import {
  LayoutDashboard,
  CreditCard,
  Receipt,
  User,
} from 'lucide-react';

export const MEMBER_NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Membership', to: '/my-membership', icon: CreditCard },
  { label: 'Payment History', to: '/dashboard#payment-history', icon: Receipt },
  { label: 'My Profile', to: '/profile', icon: User },
];
