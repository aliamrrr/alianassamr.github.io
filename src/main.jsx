import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import '@fontsource/bricolage-grotesque/latin-800.css';
import '@fontsource-variable/geist/index.css';
import '@fontsource/dm-mono/latin-400.css';
import '@fontsource/kalam/latin-700.css';
import './styles/global.css';
import './styles/field.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
