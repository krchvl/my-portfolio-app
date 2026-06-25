import { createBrowserRouter } from 'react-router-dom';

const router = createBrowserRouter([
  {
    path: '/',
    element: <div>Layout</div>,
    children: [
      {
        path: '',
        element: <div>Home Page in the future</div>,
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
