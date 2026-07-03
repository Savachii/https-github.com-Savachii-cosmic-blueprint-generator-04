import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/index.css';
import '@fontsource-variable/inter/index.css';
import '@fontsource/lora/500-italic.css';
import '@fontsource/lora/600-italic.css';
import './theme.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
