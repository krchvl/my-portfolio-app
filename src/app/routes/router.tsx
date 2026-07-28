/* eslint-disable react-refresh/only-export-components */
import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import Layout from '@/app/layout/Layout';

const DashboardPage = lazy(() => import('@/pages/dashboard'));
const PortfolioPage = lazy(() => import('@/pages/portfolio'));
const AssetDetailsPage = lazy(() =>
  import('@/pages/asset-details').then((m) => ({
    default: m.AssetDetailsPage,
  })),
);
const MarketsPage = lazy(() => import('@/pages/markets'));
const AnalyticsPage = lazy(() => import('@/pages/analytics'));
const OperationsPage = lazy(() => import('@/pages/operations'));
const CalendarPage = lazy(() => import('@/pages/calendar'));
const NotificationsPage = lazy(() => import('@/pages/notifications'));
const SettingsPage = lazy(() => import('@/pages/settings'));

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
