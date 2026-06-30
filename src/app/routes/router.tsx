import Layout from '@/app/layout/Layout';
import DashboardPage from '@/pages/dashboard';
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
        path: 'about',
        element: <div>About Page in the future</div>,
      },
    ],
  },
  {
    path: '*',
    element: <div>404 Page in the future</div>,
  },
]);

export default router;
