import React, { useState } from 'react';
import './Auth.css';
import { API_BASE_URL } from '../../config';

interface ForgotPasswordProps {
  onSwitchView: (view: 'login' | 'register' | 'forgot') => void;
}

export const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onSwitchView }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim()) {
      setError('Lütfen e-posta adresinizi girin.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Şifre sıfırlama bağlantısı gönderilemedi.');
      }

      setSuccess('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi! (Geliştirici modunda konsolu kontrol edebilirsiniz)');
      setEmail('');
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

        <h2 className="welcome-title">ŞİFREMİ UNUTTUM</h2>
        <p className="welcome-subtitle" style={{ textAlign: 'center', lineHeight: '1.4' }}>
          E-posta adresinizi girin, şifre sıfırlama bağlantısı gönderelim
        </p>

        {/* Alert Messages */}
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Form */}
        <form style={{ width: '100%' }} onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="forgot-email">E-posta</label>
            <div className="input-container">
              <span className="input-icon-left">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </span>
              <input
                className="form-input"
                type="email"
                id="forgot-email"
                placeholder="ornek@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <button className="submit-btn" type="submit" disabled={loading}>
            {loading ? <span className="spinner"></span> : 'Sıfırlama Bağlantısı Gönder'}
          </button>
        </form>

        {/* Divider */}
        <div className="divider-container">
          <div className="divider-line"></div>
          <span className="divider-text">veya</span>
          <div className="divider-line"></div>
        </div>

        {/* Return Link */}
        <p className="footer-text">
          <a href="#login" className="footer-link" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }} onClick={(e) => { e.preventDefault(); onSwitchView('login'); }}>
            &larr; Giriş Sayfasına Dön
          </a>
        </p>
      </div>
    </div>
  );
};
