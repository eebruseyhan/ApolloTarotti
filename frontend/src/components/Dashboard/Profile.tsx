import React, { useState } from 'react';
import './Dashboard.css';
import { API_BASE_URL } from '../../config';

interface User {
  id: number;
  fullname: string;
  email: string;
  role: string;
}

interface ProfileProps {
  user: User;
  onLogout: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ user, onLogout }) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  // Password Change States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  // Get initials for profile avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (newPassword !== confirmNewPassword) {
      setPwdError('Yeni şifreler uyuşmuyor.');
      return;
    }

    if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPwdError('Yeni şifreniz en az 8 karakter uzunluğunda olmalı, en az 1 büyük harf ve 1 rakam içermelidir.');
      return;
    }

    try {
      setChangingPassword(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      const data = await response.json();

      if (response.ok) {
        setPwdSuccess('Şifreniz başarıyla değiştirildi.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      } else {
        setPwdError(data.message || 'Şifre değiştirilemedi.');
      }
    } catch (err) {
      console.error('Change password error:', err);
      setPwdError('Bağlantı hatası: Şifre değiştirilemedi.');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (confirmInput.toLowerCase() !== 'sil') {
      setError("Lütfen onaylamak için 'sil' yazın.");
      return;
    }

    try {
      setDeleting(true);
      setError('');
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/auth/delete-account`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.removeItem('token');
        onLogout();
      } else {
        setError(data.message || 'Hesap silinirken bir hata oluştu.');
        setDeleting(false);
      }
    } catch (err) {
      console.error('Delete account error:', err);
      setError('Bağlantı hatası: Hesap silinemedi.');
      setDeleting(false);
    }
  };

  return (
    <div className="profile-panel-container" style={{ width: '100%', maxWidth: '600px', margin: '0 auto' }}>
      <div
        className="section-title"
        style={{
          fontSize: '24px',
          fontFamily: "'Cinzel', serif",
          letterSpacing: '2px',
          textTransform: 'uppercase',
          marginBottom: '25px',
          color: '#f3f4f6',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          paddingBottom: '10px'
        }}
      >
        Profil Bilgileri
      </div>

      {error && <div className="form-alert error" style={{ marginBottom: '20px' }}>{error}</div>}

      <div
        className="profile-card"
        style={{
          background: 'rgba(30, 20, 45, 0.25)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          padding: '30px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          boxSizing: 'border-box'
        }}
      >
        <div
          className="profile-avatar-large"
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
            fontWeight: 700,
            color: '#fff',
            boxShadow: '0 0 20px rgba(139, 92, 246, 0.4)'
          }}
        >
          {getInitials(user.fullname)}
        </div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
            <span style={{ color: '#9ca3af', fontSize: '14px' }}>Ad Soyad</span>
            <span style={{ color: '#fff', fontSize: '15px', fontWeight: 600 }}>{user.fullname}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
            <span style={{ color: '#9ca3af', fontSize: '14px' }}>E-Posta</span>
            <span style={{ color: '#fff', fontSize: '15px', fontWeight: 600 }}>{user.email}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
            <span style={{ color: '#9ca3af', fontSize: '14px' }}>Hesap Tipi</span>
            <span style={{ color: '#fbbf24', fontSize: '14px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {user.role === 'admin' ? 'Yönetici' : 'Müşteri'}
            </span>
          </div>
        </div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
          <button
            onClick={onLogout}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              color: '#fff',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
          >
            Çıkış Yap
          </button>

          <button
            onClick={() => setShowConfirmModal(true)}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              color: '#f87171',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
              e.currentTarget.style.color = '#ef4444';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
              e.currentTarget.style.color = '#f87171';
            }}
          >
            Hesabımı Sil
          </button>
        </div>
      </div>

      {/* PASSWORD CHANGE FORM */}
      <div
        className="profile-card"
        style={{
          background: 'rgba(30, 20, 45, 0.25)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          padding: '30px',
          marginTop: '25px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          gap: '15px'
        }}
      >
        <h4 style={{ margin: '0 0 5px 0', fontFamily: "'Cinzel', serif", fontSize: '18px', color: '#fbbf24', letterSpacing: '1px' }}>Şifre Değiştir</h4>

        {pwdError && <div className="form-alert error" style={{ width: '100%', boxSizing: 'border-box' }}>{pwdError}</div>}
        {pwdSuccess && <div className="form-alert success" style={{ width: '100%', backgroundColor: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10b981', color: '#34d399', padding: '10px', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' }}>{pwdSuccess}</div>}

        <form onSubmit={handlePasswordChange} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '13px', color: '#9ca3af', textAlign: 'left', display: 'block' }}>Mevcut Şifre</label>
            <input
              type="password"
              className="form-input"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '8px',
                backgroundColor: 'rgba(0,0,0,0.2)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#fff',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '13px', color: '#9ca3af', textAlign: 'left', display: 'block' }}>Yeni Şifre</label>
            <input
              type="password"
              className="form-input"
              required
              placeholder="En az 8 karakter, 1 büyük harf ve 1 rakam içermelidir"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '8px',
                backgroundColor: 'rgba(0,0,0,0.2)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#fff',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '13px', color: '#9ca3af', textAlign: 'left', display: 'block' }}>Yeni Şifre Tekrar</label>
            <input
              type="password"
              className="form-input"
              required
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '8px',
                backgroundColor: 'rgba(0,0,0,0.2)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#fff',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={changingPassword}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#8b5cf6',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'background 0.2s',
              marginTop: '10px'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#7c3aed'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#8b5cf6'}
          >
            {changingPassword ? 'Şifre Güncelleniyor...' : 'Şifreyi Değiştir'}
          </button>
        </form>
      </div>

      {/* Account Deletion Confirmation Modal */}
      {showConfirmModal && (
        <div
          className="booking-modal-overlay"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(13, 6, 20, 0.85)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
            boxSizing: 'border-box'
          }}
        >
          <div
            className="booking-modal"
            style={{
              background: 'rgba(30, 15, 30, 0.6)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '16px',
              padding: '25px',
              maxWidth: '450px',
              width: '100%',
              boxSizing: 'border-box',
              position: 'relative',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 40px rgba(239, 68, 68, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              gap: '15px'
            }}
          >
            <h3
              style={{
                fontSize: '20px',
                fontFamily: "'Cinzel', serif",
                letterSpacing: '1px',
                color: '#ef4444',
                margin: 0
              }}
            >
              Hesabınızı Silmek İstediğinizden Emin Misiniz?
            </h3>

            <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
              Hesabınızı silmek geri döndürülemez bir işlemdir. Tüm aktif/geçmiş randevularınız ve ödeme geçmişiniz kalıcı olarak silinecektir.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '13px', color: '#9ca3af' }}>
                Onaylamak için lütfen aşağıdaki kutuya <strong>sil</strong> yazın:
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="sil"
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(0,0,0,0.2)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#fff',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
              <button
                disabled={deleting}
                onClick={() => {
                  setShowConfirmModal(false);
                  setConfirmInput('');
                  setError('');
                }}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  color: '#fff',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                Vazgeç
              </button>

              <button
                disabled={deleting || confirmInput.toLowerCase() !== 'sil'}
                onClick={handleDeleteAccount}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: confirmInput.toLowerCase() === 'sil' ? '#ef4444' : 'rgba(239, 68, 68, 0.1)',
                  color: confirmInput.toLowerCase() === 'sil' ? '#fff' : '#f87171',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: confirmInput.toLowerCase() === 'sil' ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                {deleting ? 'Siliniyor...' : 'Evet, Sil'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
