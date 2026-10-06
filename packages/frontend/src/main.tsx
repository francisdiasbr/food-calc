import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './components/App';
import { DvProvider } from './dv/DvContext';
import { FavoritesProvider } from './favorites/FavoritesContext';
import { GlobalStyle } from './styles/global';

// O PWA foi removido, mas service workers instalados por versões anteriores
// continuam controlando a origem e servindo assets em cache indefinidamente.
// Este kill switch desregistra qualquer SW residual e limpa os caches.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations.forEach((registration) => registration.unregister());
  });
  if ('caches' in window) {
    caches.keys().then((keys) => keys.forEach((key) => caches.delete(key)));
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <DvProvider>
        <FavoritesProvider>
          <GlobalStyle />
          <App />
        </FavoritesProvider>
      </DvProvider>
    </BrowserRouter>
  </StrictMode>
);
