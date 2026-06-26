import React, { useState } from 'react';
import './Auth.css';
import { API_BASE_URL } from '../../config';

interface LoginProps {
  onLoginSuccess?: (token: string, user: any) => void;
  onSwitchView: (view: 'login' | 'register' | 'forgot') => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess, onSwitchView }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim() || !password) {
      setError('Lütfen tüm alanları doldurun.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Giriş yapılırken bir hata oluştu.');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setSuccess('Giriş başarıyla tamamlandı!');

      if (onLoginSuccess) {
        setTimeout(() => {
          onLoginSuccess(data.token, data.user);
        }, 800);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Bağlantı hatası: Sunucuya erişilemedi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="nebula-glow"></div>
      
      <div className="login-card">
        {/* Logo Badge */}
        <div className="logo-badge">
          <svg viewBox="0 0 24 24">
            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
          </svg>
        </div>

        {/* Brand Header */}
        <h1 className="brand-name">ApolloTarotti</h1>
        <div className="brand-subtitle">Tarot Danışmanlık</div>

        <h2 className="welcome-title">HOŞ GELDİNİZ</h2>
        <p className="welcome-subtitle">Hesabınıza giriş yapın</p>

        {/* Alert Messages */}
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Form */}
        <form style={{ width: '100%' }} onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">E-posta</label>
            <div className="input-container">
              <span className="input-icon-left">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </span>
              <input
                className="form-input"
                type="email"
                id="email"
                placeholder="ornek@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="form-label" htmlFor="password">Şifre</label>
            <div className="input-container">
              <span className="input-icon-left">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </span>
              <input
                className="form-input"
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
              <button
                type="button"
                className="input-icon-right"
                onClick={(e) => { e.preventDefault(); setShowPassword(!showPassword); }}
                aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
              >
                {showPassword ? (
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                ) : (
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <a href="#forgot" className="forgot-password-link" onClick={(e) => { e.preventDefault(); onSwitchView('forgot'); }}>
            Şifremi unuttum
          </a>

          <button className="submit-btn" type="submit" disabled={loading}>
            {loading ? <span className="spinner"></span> : 'Giriş Yap'}
          </button>
        </form>

        {/* Divider */}
        <div className="divider-container">
          <div className="divider-line"></div>
          <span className="divider-text">veya</span>
          <div className="divider-line"></div>
        </div>

        {/* Footer */}
        <p className="footer-text">
          Hesabınız yok mu? 
          <a href="#register" className="footer-link" onClick={(e) => { e.preventDefault(); onSwitchView('register'); }}>
            Kayıt Olun
          </a>
        </p>
      </div>
    </div>
  );
};
