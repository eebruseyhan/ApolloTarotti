import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Appointments, BookingModal } from './Appointments';
import { Categories } from './Categories';
import type { Category, SessionOption } from './Categories';
import { Profile } from './Profile';
import { AdminUsers } from '../Admin/AdminUsers';
import { AdminAppointments } from '../Admin/AdminAppointments';
import { AdminCategories } from '../Admin/AdminCategories';
import './Dashboard.css';
import { API_BASE_URL } from '../../config';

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

interface DashboardProps {
  user: User;
  onLogout: () => void;
  initialView?: 'home' | 'appointments' | 'category' | 'profile' | 'admin_users' | 'admin_appointments';
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onLogout, initialView = 'home' }) => {
  const [view, setView] = useState<'home' | 'appointments' | 'category' | 'profile' | 'admin_users' | 'admin_appointments'>(
    initialView === 'home' && user.role === 'admin' ? 'admin_appointments' : initialView
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  // Read appointments tracking state
  const [readAppointments, setReadAppointments] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('read_appointments');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleMarkAsRead = (appointmentId: number) => {
    if (!readAppointments.includes(appointmentId)) {
      const updated = [...readAppointments, appointmentId];
      setReadAppointments(updated);
      localStorage.setItem('read_appointments', JSON.stringify(updated));
    }
  };

  // Booking Form State - only keeps track of open modal session
  const [bookingSession, setBookingSession] = useState<SessionOption | null>(null);

  // Fetch initial data
  useEffect(() => {
    fetchCategories();
    fetchAppointments();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const response = await fetch(`${API_BASE_URL}/api/categories`);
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
      const response = await fetch(`${API_BASE_URL}/api/appointments/my-history`, {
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

  const handleCategorySelect = (category: Category | null) => {
    setSelectedCategory(category);
    if (category) {
      setView('category');
    } else {
      setView('home');
    }
  };

  const handleOpenBookingModal = (session: SessionOption) => {
    setBookingSession(session);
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
        appointmentsCount={
          appointments.filter(app => 
            app.status === 'confirmed' || 
            (app.status === 'completed' && !readAppointments.includes(app.id))
          ).length
        }
        onViewChange={(v) => {
          setView(v);
          setSelectedCategory(null);
        }}
        onCategorySelect={handleCategorySelect}
      />

      <main className="main-content">
        <header className="main-header">
          <h2 className="header-title">
            {view === 'appointments' ? 'Randevularım' : 
             view === 'profile' ? 'Profilim' : 
             view === 'admin_users' ? 'Yönetici: Kullanıcılar' :
             view === 'admin_appointments' ? 'Yönetici: Fal Yorumlama' :
             view === 'category' && user.role === 'admin' ? 
               (selectedCategory ? `Kategori Düzenle: ${selectedCategory.name}` : 'Yeni Kategori Ekle') :
             selectedCategory ? selectedCategory.name : 'Mistik Portal'}
          </h2>
          <div className="header-actions">
            {user.role !== 'admin' && (
              <button className="header-icon-btn" onClick={() => setView('appointments')} title="Randevularım">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {appointments.filter(app => app.status !== 'completed').length > 0 && (
                  <span className="badge">{appointments.filter(app => app.status !== 'completed').length}</span>
                )}
              </button>
            )}
          </div>
        </header>

        <div className="content-area">
          {/* CATEGORIES GRID & DETAIL (CUSTOMERS ONLY) */}
          {user.role !== 'admin' && (view === 'home' || view === 'category') && (
            <Categories
              categories={categories}
              loadingCategories={loadingCategories}
              view={view}
              selectedCategory={selectedCategory}
              onViewChange={(v) => setView(v)}
              onCategorySelect={handleCategorySelect}
              onOpenBooking={handleOpenBookingModal}
            />
          )}

          {/* CATEGORY EDITOR (ADMIN ONLY) */}
          {user.role === 'admin' && view === 'category' && (
            <AdminCategories
              selectedCategory={selectedCategory}
              onRefreshCategories={fetchCategories}
              onCancel={() => setView('admin_appointments')}
            />
          )}

          {/* APPOINTMENTS PANEL */}
          {view === 'appointments' && (
            <Appointments
              appointments={appointments}
              categories={categories}
              loadingAppointments={loadingAppointments}
              readAppointments={readAppointments}
              onMarkAsRead={handleMarkAsRead}
            />
          )}

          {/* PROFILE PANEL */}
          {view === 'profile' && (
            <Profile
              user={user}
              onLogout={onLogout}
            />
          )}

          {/* ADMIN PANELS */}
          {view === 'admin_users' && (
            <AdminUsers />
          )}

          {view === 'admin_appointments' && (
            <AdminAppointments categories={categories} />
          )}
        </div>
      </main>

      {/* GLASSMORPHISM BOOKING MODAL */}
      {bookingSession && selectedCategory && (
        <BookingModal
          bookingSession={bookingSession}
          selectedCategory={selectedCategory}
          onClose={() => setBookingSession(null)}
        />
      )}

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
