import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import '@fontsource/rubik/latin-400.css';
import '@fontsource/rubik/latin-500.css';
import '@fontsource/rubik/latin-700.css';
import '@fontsource/cinzel-decorative/latin-700.css';
// tangkap sinyal "bisa dipasang" dari browser sedini mungkin
import './pwa/pasang';
import App from './App';
import './styles/tokens.css';
import './styles/global.css';

// HashRouter dipakai agar rute tetap jalan di Capacitor (Android) dan hosting statis.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
