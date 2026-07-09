import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import router from './routes';
import './styles/global.css';
import { RouterProvider } from 'react-router-dom';
import { Provider } from 'react-redux';
import { initAppTheme, store } from './store';

initAppTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>,
);
