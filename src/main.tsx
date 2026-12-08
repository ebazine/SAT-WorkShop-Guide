import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { STATIC_HOSTING, installStaticApi } from './ai/staticApi.ts';

// On static hosting (GitHub Pages) there is no server: answer /api calls in the browser instead.
if (STATIC_HOSTING) installStaticApi();

createRoot(document.getElementById('root')!).render(<App />);
