import { useState, useEffect } from 'react'
import { Login } from './components/Login/Login'
import { Register } from './components/Login/Register'
import { ForgotPassword } from './components/Login/ForgotPassword'
import './App.css'

interface User {
  id: number;
  fullname: string;
  email: string;
  role: string;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'register' | 'forgot'>('login');

  useEffect(() => {
    // Check if user is already logged in on page load
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (savedUser && token) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Failed to parse saved user:', e);
      }
    }
  }, []);

  const handleLoginSuccess = (_token: string, loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setView('login');
  };

  // If user is logged in, show a premium success state / dashboard stub
  if (user) {
    return (
      <div className="login-container">
        <div className="nebula-glow"></div>
        <div className="login-card" style={{ maxWidth: '500px', textAlign: 'center' }}>
          <div className="logo-badge" style={{ background: 'linear-gradient(135deg, #34d399 0%, #059669 100%)' }}>
            <svg viewBox="0 0 24 24">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
            </svg>
          </div>
          
          <h1 className="brand-name" style={{ letterSpacing: '4px' }}>GİRİŞ BAŞARILI</h1>
          <div className="brand-subtitle" style={{ color: '#34d399' }}>Hoş Geldiniz</div>
          
          <div style={{ margin: '20px 0', color: '#ffffff', fontSize: '15px' }}>
            <p><strong>Ad Soyad:</strong> {user.fullname}</p>
            <p><strong>E-posta:</strong> {user.email}</p>
            <p style={{ textTransform: 'capitalize' }}><strong>Rol:</strong> {user.role}</p>
          </div>

          <button 
            className="submit-btn" 
            style={{ 
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)'
            }}
            onClick={handleLogout}
          >
            Çıkış Yap
          </button>
        </div>
      </div>
    );
  }

  // Handle views based on state
  switch (view) {
    case 'register':
      return <Register onRegisterSuccess={handleLoginSuccess} onSwitchView={setView} />;
    case 'forgot':
      return <ForgotPassword onSwitchView={setView} />;
    case 'login':
    default:
      return <Login onLoginSuccess={handleLoginSuccess} onSwitchView={setView} />;
  }
}

export default App
