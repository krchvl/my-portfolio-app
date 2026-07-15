import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import router from './routes';
import './styles/global.css';
import { RouterProvider } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { initAppLang, initAppTheme } from '@/entities/app-settings';
import { AppProviders } from '@/app/providers/AppProviders';

initAppTheme();
initAppLang();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>
    </Provider>
  </StrictMode>,
);
