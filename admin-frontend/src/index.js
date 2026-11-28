import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

// Suppress noisy third-party browser extension errors (e.g. Urban VPN M_ID unhandled exceptions)
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    if (
      (event.filename && event.filename.includes('chrome-extension://')) ||
      (event.message && (event.message.includes('M_ID') || event.message.includes('chrome-extension'))) ||
      (event.error && event.error.stack && event.error.stack.includes('chrome-extension://'))
    ) {
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  }, true);

  window.addEventListener('unhandledrejection', (event) => {
    if (
      event.reason &&
      ((event.reason.stack && event.reason.stack.includes('chrome-extension://')) ||
       (event.reason.message && (event.reason.message.includes('M_ID') || event.reason.message.includes('chrome-extension'))))
    ) {
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  }, true);
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
