import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './components/App';
import { DvProvider } from './dv/DvContext';
import { GlobalStyle } from './styles/global';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <DvProvider>
        <GlobalStyle />
        <App />
      </DvProvider>
    </BrowserRouter>
  </StrictMode>
);
