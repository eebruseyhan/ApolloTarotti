import { useState, useEffect } from 'react'
import { Login } from './components/Login/Login'
import { Register } from './components/Login/Register'
import { ForgotPassword } from './components/Login/ForgotPassword'
import { Dashboard } from './components/Dashboard/Dashboard'
import './App.css'
import './components/Login/Auth.css'

interface User {
  id: number;
  fullname: string;
  email: string;
  role: string;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'register' | 'forgot'>('login');
  
  // Payment redirect states
  const [paymentStatus, setPaymentStatus] = useState<'success' | 'cancel' | null>(null);
  const [paymentTx, setPaymentTx] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [dashboardView, setDashboardView] = useState<'home' | 'appointments'>('home');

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

    // Parse path and query parameters for checkout status
    const path = window.location.pathname;
    const params = new URLSearchParams(window.location.search);
    const tx = params.get('tx') || '';

    if (path.includes('payment-success')) {
      setPaymentStatus('success');
      setPaymentTx(tx);
    } else if (path.includes('payment-cancel')) {
      setPaymentStatus('cancel');
      setPaymentTx(tx);
      setPaymentError(params.get('error') || 'Ödeme işlemi iptal edildi veya başarısız oldu.');
    }
  }, []);

  const handleLoginSuccess = (_token: string, loggedInUser: User) => {
    setUser(loggedInUser);
    setDashboardView('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setView('login');
    setDashboardView('home');
  };

  const handleClearPaymentResult = (targetView: 'home' | 'appointments') => {
    // Reset path/search in address bar to clear query parameters
    window.history.replaceState(null, '', '/');
    setPaymentStatus(null);
    setPaymentTx('');
    setPaymentError('');
    setDashboardView(targetView);
  };

  // If a payment redirection was resolved, show success or cancel screens
  if (paymentStatus === 'success') {
    return (
      <div className="login-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="nebula-glow"></div>
        <div className="login-card" style={{ maxWidth: '500px', textAlign: 'center', padding: '40px 30px' }}>
          <div className="logo-badge" style={{ background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)', boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)' }}>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h1 className="brand-name" style={{ letterSpacing: '4px', color: '#10b981', marginTop: '20px' }}>ÖDEME BAŞARILI</h1>
          <div className="brand-subtitle" style={{ color: '#cbd5e1', fontSize: '14px', marginBottom: '20px' }}>Randevunuz Onaylandı</div>
          
          <div style={{ margin: '20px 0', color: '#cbd5e1', fontSize: '14px', lineHeight: '1.6' }}>
            <p>Fal bakımı talebiniz başarıyla alınmış ve sıraya eklenmiştir.</p>
            <p>Falınız en kısa sürede uzman yorumcularımız tarafından cevaplanacaktır.</p>
            {paymentTx && (
              <p style={{ marginTop: '15px', fontSize: '12px', color: '#94a3b8' }}>
                <strong>İşlem Kodu (Tx):</strong> <code style={{ color: '#fbbf24' }}>{paymentTx}</code>
              </p>
            )}
          </div>

          <button 
            className="submit-btn" 
            style={{ 
              background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
              boxShadow: '0 4px 15px rgba(251, 191, 36, 0.3)',
              color: '#0d0614',
              fontWeight: 700
            }}
            onClick={() => handleClearPaymentResult('appointments')}
          >
            Randevularıma Git
          </button>
        </div>
      </div>
    );
  }

  if (paymentStatus === 'cancel') {
    return (
      <div className="login-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="nebula-glow"></div>
        <div className="login-card" style={{ maxWidth: '500px', textAlign: 'center', padding: '40px 30px' }}>
          <div className="logo-badge" style={{ background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)', boxShadow: '0 0 20px rgba(239, 68, 68, 0.4)' }}>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          
          <h1 className="brand-name" style={{ letterSpacing: '4px', color: '#ef4444', marginTop: '20px' }}>ÖDEME BAŞARISIZ</h1>
          <div className="brand-subtitle" style={{ color: '#cbd5e1', fontSize: '14px', marginBottom: '20px' }}>İşlem Gerçekleştirilemedi</div>
          
          <div style={{ margin: '20px 0', color: '#cbd5e1', fontSize: '14px', lineHeight: '1.6' }}>
            <p>Ödeme işlemi iptal edildi veya bankanız tarafından reddedildi.</p>
            <p style={{ color: '#fca5a5', marginTop: '10px', fontSize: '13px' }}>
              <strong>Hata Mesajı:</strong> {paymentError}
            </p>
          </div>

          <button 
            className="submit-btn" 
            style={{ 
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#ffffff',
              boxShadow: 'none'
            }}
            onClick={() => handleClearPaymentResult('home')}
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    );
  }

  // If user is logged in, show the live dashboard
  if (user) {
    return <Dashboard user={user} onLogout={handleLogout} initialView={dashboardView} />;
  }

  // Handle anonymous auth views based on state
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
