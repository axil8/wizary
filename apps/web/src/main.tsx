import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import 'katex/dist/katex.min.css';
import './styles/app.css';
import './styles/alive.css';
import { App } from './App';
import { registerServiceWorker, startOfflineSync } from './modules/paper';
import { refreshModules } from './lib/modules';

void refreshModules();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

registerServiceWorker();
startOfflineSync();
