import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Appointments } from './Appointments';
import './Dashboard.css';

interface Category {
  id: number;
  name: string;
  base_price: string | number;
  requires_partner_info: boolean;
  extra_question_price: string | number | null;
  max_extra_questions: number | null;
  tier_prices: any;
}

interface User {
  id: number;
  fullname: string;
  email: string;
  role: string;
}

interface Appointment {
  id: number;
  category_id: number;
  appointment_date: string;
  appointment_time: string;
  status: 'pending' | 'confirmed' | 'completed';
  reading_response: string | null;
  additional_info: {
    partner_name?: string | null;
    partner_birthday?: string | null;
    extra_questions?: string[];
  } | null;
  payments?: {
    amount: string;
    status: string;
    created_at: string;
  }[];
}

interface SessionOption {
  name: string;
  price: number;
  description: string;
  duration: string;
  cards: string;
  extraQuestionsCount: number;
  category_id?: number;
}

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

interface DashboardProps {
  user: User;
  onLogout: () => void;
  initialView?: 'home' | 'appointments' | 'category';
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onLogout, initialView = 'home' }) => {
  const [view, setView] = useState<'home' | 'appointments' | 'category'>(initialView);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  
  // Booking Form States
  const [bookingSession, setBookingSession] = useState<SessionOption | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [partnerBirthday, setPartnerBirthday] = useState('');
  const [extraQuestions, setExtraQuestions] = useState<string[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');

  // Fetch initial data
  useEffect(() => {
    fetchCategories();
    fetchAppointments();
  }, []);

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

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const response = await fetch('http://localhost:5001/api/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories || []);
      }
    } catch (e) {
      console.error('Failed to fetch categories:', e);
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchAppointments = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
      setLoadingAppointments(true);
      const response = await fetch('http://localhost:5001/api/appointments/my-history', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setAppointments(data.appointments || []);
      }
    } catch (e) {
      console.error('Failed to fetch appointments:', e);
    } finally {
      setLoadingAppointments(false);
    }
  };

  const fetchAvailableSlots = async (date: string, categoryId: number) => {
    try {
      setLoadingSlots(true);
      setBookingError('');
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5001/api/appointments/available-slots?date=${date}&category_id=${categoryId}`, {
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

  const getSessionOptionsForCategory = (category: Category): SessionOption[] => {
    if (category.id === 21 || category.name.toLowerCase().includes('ilişki')) {
      return [
        {
          name: 'İlişki Açılımı (1 Soru)',
          price: 360,
          description: 'Genel analiz ve merak ettiğiniz 1 özel sorunun yanıtı.',
          duration: '45 dk',
          cards: '4 kart',
          extraQuestionsCount: 1,
        },
        {
          name: 'İlişki Açılımı (2 Soru)',
          price: 420,
          description: 'Karşılıklı beklentiler, gizli duygular ve merak ettiğiniz 2 detaylı soru.',
          duration: '60 dk',
          cards: '7 kart',
          extraQuestionsCount: 2,
        },
        {
          name: 'İlişki Açılımı (3 Soru)',
          price: 480,
          description: 'Kapsamlı ilişki uyum haritası ve aklınızdaki 3 detaylı soru.',
          duration: '90 dk',
          cards: '12 kart',
          extraQuestionsCount: 3,
        },
      ];
    }

    if (category.id === 26 || category.name.toLowerCase().includes('soru')) {
      const tierPrices = category.tier_prices || { '1': 120, '2': 190, '3': 250, '4': 310, '5': 360 };
      return [
        {
          name: 'Tek Soru Bakımı',
          price: Number(tierPrices['1'] || 120),
          description: 'Merak ettiğiniz tek bir konuya odaklanan net tarot yorumu.',
          duration: '20 dk',
          cards: '3 kart',
          extraQuestionsCount: 1,
        },
        {
          name: 'Çift Soru Bakımı',
          price: Number(tierPrices['2'] || 190),
          description: 'İki farklı sorunuz için detaylı ve bağlantılı kart analizi.',
          duration: '30 dk',
          cards: '5 kart',
          extraQuestionsCount: 2,
        },
        {
          name: 'Üç Soru Bakımı',
          price: Number(tierPrices['3'] || 250),
          description: 'Hayatınızın farklı alanlarından merak ettiğiniz 3 soruya rehberlik.',
          duration: '45 dk',
          cards: '7 kart',
          extraQuestionsCount: 3,
        },
        {
          name: 'Dört Soru Bakımı',
          price: Number(tierPrices['4'] || 310),
          description: 'Kapsamlı soru-cevap seansı ile 4 soruya tarot ışığı.',
          duration: '60 dk',
          cards: '9 kart',
          extraQuestionsCount: 4,
        },
        {
          name: 'Beş Soru Bakımı',
          price: Number(tierPrices['5'] || 360),
          description: 'Tüm merak ettikleriniz için en derin analizli 5 soru bakımı.',
          duration: '90 dk',
          cards: '12 kart',
          extraQuestionsCount: 5,
        },
      ];
    }

    if (category.id === 23 || category.name.toLowerCase().includes('evren')) {
      return [
        {
          name: 'Evrenden Aşk Mesajı',
          price: 100,
          description: 'Aşk hayatınız için evrenin size iletmek istediği anlık rehberlik.',
          duration: '15 dk',
          cards: '1 kart',
          extraQuestionsCount: 0,
          category_id: 23,
        },
        {
          name: 'Evrenden Kariyer Mesajı',
          price: 100,
          description: 'İş ve finansal yaşamınız için evrensel mesaj ve rehberlik.',
          duration: '15 dk',
          cards: '1 kart',
          extraQuestionsCount: 0,
          category_id: 24,
        },
        {
          name: 'Evrenden Genel Mesaj',
          price: 100,
          description: 'Şu anki genel enerjiniz ve yakın gelecek için evrensel rehberlik kartı.',
          duration: '15 dk',
          cards: '1 kart',
          extraQuestionsCount: 0,
          category_id: 25,
        },
      ];
    }

    // Default 1 option layout for single option types
    return [
      {
        name: category.name,
        price: Number(category.base_price),
        description: `${category.name} alanında ruhsal rehberlik seansı.`,
        duration: '20 dk',
        cards: '1 kart',
        extraQuestionsCount: 0,
      },
    ];
  };

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    setView('category');
    // Initialize questions array
    const options = getSessionOptionsForCategory(category);
    setExtraQuestions(Array(options[0]?.extraQuestionsCount || 0).fill(''));
  };

  const handleOpenBookingModal = (session: SessionOption) => {
    setBookingSession(session);
    setExtraQuestions(Array(session.extraQuestionsCount).fill(''));
    setBookingDate('');
    setBookingTime('');
    setPartnerName('');
    setPartnerBirthday('');
    setBookingError('');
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
      const appResponse = await fetch('http://localhost:5001/api/appointments', {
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
      const payResponse = await fetch('http://localhost:5001/api/payments/initialize', {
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

  // Helper to resolve dynamic category icons
  const getCategoryIcon = (catName: string) => {
    const lower = catName.toLowerCase();
    if (lower.includes('aşk') || lower.includes('ilişki')) {
      return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      );
    }
    if (lower.includes('kariyer') || lower.includes('iş')) {
      return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      );
    }
    if (lower.includes('soru')) {
      return (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }
    // Default star / magical icon
    return (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
      </svg>
    );
  };

  const getCategoryClass = (catName: string) => {
    const lower = catName.toLowerCase();
    if (lower.includes('aşk')) return 'love';
    if (lower.includes('ilişki')) return 'relation';
    if (lower.includes('kariyer')) return 'career';
    if (lower.includes('aklımdaki')) return 'ex';
    return '';
  };



  return (
    <div className="dashboard-container">
      <div className="dashboard-glow"></div>
      
      {/* Modular Sidebar Component */}
      <Sidebar
        currentView={view}
        selectedCategory={selectedCategory}
        categories={categories}
        user={user}
        appointmentsCount={appointments.filter(app => app.status !== 'completed').length}
        onViewChange={(v) => {
          setView(v);
          setSelectedCategory(null);
        }}
        onCategorySelect={handleCategorySelect}
        onLogout={onLogout}
      />

      <main className="main-content">
        <header className="main-header">
          <h2 className="header-title">
            {view === 'appointments' ? 'Randevularım' : selectedCategory ? selectedCategory.name : 'Mistik Portal'}
          </h2>
          <div className="header-actions">
            <button className="header-icon-btn" onClick={() => setView('appointments')} title="Randevularım">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {appointments.filter(app => app.status !== 'completed').length > 0 && (
                <span className="badge">{appointments.filter(app => app.status !== 'completed').length}</span>
              )}
            </button>
          </div>
        </header>

        <div className="content-area">
          {/* HOME PANEL */}
          {view === 'home' && (
            <>
              <div className="dashboard-banner">
                <div className="banner-left">
                  <div className="banner-icon-wrapper">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                  </div>
                  <div className="banner-text-content">
                    <h3 className="banner-title">Evrenin Sesine <em>Kulak Ver</em></h3>
                    <p className="banner-subtitle">Gizemli tarot kartları ile geleceğin kapılarını aralayın ve aklınızdaki soruların cevaplarını bulun.</p>
                  </div>
                </div>
              </div>

              <div className="section-title">BAKIM KATEGORİLERİ</div>
              {loadingCategories ? (
                <div className="empty-state">Kategoriler yükleniyor...</div>
              ) : (
                <div className="category-grid">
                  {categories
                    .reduce<Category[]>((acc, cat) => {
                      if (cat.id === 23) {
                        acc.push({ ...cat, name: 'Evrenden Mesaj' });
                      } else if (cat.id === 24 || cat.id === 25) {
                        // skip
                      } else {
                        acc.push(cat);
                      }
                      return acc;
                    }, [])
                    .map((cat) => {
                      const options = getSessionOptionsForCategory(cat);
                      const optionsCount = options.length;
                      return (
                        <div 
                          key={cat.id} 
                          className={`category-card ${getCategoryClass(cat.name)}`}
                          onClick={() => handleCategorySelect(cat)}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="category-card-icon">
                            {getCategoryIcon(cat.name)}
                          </div>
                          <h4 className="category-card-name">{cat.name}</h4>
                          <p className="category-card-desc">
                            {cat.id === 21 && 'Aşk ve ilişkilerinizdeki düğümleri çözmek için en özel enerjisel analizler.'}
                            {cat.id === 22 && 'Aklınızdaki kişinin bilinçaltı düşüncelerini ve size söylemek istediklerini öğrenin.'}
                            {cat.id === 26 && 'Sormak istediğiniz sorulara derinlemesine tarot kartı yorumları alın.'}
                            {cat.id === 23 && 'Kaderiniz, iş veya aşk hayatınız hakkında evrenden rehberlik mesajı.'}
                            {!((cat.id >= 21 && cat.id <= 23) || cat.id === 26) && 'Geleceğe ışık tutan tarot ve durugörü yorumlama seansı.'}
                          </p>
                          <button className="category-card-action">
                            {optionsCount} seçenek <span style={{ transition: 'transform 0.2s' }}>&gt;</span>
                          </button>
                        </div>
                      );
                    })}
                </div>
              )}
            </>
          )}

          {/* CATEGORY OPTIONS PANEL (Matching user screenshot) */}
          {view === 'category' && selectedCategory && (
            <>
              <button className="back-link" onClick={() => { setView('home'); setSelectedCategory(null); }}>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Ana Sayfa
              </button>

              <div className="category-banner">
                <div className="category-header-main">
                  <div className="category-header-icon">
                    {getCategoryIcon(selectedCategory.name)}
                  </div>
                  <div className="category-header-text">
                    <h3 className="category-header-title">{selectedCategory.name}</h3>
                    <p className="category-header-desc">Kalbinizdeki soruların cevabını bulmak için en uygun seansı seçin.</p>
                  </div>
                </div>
              </div>

              <div className="section-title" style={{ marginTop: '20px' }}>MEVCUT SEANSLAR</div>
              <div className="session-grid">
                {getSessionOptionsForCategory(selectedCategory).map((session, i) => (
                  <div key={i} className="session-card">
                    <div className="session-card-header">
                      <h4 className="session-name">{session.name}</h4>
                      <p className="session-price">₺{session.price}</p>
                    </div>
                    <p className="session-desc">{session.description}</p>
                    <div className="session-footer">
                      <div className="session-features">
                        <div className="feature-item">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {session.duration}
                        </div>
                        <div className="feature-item">
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                          </svg>
                          {session.cards}
                        </div>
                      </div>
                      <button className="book-btn" onClick={() => handleOpenBookingModal(session)}>
                        Randevu Al
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* APPOINTMENTS PANEL */}
          {view === 'appointments' && (
            <Appointments
              appointments={appointments}
              categories={categories}
              loadingAppointments={loadingAppointments}
            />
          )}
        </div>
      </main>

      {/* GLASSMORPHISM BOOKING MODAL */}
      {bookingSession && selectedCategory && (
        <div className="booking-modal-overlay">
          <div className="booking-modal">
            <button className="modal-close-btn" onClick={() => setBookingSession(null)}>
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
                    <label>Partnerinizin Adı</label>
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
        </div>
      )}

      {/* Inline styles for spinner keyframes */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Floating help circular badge bottom right */}
      <div 
        className="help-circle-badge" 
        title="Canlı Destek / Yardım"
        onClick={() => alert('Canlı destek sistemi şu anda çevrimdışı. Lütfen daha sonra tekrar deneyiniz.')}
      >
        ?
      </div>
    </div>
  );
};
