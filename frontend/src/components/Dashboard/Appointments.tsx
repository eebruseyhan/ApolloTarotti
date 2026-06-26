import React, { useState, useEffect } from 'react';
import type { Category, SessionOption } from './Categories';
import { API_BASE_URL } from '../../config';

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

interface AppointmentsProps {
  appointments: Appointment[];
  categories: Category[];
  loadingAppointments: boolean;
  readAppointments: number[];
  onMarkAsRead: (appointmentId: number) => void;
}

export const Appointments: React.FC<AppointmentsProps> = ({
  appointments,
  categories,
  loadingAppointments,
  readAppointments,
  onMarkAsRead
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
      return app.status === 'confirmed' || (app.status === 'completed' && !readAppointments.includes(app.id));
    } else {
      return app.status === 'cancelled' || (app.status === 'completed' && readAppointments.includes(app.id));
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
                          app.status === 'completed' && !readAppointments.includes(app.id) ? 'rgba(139, 92, 246, 0.25)' :
                          app.status === 'completed' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color:
                          app.status === 'pending' ? '#fbbf24' :
                          app.status === 'confirmed' ? '#60a5fa' :
                          app.status === 'completed' && !readAppointments.includes(app.id) ? '#c084fc' :
                          app.status === 'completed' ? '#34d399' : '#f87171',
                        border: 
                          app.status === 'pending' ? '1px solid rgba(245, 158, 11, 0.3)' :
                          app.status === 'confirmed' ? '1px solid rgba(59, 130, 246, 0.3)' :
                          app.status === 'completed' && !readAppointments.includes(app.id) ? '1px solid rgba(167, 139, 250, 0.4)' :
                          app.status === 'completed' ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)'
                      }}
                    >
                      {app.status === 'pending' && 'Ödeme Bekliyor'}
                      {app.status === 'confirmed' && 'Fal Sırasında'}
                      {app.status === 'completed' && !readAppointments.includes(app.id) && 'Okunmadı'}
                      {app.status === 'completed' && readAppointments.includes(app.id) && 'Tamamlandı'}
                      {app.status === 'cancelled' && 'İptal Edildi'}
                    </span>

                    {/* Falı Oku Button */}
                    {app.status === 'completed' && (
                      <button
                        onClick={() => {
                          setSelectedReading(app);
                          onMarkAsRead(app.id);
                        }}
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

// TarotCalendar component moved from Dashboard.tsx
interface TarotCalendarProps {
  selectedDate: string;
  onDateSelect: (dateStr: string) => void;
}

const TarotCalendar: React.FC<TarotCalendarProps> = ({ selectedDate, onDateSelect }) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const initialDate = selectedDate ? new Date(selectedDate) : new Date();
  const [navDate, setNavDate] = useState(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));

  const monthNames = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];

  const weekdays = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];

  const year = navDate.getFullYear();
  const month = navDate.getMonth();

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    const prevMonthDate = new Date(year, month - 1, 1);
    const limitDate = new Date(today.getFullYear(), today.getMonth(), 1);
    if (prevMonthDate >= limitDate) {
      setNavDate(prevMonthDate);
    }
  };

  const handleNextMonth = () => {
    setNavDate(new Date(year, month + 1, 1));
  };

  const handleDayClick = (dayNum: number) => {
    const monthStr = String(month + 1).padStart(2, '0');
    const dayStr = String(dayNum).padStart(2, '0');
    const formatted = `${year}-${monthStr}-${dayStr}`;
    onDateSelect(formatted);
  };

  const dayCells = [];
  for (let i = 0; i < firstDayIndex; i++) {
    dayCells.push(<div key={`empty-${i}`} className="calendar-day-cell empty" />);
  }

  for (let d = 1; d <= totalDays; d++) {
    const cellDate = new Date(year, month, d);
    const isPast = cellDate < today;

    const monthStr = String(month + 1).padStart(2, '0');
    const dayStr = String(d).padStart(2, '0');
    const cellDateStr = `${year}-${monthStr}-${dayStr}`;
    const isSelected = selectedDate === cellDateStr;

    dayCells.push(
      <button
        key={`day-${d}`}
        type="button"
        disabled={isPast}
        className={`calendar-day-cell ${isSelected ? 'selected' : ''}`}
        onClick={() => handleDayClick(d)}
      >
        {d}
      </button>
    );
  }

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <button type="button" className="calendar-nav-btn" onClick={handlePrevMonth} title="Önceki Ay">
          &lt;
        </button>
        <span className="calendar-title">{monthNames[month]} {year}</span>
        <button type="button" className="calendar-nav-btn" onClick={handleNextMonth} title="Sonraki Ay">
          &gt;
        </button>
      </div>

      <div className="calendar-weekdays">
        {weekdays.map((wd) => (
          <div key={wd} className="weekday-label">{wd}</div>
        ))}
      </div>

      <div className="calendar-days-grid">
        {dayCells}
      </div>
    </div>
  );
};

