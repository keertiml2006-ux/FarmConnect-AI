import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Briefcase,
  CalendarDays,
  ClipboardList,
  Coins,
  FilePlus2,
  Home,
  Search,
  Settings,
  Sparkles,
  Users,
  UserRound,
  Bell,
  LogOut,
  Tractor
} from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import OverflowMenu from './OverflowMenu';

const DashboardNavigation = ({
  role,
  activeItem,
  onNavigate,
  onPostJob,
  onOpenRecommendations,
  onOpenNotifications,
  onOpenSettings,
  onLogout
}) => {
  const { t } = useAccessibility();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = onLogout || (() => {
    logout();
    navigate('/register', { replace: true });
  });

  const workerItems = [
    { key: 'home', label: t('navHome'), icon: Home, to: '/worker/dashboard' },
    { key: 'jobs', label: t('navFindJobs'), icon: Search, to: '/jobs/discover' },
    { key: 'applications', label: t('navApplications'), icon: ClipboardList, to: '/worker/applications' },
    { key: 'bookings', label: t('navBookings'), icon: CalendarDays, to: '/bookings' },
    { key: 'profile', label: t('navProfile'), icon: UserRound, to: '/worker/profile' }
  ];

  const farmerItems = [
    { key: 'dashboard', label: t('navDashboard'), icon: Home },
    { key: 'my_jobs', label: t('navMyJobs'), icon: Briefcase },
    { key: 'ai_matching', label: t('navFindWorkers'), icon: Users },
    { key: 'applications', label: t('navApplications'), icon: ClipboardList },
    { key: 'bookings', label: t('navBookings'), icon: CalendarDays }
  ];

  const providerItems = [
    { key: 'provider-home', label: t('navDashboard'), icon: Home, to: '/provider/dashboard' }
  ];

  const workerMoreItems = [
    { label: t('navRecommended'), icon: Sparkles, onSelect: onOpenRecommendations || (() => navigate('/worker/dashboard#recommended-jobs')) },
    { label: t('navAttendance'), icon: CalendarDays, to: '/worker/attendance' },
    { label: t('navEarnings'), icon: Coins, to: '/worker/earnings' },
    {
      label: t('navNotifications'),
      icon: Bell,
      onSelect: onOpenNotifications || (() => navigate('/worker/dashboard#notifications'))
    },
    { label: t('navSettings'), icon: Settings, to: '/worker/profile' },
    { separator: true },
    { label: t('navLogout'), icon: LogOut, destructive: true, onSelect: handleLogout }
  ];

  const farmerMoreItems = [
    { label: t('navAttendance'), icon: CalendarDays, to: '/farmer/attendance' },
    { label: t('navEarnings'), icon: Coins, to: '/farmer/payments' },
    { label: t('navNotifications'), icon: Bell, onSelect: onOpenNotifications || (() => navigate(role === 'farmer' ? '/farmer/dashboard#notifications' : '/worker/dashboard#notifications')) },
    { label: t('navProfile'), icon: UserRound, to: '/farmer/profile' },
    { label: t('navSettings'), icon: Settings, onSelect: onOpenSettings || (() => navigate('/farmer/dashboard#settings')) },
    { label: t('navEquipment'), icon: Tractor, to: '/equipment' },
    { separator: true },
    { label: t('navLogout'), icon: LogOut, destructive: true, onSelect: handleLogout }
  ];

  const providerMoreItems = [
    { label: t('navNotifications'), icon: Bell, to: '/provider/dashboard#requests' },
    { label: t('navLogout'), icon: LogOut, destructive: true, onSelect: handleLogout }
  ];
  const items = role === 'farmer' ? farmerItems : role === 'equipment_provider' ? providerItems : workerItems;
  const moreItems = role === 'farmer' ? farmerMoreItems : role === 'equipment_provider' ? providerMoreItems : workerMoreItems;

  const selectFarmerItem = (key) => {
    if (key === 'profile') {
      navigate('/farmer/profile');
      return;
    }
    if (onNavigate) {
      onNavigate(key);
    } else {
      navigate(`/farmer/dashboard?section=${encodeURIComponent(key)}`);
    }
  };

  const renderItem = (item, compact = false) => {
    const Icon = item.icon;
    const isActive = role === 'farmer'
      ? activeItem === item.key
      : location.pathname === item.to;
    const className = `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-fresh-500 ${
      isActive
        ? 'bg-forest-800 text-white'
        : 'text-stone-700 hover:bg-forest-50 hover:text-forest-900'
    } ${compact ? 'w-full flex-col gap-1 px-1 text-[11px]' : 'whitespace-nowrap'}`;
    const content = (
      <>
        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>{item.label}</span>
      </>
    );

    if (role === 'farmer') {
      return (
        <button
          key={item.key}
          type="button"
          onClick={() => selectFarmerItem(item.key)}
          aria-current={isActive ? 'page' : undefined}
          className={className}
        >
          {content}
        </button>
      );
    }

    return (
      <Link
        key={item.key}
        to={item.to}
        aria-current={isActive ? 'page' : undefined}
        className={className}
      >
        {content}
      </Link>
    );
  };

  const postJobItem = {
    key: 'post',
    label: t('navPostJob'),
    icon: FilePlus2,
    onClick: onPostJob || (() => navigate('/farmer/dashboard?action=post-job'))
  };

  return (
    <>
      <div className="hidden border-b border-forest-100 bg-white md:block">
        <nav
          aria-label={role === 'farmer' ? t('navDashboard') : t('navHome')}
          className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8"
        >
          {items.map((item) => renderItem(item))}
          {role === 'farmer' && (
            <button
              type="button"
              onClick={postJobItem.onClick}
              className="inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-fresh-600 px-4 text-sm font-extrabold text-white hover:bg-fresh-700 focus:outline-none focus:ring-2 focus:ring-fresh-500"
            >
              <FilePlus2 className="h-5 w-5" aria-hidden="true" />
              <span>{postJobItem.label}</span>
            </button>
          )}
          <div className="ml-auto shrink-0">
            <OverflowMenu label={t('navMore')} items={moreItems} />
          </div>
        </nav>
      </div>

      <nav
        aria-label={role === 'farmer' ? t('navDashboard') : t('navHome')}
        className="fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around gap-1 border-t border-forest-100 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] pt-1 shadow-[0_-8px_24px_rgba(27,94,32,0.10)] backdrop-blur md:hidden"
      >
        {role === 'farmer' ? (
          <>
            {items.slice(0, 2).map((item) => renderItem(item, true))}
            <button
              type="button"
              onClick={postJobItem.onClick}
              className="inline-flex min-h-12 w-full flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-bold text-forest-900 hover:bg-fresh-50 focus:outline-none focus:ring-2 focus:ring-fresh-500"
            >
              <FilePlus2 className="h-5 w-5" aria-hidden="true" />
              <span>{postJobItem.label}</span>
            </button>
            {items.slice(3, 4).map((item) => renderItem(item, true))}
            <OverflowMenu label={t('navMore')} items={[
              {
                label: t('navFindWorkers'),
                icon: Users,
                onSelect: () => (onNavigate ? onNavigate('ai_matching') : navigate('/farmer/dashboard?section=ai_matching'))
              },
              {
                label: t('navBookings'),
                icon: CalendarDays,
                onSelect: () => (onNavigate ? onNavigate('bookings') : navigate('/farmer/dashboard?section=bookings'))
              },
              ...moreItems
            ]} className="flex-1 [&>button]:min-h-12 [&>button]:w-full [&>button]:flex-col [&>button]:gap-1 [&>button]:border-0 [&>button]:px-1 [&>button]:text-[11px]" />
          </>
        ) : (
          items.map((item) => renderItem(item, true))
        )}
      </nav>
    </>
  );
};

export default DashboardNavigation;
