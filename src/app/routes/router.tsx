import Layout from '@/app/layout/Layout';
import DashboardPage from '@/pages/dashboard';
import PortfolioPage from '@/pages/portfolio';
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
    ],
  },
  {
    path: '*',
    element: <div>404 Page in the future</div>,
  },
]);

export default router;