// BookingModal component moved from Dashboard.tsx
export interface BookingModalProps {
  bookingSession: SessionOption;
  selectedCategory: Category;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  bookingSession,
  selectedCategory,
  onClose
}) => {
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [partnerBirthday, setPartnerBirthday] = useState('');
  const [extraQuestions, setExtraQuestions] = useState<string[]>(Array(bookingSession.extraQuestionsCount || 0).fill(''));
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');

  // Fetch slots when date or category changes
  useEffect(() => {
    const catId = bookingSession?.category_id || selectedCategory?.id;
    if (bookingDate && catId) {
      fetchAvailableSlots(bookingDate, catId);
    } else {
      setAvailableSlots([]);
      setBookingTime('');
    }
  }, [bookingDate, bookingSession, selectedCategory]);

  const fetchAvailableSlots = async (date: string, categoryId: number) => {
    try {
      setLoadingSlots(true);
      setBookingError('');
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/appointments/available-slots?date=${date}&category_id=${categoryId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        const slots = data.availableSlots || [];
        setAvailableSlots(slots);

        // Auto-set the slot to the mock "00:00" slot if available
        if (slots.length > 0) {
          setBookingTime(slots[0]);
        } else {
          setBookingTime('');
        }
      } else {
        setAvailableSlots([]);
        setBookingTime('');
      }
    } catch (e) {
      console.error('Failed to fetch slots:', e);
      setAvailableSlots([]);
      setBookingTime('');
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleQuestionChange = (index: number, value: string) => {
    const updated = [...extraQuestions];
    updated[index] = value;
    setExtraQuestions(updated);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDate || !bookingTime) {
      setBookingError('Lütfen müsait bir tarih seçin.');
      return;
    }
    if (selectedCategory?.requires_partner_info && (!partnerName || !partnerBirthday)) {
      setBookingError('Partner adı ve doğum tarihi alanları zorunludur.');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      setSubmittingBooking(true);
      setBookingError('');

      // 1. Create Appointment
      const appResponse = await fetch(`${API_BASE_URL}/api/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          category_id: bookingSession?.category_id || selectedCategory?.id,
          appointment_date: bookingDate,
          appointment_time: bookingTime,
          partner_name: selectedCategory?.requires_partner_info ? partnerName : null,
          partner_birthday: selectedCategory?.requires_partner_info ? partnerBirthday : null,
          extra_questions: extraQuestions.filter(q => q.trim() !== ''),
        })
      });

      const appData = await appResponse.json();

      if (!appResponse.ok) {
        throw new Error(appData.message || 'Randevu oluşturulurken bir hata oluştu.');
      }

      // 2. Initialize Payment Session (defaulting to iyzico simulation)
      const payResponse = await fetch(`${API_BASE_URL}/api/payments/initialize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          appointment_id: appData.appointment.id,
          gateway: 'iyzico'
        })
      });

      const payData = await payResponse.json();

      if (!payResponse.ok) {
        throw new Error(payData.message || 'Ödeme oturumu başlatılamadı.');
      }

      // Redirect user to Stripe/Iyzico or simulated payment checkout form
      if (payData.payment_url) {
        window.location.href = payData.payment_url;
      } else {
        throw new Error('Ödeme adresi alınamadı.');
      }

    } catch (e: any) {
      setBookingError(e.message || 'Bir hata oluştu.');
      setSubmittingBooking(false);
    }
  };

  return (
    <div className="booking-modal-overlay">
      <div className="booking-modal">
        <button className="modal-close-btn" onClick={onClose}>
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h3 className="category-header-title" style={{ fontSize: '20px', marginBottom: '4px' }}>Randevu Oluştur</h3>
        <p className="category-header-desc" style={{ marginBottom: '20px' }}>
          {bookingSession.name} - <span style={{ color: '#fbbf24', fontWeight: 700 }}>₺{bookingSession.price}</span>
        </p>

        {bookingError && <div className="form-alert error" style={{ marginBottom: '15px' }}>{bookingError}</div>}

        <form onSubmit={handleBookingSubmit} className="booking-form">
          {/* Custom Date Input Calendar */}
          <div className="form-group">
            <label style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>Tarih Seçin</label>
            <TarotCalendar
              selectedDate={bookingDate}
              onDateSelect={setBookingDate}
            />
          </div>

          {/* Time Slot Selection */}
          {bookingDate && (
            <div className="form-group">
              {loadingSlots ? (
                <span style={{ fontSize: '14px', color: '#cbd5e1', display: 'block', marginTop: '10px' }}>
                  Tarih müsaitliği kontrol ediliyor...
                </span>
              ) : availableSlots.length === 0 ? (
                <div className="form-alert error" style={{ padding: '12px', marginTop: '10px', borderRadius: '8px' }}>
                  Seçtiğiniz tarihte bu kategori için günlük randevu limiti dolmuştur. Lütfen başka bir gün seçin.
                </div>
              ) : (
                <div style={{
                  padding: '12px',
                  marginTop: '10px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  border: '1px solid #10b981',
                  color: '#34d399',
                  fontSize: '14px',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" style={{ flexShrink: 0 }}>
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Seçtiğiniz tarih müsait, ödemeye geçebilirsiniz.
                </div>
              )}
            </div>
          )}

          {/* Partner Information (if required) */}
          {selectedCategory.requires_partner_info && (
            <div className="form-row">
              <div className="form-group">
                <label>Partnerinizin Adı Soyadı</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="Adı Soyadı"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Partnerinizin Doğum Tarihi</label>
                <input
                  type="date"
                  className="form-input"
                  required
                  value={partnerBirthday}
                  onChange={(e) => setPartnerBirthday(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Extra Questions Fields */}
          {bookingSession.extraQuestionsCount > 0 && (
            <div className="form-group">
              <label>Ekstra Sorularınız ({bookingSession.extraQuestionsCount} soru hakkı)</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', boxSizing: 'border-box' }}>
                {Array.from({ length: bookingSession.extraQuestionsCount }).map((_, idx) => (
                  <textarea
                    key={idx}
                    className="form-input"
                    rows={2}
                    required
                    placeholder={`${idx + 1}. Sorunuzu buraya yazın...`}
                    value={extraQuestions[idx] || ''}
                    onChange={(e) => handleQuestionChange(idx, e.target.value)}
                    style={{ resize: 'none', width: '100%', boxSizing: 'border-box', display: 'block' }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="book-btn"
            disabled={submittingBooking || (bookingDate !== '' && bookingTime === '')}
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '14px',
              marginTop: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            {submittingBooking ? (
              <>
                <span className="spinner" style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid rgba(13,6,20,0.2)',
                  borderTopColor: '#0d0614',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite'
                }}></span>
                Ödeme Başlatılıyor...
              </>
            ) : (
              'Ödemeyi Başlat'
            )}
          </button>
        </form>
      </div>
      {/* Inline styles for spinner keyframes */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
