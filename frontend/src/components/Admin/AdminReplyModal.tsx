import React, { useState } from 'react';
import type { Appointment } from '../Dashboard/Appointments';
import './Admin.css';
import { API_BASE_URL } from '../../config';

interface AdminReplyModalProps {
  appointment: Appointment;
  categoryName: string;
  onClose: () => void;
  onReplySuccess: () => void;
}

export const AdminReplyModal: React.FC<AdminReplyModalProps> = ({
  appointment,
  categoryName,
  onClose,
  onReplySuccess
}) => {
  const [replyText, setReplyText] = useState(appointment.reading_response || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return isoStr;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) {
      setError('Lütfen fal yorumu alanını doldurun.');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      setSubmitting(true);
      setError('');

      const response = await fetch(`${API_BASE_URL}/api/admin/appointments/${appointment.id}/reply`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          reading_response: replyText
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        onReplySuccess();
        onClose();
      } else {
        setError(data.message || 'Yorum kaydedilirken bir hata oluştu.');
      }
    } catch (err) {
      console.error('Submit reading reply error:', err);
      setError('Sunucu bağlantı hatası.');
    } finally {
      setSubmitting(false);
    }
  };


  return (
    <div className="booking-modal-overlay">
      <div className="booking-modal" style={{ maxWidth: '650px' }}>
        <button className="modal-close-btn" onClick={onClose} title="Kapat">
          ✕
        </button>

        <h2 
          style={{ 
            fontFamily: "'Cinzel', serif", 
            color: '#fbbf24', 
            fontSize: '22px', 
            marginBottom: '15px',
            textShadow: '0 0 10px rgba(251, 191, 36, 0.2)' 
          }}
        >
          Fal Yorumlama Ekranı
        </h2>

        {/* Info Grid */}
        <div className="admin-modal-info-grid">
          <div className="admin-detail-section">
            <span className="admin-detail-title">Talep Detayları</span>
            <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: '1.5' }}>
              <p style={{ margin: '3px 0' }}><strong>Kategori:</strong> <span style={{ color: '#fbbf24' }}>{categoryName}</span></p>
              <p style={{ margin: '3px 0' }}><strong>Tarih:</strong> {formatDate(appointment.appointment_date)}</p>
            </div>
          </div>

          <div className="admin-detail-section">
            <span className="admin-detail-title">Kullanıcı Bilgileri</span>
            <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: '1.5' }}>
              {/* @ts-ignore */}
              <p style={{ margin: '3px 0' }}><strong>Ad Soyad:</strong> {appointment.users?.fullname || 'Bilinmeyen Kullanıcı'}</p>
              {/* @ts-ignore */}
              <p style={{ margin: '3px 0' }}><strong>E-Posta:</strong> {appointment.users?.email || '-'}</p>
            </div>
          </div>
        </div>

        {/* Partner Info & Questions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
          {appointment.additional_info?.partner_name && (
            <div className="admin-detail-section">
              <span className="admin-detail-title">İlişki / Partner Bilgileri</span>
              <p style={{ margin: '2px 0', fontSize: '13px', color: '#cbd5e1' }}>
                <strong>Partner Adı:</strong> {appointment.additional_info.partner_name}
              </p>
              <p style={{ margin: '2px 0', fontSize: '13px', color: '#cbd5e1' }}>
                <strong>Partner Doğum Tarihi:</strong> {formatDate(appointment.additional_info.partner_birthday || '')}
              </p>
            </div>
          )}

          {appointment.additional_info?.extra_questions && appointment.additional_info.extra_questions.length > 0 && (
            <div className="admin-detail-section">
              <span className="admin-detail-title">Sorulan Sorular</span>
              <ul style={{ margin: '4px 0', paddingLeft: '18px', color: '#cbd5e1', fontSize: '13px' }}>
                {appointment.additional_info.extra_questions.map((q, idx) => (
                  <li key={idx} style={{ marginBottom: '4px' }}>{q}</li>
                ))}
              </ul>
            </div>
          )}
        </div>


        {/* Text Area form */}
        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-group">
            <label>Mistik Fal Yorumu</label>
            <textarea
              className="parchment-textarea"
              placeholder="Tarot açılımı yorumunuzu ve müşterinin sorularına yanıtlarınızı buraya yazın..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              disabled={submitting}
            />
            <div className={`character-counter ${replyText.length > 2000 ? 'warning' : ''}`}>
              {replyText.length} karakter yazıldı
            </div>
          </div>

          {error && (
            <div className="form-alert error">
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
            <button
              type="button"
              className="submit-btn"
              onClick={onClose}
              disabled={submitting}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: 'none',
                flex: 1
              }}
            >
              İptal
            </button>
            <button
              type="submit"
              className="submit-btn"
              disabled={submitting}
              style={{
                background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
                color: '#0d0614',
                fontWeight: 700,
                boxShadow: '0 4px 15px rgba(251, 191, 36, 0.3)',
                flex: 2
              }}
            >
              {submitting ? 'Kaydediliyor...' : 'Yorumu Kaydet & Gönder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
