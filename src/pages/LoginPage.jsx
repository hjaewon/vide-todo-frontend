import { useState } from 'react';
import Login from '../components/Auth/Login';
import Register from '../components/Auth/Register';
import ForgotPassword from '../components/Auth/ForgotPassword';

const LoginPage = () => {
  const [view, setView] = useState('login'); // 'login', 'register', 'forgot'

  return (
    <>
      {view === 'login' && (
        <Login
          onShowRegister={() => setView('register')}
          onShowForgotPassword={() => setView('forgot')}
        />
      )}
      {view === 'register' && (
        <Register onShowLogin={() => setView('login')} />
      )}
      {view === 'forgot' && (
        <ForgotPassword onShowLogin={() => setView('login')} />
      )}
    </>
  );
};

export default LoginPage;

