import React, { useState } from 'react';

export interface Appointment {
  id: number;
  category_id: number | null;
  appointment_date: string;
  appointment_time: string;
  status: string;
  reading_response?: string | null;
  additional_info?: {
    partner_name?: string | null;
    partner_birthday?: string | null;
    extra_questions?: string[];
  } | null;
  category_name?: string;
  payments?: {
    amount: string;
    status: string;
    created_at: string;
  }[];
}

export interface Category {
  id: number;
  name: string;
  base_price: string | number;
  extra_question_price?: string | number | null;
  max_extra_questions?: number | null;
  requires_partner_info?: boolean | null;
  tier_prices?: any;
}

interface AppointmentsProps {
  appointments: Appointment[];
  categories: Category[];
  loadingAppointments: boolean;
}

export const Appointments: React.FC<AppointmentsProps> = ({
  appointments,
  categories,
  loadingAppointments
}) => {
  const [activeTab, setActiveTab] = useState<'active' | 'past'>('active');
  const [selectedReading, setSelectedReading] = useState<Appointment | null>(null);

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return isoStr;
    }
  };

  const filteredAppointments = appointments.filter((app) => {
    if (activeTab === 'active') {
      return app.status === 'pending' || app.status === 'confirmed';
    } else {
      return app.status === 'completed' || app.status === 'cancelled';
    }
  });

  return (
    <div className="appointments-panel-container" style={{ width: '100%' }}>
      {/* Title */}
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
        Randevularım
      </div>

      {/* Filter Tabs */}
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
          onClick={() => setActiveTab('active')}
          style={{
            padding: '10px 20px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            backgroundColor: activeTab === 'active' ? 'rgba(139, 92, 246, 0.25)' : 'rgba(255, 255, 255, 0.03)',
            color: activeTab === 'active' ? '#c084fc' : '#9ca3af',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: activeTab === 'active' ? '#a78bfa' : 'rgba(255,255,255,0.05)',
            transition: 'all 0.3s ease',
            outline: 'none'
          }}
        >
          Aktif Randevularım
        </button>
        <button
          onClick={() => setActiveTab('past')}
          style={{
            padding: '10px 20px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            backgroundColor: activeTab === 'past' ? 'rgba(139, 92, 246, 0.25)' : 'rgba(255, 255, 255, 0.03)',
            color: activeTab === 'past' ? '#c084fc' : '#9ca3af',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: activeTab === 'past' ? '#a78bfa' : 'rgba(255,255,255,0.05)',
            transition: 'all 0.3s ease',
            outline: 'none'
          }}
        >
          Geçmiş Randevularım
        </button>
      </div>

      {/* Main Content */}
      {loadingAppointments ? (
        <div className="empty-state" style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>
          Randevular yükleniyor...
        </div>
      ) : filteredAppointments.length === 0 ? (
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
          {activeTab === 'active' 
            ? 'Henüz aktif bir randevunuz bulunmamaktadır.' 
            : 'Henüz tamamlanmış bir randevunuz bulunmamaktadır.'}
        </div>
      ) : (
        <div className="appointments-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredAppointments.map((app) => {
            const catName = app.category_name || (categories.find(c => c.id === app.category_id)?.name) || 'Tarot Danışmanlığı';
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
                  <span 
                    className="app-category" 
                    style={{ 
                      fontSize: '16px', 
                      fontWeight: 700, 
                      color: '#fbbf24',
                      textTransform: 'uppercase',
                      letterSpacing: '1px'
                    }}
                  >
                    {catName}
                  </span>
                  <span className="app-date" style={{ fontSize: '13px', color: '#9ca3af' }}>
                    {formatDate(app.appointment_date)} - {app.appointment_time}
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
                        <strong>Partner:</strong> {app.additional_info.partner_name} ({formatDate(app.additional_info.partner_birthday || '')})
                      </p>
                    )}
                    {app.additional_info?.extra_questions && app.additional_info.extra_questions.length > 0 && (
                      <div style={{ margin: '6px 0', fontSize: '14px', color: '#cbd5e1' }}>
                        <strong>Sorularınız:</strong>
                        <ul style={{ margin: '4px 0', paddingLeft: '18px', color: '#9ca3af' }}>
                          {app.additional_info.extra_questions.map((q, j) => (
                            <li key={j} style={{ marginBottom: '2px' }}>{q}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <p style={{ margin: '4px 0', color: '#a78bfa', fontSize: '14px' }}>
                      <strong>Ödenen Tutar:</strong> ₺{parseFloat(amount)}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {/* Status Badge */}
                    <span 
                      className={`app-status-badge ${app.status}`}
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
                      {app.status === 'confirmed' && 'Fal Sırasında'}
                      {app.status === 'completed' && 'Tamamlandı'}
                      {app.status === 'cancelled' && 'İptal Edildi'}
                    </span>

                    {/* Falı Oku Button */}
                    {app.status === 'completed' && (
                      <button
                        onClick={() => setSelectedReading(app)}
                        style={{
                          backgroundColor: '#fbbf24',
                          color: '#0d0614',
                          border: 'none',
                          padding: '8px 16px',
                          borderRadius: '8px',
                          fontWeight: 700,
                          fontSize: '13px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          transition: 'transform 0.2s ease, opacity 0.2s ease',
                          boxShadow: '0 4px 12px rgba(251, 191, 36, 0.2)'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                          <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                        </svg>
                        Falı Oku
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* GORGEOUS TAROT READING VIEWER MODAL */}
      {selectedReading && (
        <div 
          className="booking-modal-overlay" 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(13, 6, 20, 0.8)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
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
              background: 'rgba(25, 15, 40, 0.45)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(251, 191, 36, 0.2)',
              borderRadius: '16px',
              padding: '25px',
              maxWidth: '650px',
              width: '100%',
              boxSizing: 'border-box',
              position: 'relative',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 40px rgba(139, 92, 246, 0.15)',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '85vh'
            }}
          >
            {/* Close Button */}
            <button 
              className="modal-close-btn" 
              onClick={() => setSelectedReading(null)}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: 'rgba(255,255,255,0.05)',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Header info */}
            <h3 
              className="category-header-title" 
              style={{ 
                fontSize: '20px', 
                marginBottom: '4px',
                fontFamily: "'Cinzel', serif",
                letterSpacing: '1px',
                color: '#fbbf24'
              }}
            >
              Tarot Yorumunuz
            </h3>
            <p className="category-header-desc" style={{ marginBottom: '16px', fontSize: '13px', color: '#9ca3af' }}>
              {selectedReading.category_name || 'Tarot Danışmanlığı'} - {formatDate(selectedReading.appointment_date)}
            </p>

            {/* Scrollable Content Area */}
            <div 
              style={{ 
                overflowY: 'auto', 
                flex: 1, 
                paddingRight: '6px', 
                marginBottom: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}
            >
              {/* Partner and Info Details */}
              {selectedReading.additional_info?.partner_name && (
                <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.03)' }}>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#9ca3af', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Partner Bilgileri</span>
                  <span style={{ fontSize: '14px', color: '#e5e7eb' }}>
                    {selectedReading.additional_info.partner_name} ({formatDate(selectedReading.additional_info.partner_birthday || '')})
                  </span>
                </div>
              )}

              {/* User Questions */}
              {selectedReading.additional_info?.extra_questions && selectedReading.additional_info.extra_questions.length > 0 && (
                <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.03)' }}>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#9ca3af', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Fal Sorularınız</span>
                  <ul style={{ margin: 0, paddingLeft: '16px', color: '#cbd5e1', fontSize: '14px' }}>
                    {selectedReading.additional_info.extra_questions.map((q, idx) => (
                      <li key={idx} style={{ marginBottom: '4px' }}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Interpretation Response */}
              <div 
                className="tarot-response-body"
                style={{
                  background: 'linear-gradient(135deg, rgba(30, 15, 50, 0.4) 0%, rgba(13, 6, 20, 0.5) 100%)',
                  border: '1px solid rgba(251, 191, 36, 0.15)',
                  borderRadius: '12px',
                  padding: '18px',
                  boxSizing: 'border-box',
                  fontSize: '15px',
                  lineHeight: '1.7',
                  color: '#e2e8f0',
                  whiteSpace: 'pre-line',
                  fontFamily: "'Playfair Display', serif"
                }}
              >
                {selectedReading.reading_response || 'Falınız yorumlanmaktadır.'}
              </div>
            </div>

            {/* Footer Close Button */}
            <button
              onClick={() => setSelectedReading(null)}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: 'rgba(255,255,255,0.05)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
            >
              Kapat
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
