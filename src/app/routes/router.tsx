import Layout from '@/app/layout/Layout';
import AnalyticsPage from '@/pages/analytics';
import { AssetDetailsPage } from '@/pages/asset-details';
import CalendarPage from '@/pages/calendar';
import DashboardPage from '@/pages/dashboard';
import MarketsPage from '@/pages/markets';
import NotificationsPage from '@/pages/notifications';
import OperationsPage from '@/pages/operations';
import PortfolioPage from '@/pages/portfolio';
import SettingsPage from '@/pages/settings';
import { createBrowserRouter } from 'react-router-dom';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        path: '',
        element: <DashboardPage />,
      },
      {
        path: 'portfolio',
        element: <PortfolioPage />,
      },
      {
        path: 'portfolio/:id',
        element: <AssetDetailsPage />,
      },
      {
        path: 'markets',
        element: <MarketsPage />,
      },
      {
        path: 'analytics',
        element: <AnalyticsPage />,
      },
      {
        path: 'operations',
        element: <OperationsPage />,
      },
      {
        path: 'calendar',
        element: <CalendarPage />,
      },
      {
        path: 'notifications',
        element: <NotificationsPage />,
      },
      {
        path: 'settings',
        element: <SettingsPage />,
      },
    ],
  },
  {
    path: '*',
    element: <div>404 Page in the future</div>,
  },
]);

export default router;
