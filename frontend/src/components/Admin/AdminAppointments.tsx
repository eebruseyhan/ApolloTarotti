import React, { useState, useEffect } from 'react';
import type { Category } from '../Dashboard/Categories';
import type { Appointment } from '../Dashboard/Appointments';
import { AdminReplyModal } from './AdminReplyModal';
import './Admin.css';
import { API_BASE_URL } from '../../config';

interface AdminAppointmentsProps {
  categories: Category[];
}

export const AdminAppointments: React.FC<AdminAppointmentsProps> = ({ categories }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'confirmed' | 'completed' | 'all'>('confirmed');
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  useEffect(() => {
    fetchAppointments();
  }, [activeTab]);

  const fetchAppointments = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Oturum anahtarı bulunamadı. Lütfen tekrar giriş yapın.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`${API_BASE_URL}/api/admin/appointments?status=${activeTab}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setAppointments(data.appointments || []);
      } else {
        setError(data.message || 'Fal listesi alınamadı.');
      }
    } catch (err) {
      console.error('Fetch admin appointments error:', err);
      setError('Sunucu bağlantı hatası.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="admin-panel-container">
      <div 
        className="section-title"
        style={{ 
          fontSize: '24px', 
          fontFamily: "'Cinzel', serif", 
          letterSpacing: '2px', 
          textTransform: 'uppercase',
          marginBottom: '20px',
          color: '#f3f4f6',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          paddingBottom: '10px'
        }}
      >
        Yönetici Fal Paneli
      </div>

      {/* Tabs */}
      <div 
        className="tabs-container" 
        style={{ 
          display: 'flex', 
          gap: '12px', 
          marginBottom: '25px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          paddingBottom: '12px'
        }}
      >
        <button
          onClick={() => setActiveTab('confirmed')}
          style={{
            padding: '10px 20px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            backgroundColor: activeTab === 'confirmed' ? 'rgba(251, 191, 36, 0.15)' : 'rgba(255, 255, 255, 0.03)',
            color: activeTab === 'confirmed' ? '#fbbf24' : '#9ca3af',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: activeTab === 'confirmed' ? '#fbbf24' : 'rgba(255,255,255,0.05)',
            transition: 'all 0.3s ease',
            outline: 'none'
          }}
        >
          Bekleyen Fallar
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          style={{
            padding: '10px 20px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            backgroundColor: activeTab === 'completed' ? 'rgba(139, 92, 246, 0.25)' : 'rgba(255, 255, 255, 0.03)',
            color: activeTab === 'completed' ? '#c084fc' : '#9ca3af',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: activeTab === 'completed' ? '#a78bfa' : 'rgba(255,255,255,0.05)',
            transition: 'all 0.3s ease',
            outline: 'none'
          }}
        >
          Yorumlanmış Geçmiş Fallar
        </button>
      </div>

      {loading ? (
        <div className="empty-state" style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>
          Fallar yükleniyor...
        </div>
      ) : error ? (
        <div className="form-alert error" style={{ textAlign: 'center', marginBottom: '20px' }}>
          {error}
        </div>
      ) : appointments.length === 0 ? (
        <div 
          className="empty-state" 
          style={{ 
            padding: '40px 20px', 
            textAlign: 'center', 
            color: '#9ca3af',
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderRadius: '12px',
            border: '1px dashed rgba(255,255,255,0.05)'
          }}
        >
          {activeTab === 'confirmed' 
            ? 'Şu anda bekleyen aktif bir fal talebi bulunmamaktadır. Yıldızlar sakin...' 
            : activeTab === 'completed'
            ? 'Henüz yorumlanmış bir fal geçmişi bulunmamaktadır.'
            : 'Sistemde kayıtlı herhangi bir talep bulunamadı.'}
        </div>
      ) : (
        <div className="appointments-list" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {appointments.map((app) => {
            const catName = app.category_name || (categories.find(c => c.id === app.category_id)?.name) || 'Tarot Danışmanlığı';
            // @ts-ignore
            const customerName = app.users?.fullname || 'Bilinmeyen Kullanıcı';
            // @ts-ignore
            const customerEmail = app.users?.email || '-';
            const amount = app.payments && app.payments[0] ? app.payments[0].amount : '0';

            return (
              <div 
                key={app.id} 
                className="appointment-item-card"
                style={{
                  background: 'rgba(30, 20, 45, 0.25)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  padding: '20px',
                  boxSizing: 'border-box'
                }}
              >
                <div 
                  className="app-card-top" 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    marginBottom: '14px',
                    borderBottom: '1px solid rgba(255,255,255,0.03)',
                    paddingBottom: '8px'
                  }}
                >
                  <div>
                    <span 
                      className="app-category" 
                      style={{ 
                        fontSize: '16px', 
                        fontWeight: 700, 
                        color: '#fbbf24',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        marginRight: '12px'
                      }}
                    >
                      {catName}
                    </span>
                    <span 
                      style={{ 
                        fontSize: '13px', 
                        color: '#a78bfa',
                        background: 'rgba(138, 92, 246, 0.1)',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        border: '1px solid rgba(138, 92, 246, 0.15)'
                      }}
                    >
                      Talep Sahibi: <strong>{customerName}</strong> ({customerEmail})
                    </span>
                  </div>
                  <span className="app-date" style={{ fontSize: '13px', color: '#9ca3af' }}>
                    {formatDate(app.appointment_date)}
                  </span>
                </div>

                <div 
                  className="app-card-body" 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-end',
                    flexWrap: 'wrap',
                    gap: '16px'
                  }}
                >
                  <div className="app-meta-details" style={{ flex: 1, minWidth: '250px' }}>
                    {app.additional_info?.partner_name && (
                      <p style={{ margin: '4px 0', fontSize: '14px', color: '#e5e7eb' }}>
                        <strong>Partner Bilgisi:</strong> {app.additional_info.partner_name} ({formatDate(app.additional_info.partner_birthday || '')})
                      </p>
                    )}
                    {app.additional_info?.extra_questions && app.additional_info.extra_questions.length > 0 && (
                      <div style={{ margin: '6px 0', fontSize: '14px', color: '#cbd5e1' }}>
                        <strong>Müşteri Soruları:</strong>
                        <ul style={{ margin: '4px 0', paddingLeft: '18px', color: '#9ca3af' }}>
                          {app.additional_info.extra_questions.map((q, j) => (
                            <li key={j} style={{ marginBottom: '2px' }}>{q}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <p style={{ margin: '4px 0', color: '#cbd5e1', fontSize: '14px' }}>
                      <strong>İşlem Bedeli:</strong> <span style={{ color: '#fbbf24', fontWeight: 600 }}>₺{parseFloat(amount)}</span>
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {/* Status Badge */}
                    <span 
                      style={{
                        padding: '6px 14px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        backgroundColor: 
                          app.status === 'pending' ? 'rgba(245, 158, 11, 0.15)' :
                          app.status === 'confirmed' ? 'rgba(59, 130, 246, 0.15)' :
                          app.status === 'completed' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color:
                          app.status === 'pending' ? '#fbbf24' :
                          app.status === 'confirmed' ? '#60a5fa' :
                          app.status === 'completed' ? '#34d399' : '#f87171',
                        border: 
                          app.status === 'pending' ? '1px solid rgba(245, 158, 11, 0.3)' :
                          app.status === 'confirmed' ? '1px solid rgba(59, 130, 246, 0.3)' :
                          app.status === 'completed' ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)'
                      }}
                    >
                      {app.status === 'pending' && 'Ödeme Bekliyor'}
                      {app.status === 'confirmed' && 'Yorum Bekliyor'}
                      {app.status === 'completed' && 'Tamamlandı'}
                      {app.status === 'cancelled' && 'İptal Edildi'}
                    </span>

                    {/* Action buttons */}
                    {app.status === 'confirmed' && (
                      <button
                        onClick={() => setSelectedAppointment(app)}
                        style={{
                          background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
                          color: '#0d0614',
                          border: 'none',
                          borderRadius: '30px',
                          padding: '8px 20px',
                          fontWeight: 700,
                          fontSize: '13px',
                          cursor: 'pointer',
                          boxShadow: '0 4px 12px rgba(251, 191, 36, 0.25)',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                      >
                        Falı Yorumla
                      </button>
                    )}

                    {app.status === 'completed' && (
                      <button
                        onClick={() => setSelectedAppointment(app)}
                        style={{
                          background: 'rgba(168, 85, 247, 0.1)',
                          color: '#c084fc',
                          border: '1px solid rgba(168, 85, 247, 0.3)',
                          borderRadius: '30px',
                          padding: '8px 20px',
                          fontWeight: 600,
                          fontSize: '13px',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(168, 85, 247, 0.2)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(168, 85, 247, 0.1)'}
                      >
                        Yorumu Güncelle
                      </button>
                    )}
                  </div>
                </div>

                {/* Display existing response */}
                {app.status === 'completed' && app.reading_response && (
                  <div className="app-reading-box" style={{ marginTop: '15px' }}>
                    <div className="app-reading-title">Yapılan Yorum</div>
                    <p className="app-reading-text">{app.reading_response}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Admin Reply Modal */}
      {selectedAppointment && (
        <AdminReplyModal
          appointment={selectedAppointment}
          categoryName={
            selectedAppointment.category_name || 
            categories.find(c => c.id === selectedAppointment.category_id)?.name || 
            'Tarot Danışmanlığı'
          }
          onClose={() => setSelectedAppointment(null)}
          onReplySuccess={fetchAppointments}
        />
      )}
    </div>
  );
};
