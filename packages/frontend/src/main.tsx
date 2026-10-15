import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './app/App';
import { ToastProvider } from './app/toast';
import { ProfileProvider } from './profile/ProfileContext';
import { FavoritesProvider } from './favorites/FavoritesContext';
import { GlobalStyle } from './app/styles/global';
import { initOffline } from './app/offline';

// Em dev, nenhum service worker deve controlar a origem: um SW de build antigo
// serviria assets em cache e esconderia componentes novos. Em produção o SW
// do vite-plugin-pwa é legítimo e se atualiza sozinho (registerType: 'autoUpdate').
if (import.meta.env.DEV && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations.forEach((registration) => registration.unregister());
  });
  if ('caches' in window) {
    caches.keys().then((keys) => keys.forEach((key) => caches.delete(key)));
  }
}

initOffline();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
      <ProfileProvider>
        <FavoritesProvider>
          <GlobalStyle />
          <App />
        </FavoritesProvider>
      </ProfileProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>
);
