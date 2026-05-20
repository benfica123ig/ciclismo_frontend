// Ponto de entrada da aplicação React.
// Monta o componente raiz (App) no elemento HTML com id "root".
import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';

// React.StrictMode ativa avisos adicionais durante o desenvolvimento
ReactDOM.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById('root') // Elemento HTML onde a app é injetada
);