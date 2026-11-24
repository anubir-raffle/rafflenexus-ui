// The Raffle Builder dashboard on its own page (Dashboard 1.5, package 1.5.2): the live dashboard drawn by the package.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/tokens.css';
import '../styles/components.css';
import './dashboard.css';
import { Dashboard15Demo } from './Dashboard15Demo';

createRoot(document.getElementById('root')!).render(<StrictMode><Dashboard15Demo /></StrictMode>);
