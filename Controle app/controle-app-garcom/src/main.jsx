// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import App from './App.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MapaMesasPage from './pages/MapaMesasPage.jsx';
import ComandaPage from './pages/ComandaPage.jsx';
import './index.css';

// Define as rotas do nosso aplicativo
const router = createBrowserRouter([
  {
    path: '/',
    element: <App />, // O App.jsx é o nosso layout principal
    children: [
      {
        index: true, // A rota raiz ("/") renderiza o Mapa de Mesas
        element: <MapaMesasPage />,
      },
      {
        path: 'login', // A rota "/login" renderiza a página de Login
        element: <LoginPage />,
      },
      {
        path: 'mesa/:id', // Rota com parâmetro para a comanda
        element: <ComandaPage />,
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
