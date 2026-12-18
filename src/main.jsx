import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import '@fontsource-variable/quicksand';
import '@fontsource-variable/inter';
import './styles/global.css';
import './styles/folio.css';
import './styles/collage.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
