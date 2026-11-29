import { useState } from 'react';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';

export default function App() {
  const [autenticado, setAutenticado] = useState(
    Boolean(localStorage.getItem('@Financas:token'))
  );

  function handleLogout() {
    localStorage.removeItem('@Financas:token');
    setAutenticado(false);
  }

  return autenticado ? (
    <Dashboard onLogout={handleLogout} />
  ) : (
    <Auth onLoginSuccess={() => setAutenticado(true)} />
  );
}