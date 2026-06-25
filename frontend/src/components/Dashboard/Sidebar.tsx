import React from 'react';
import type { Category } from './Categories';
import './Dashboard.css';

interface User {
  id: number;
  fullname: string;
  email: string;
  role: string;
}

interface SidebarProps {
  currentView: 'home' | 'appointments' | 'category' | 'profile' | 'admin_users' | 'admin_appointments';
  selectedCategory: Category | null;
  categories: Category[];
  user: User;
  appointmentsCount: number;
  onViewChange: (view: 'home' | 'appointments' | 'category' | 'profile' | 'admin_users' | 'admin_appointments') => void;
  onCategorySelect: (category: Category | null) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  selectedCategory,
  categories,
  user,
  appointmentsCount,
  onViewChange,
  onCategorySelect,
}) => {
  // Get initials for profile avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  // Helper to determine if a category item is active in sidebar
  const isCategoryActive = (catId: number) => {
    return currentView === 'category' && selectedCategory?.id === catId;
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        {/* Header */}
        <div className="sidebar-header">
          <div className="sidebar-subtitle">MİSTİK PORTAL</div>
          <h1 className="sidebar-brand">ApolloTarotti</h1>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-menu">
          {user.role !== 'admin' && (
            <>
              <button
                className={`menu-item ${currentView === 'home' ? 'active' : ''}`}
                onClick={() => onViewChange('home')}
              >
                <span className="menu-item-left">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  Ana Sayfa
                </span>
              </button>

              <button
                className={`menu-item ${currentView === 'appointments' ? 'active' : ''}`}
                onClick={() => onViewChange('appointments')}
              >
                <span className="menu-item-left">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Randevularım
                </span>
                {appointmentsCount > 0 && <span className="badge">{appointmentsCount}</span>}
              </button>
            </>
          )}

          {/* Admin panel controls */}
          {user.role === 'admin' && (
            <>
              <div className="admin-divider"></div>
              <div className="admin-menu-title">Yönetim Paneli</div>
              
              <button
                className={`menu-item ${currentView === 'admin_appointments' ? 'active' : ''}`}
                onClick={() => onViewChange('admin_appointments')}
              >
                <span className="menu-item-left">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                  Bekleyen Fallar
                </span>
              </button>

              <button
                className={`menu-item ${currentView === 'admin_users' ? 'active' : ''}`}
                onClick={() => onViewChange('admin_users')}
              >
                <span className="menu-item-left">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Kayıtlı Kullanıcılar
                </span>
              </button>
            </>
          )}

          {/* Categories Submenu */}
          <div className="menu-title">KATEGORİLER</div>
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
              const isActive = isCategoryActive(cat.id);
              // Render specific icon depending on category name
              const isLove = cat.name.toLowerCase().includes('aşk') || cat.name.toLowerCase().includes('ilişki');
              const isCareer = cat.name.toLowerCase().includes('kariyer') || cat.name.toLowerCase().includes('iş');
              const isEx = cat.name.toLowerCase().includes('ex') || cat.name.toLowerCase().includes('aklımdaki');
              const isUniverse = cat.name.toLowerCase().includes('evren');
              
              return (
                <button
                  key={cat.id}
                  className={`menu-item ${isActive ? 'active' : ''}`}
                  onClick={() => onCategorySelect(cat)}
                >
                  <span className="menu-item-left">
                    {isLove ? (
                      <svg fill="none" stroke="#f43f5e" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    ) : isCareer ? (
                      <svg fill="none" stroke="#3b82f6" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    ) : isEx ? (
                      <svg fill="none" stroke="#a855f7" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                      </svg>
                    ) : isUniverse ? (
                      <svg fill="none" stroke="#eab308" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707.707M12 7a5 5 0 100 10 5 5 0 000-10z" />
                      </svg>
                    ) : (
                      <svg fill="none" stroke="#10b981" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    )}
                    {cat.name}
                  </span>
                </button>
              );
            })}

          {/* Admin Kategori Ekleme Kontrolü (kategorilerin altında) */}
          {user.role === 'admin' && (
            <button
              className={`menu-item ${currentView === 'category' && selectedCategory === null ? 'active' : ''}`}
              onClick={() => {
                onCategorySelect(null);
                onViewChange('category');
              }}
              style={{ color: '#fbbf24', marginTop: '10px' }}
            >
              <span className="menu-item-left">
                <svg fill="none" stroke="#fbbf24" viewBox="0 0 24 24" style={{ width: '18px', height: '18px' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                + Yeni Kategori Ekle
              </span>
            </button>
          )}
        </nav>
      </div>

      {/* Profile and Logout Card */}
      <div 
        className={`sidebar-profile ${currentView === 'profile' ? 'active' : ''}`}
        onClick={() => onViewChange('profile')}
        style={{ cursor: 'pointer' }}
        title="Profili Görüntüle"
      >
        <div className="profile-info">
          <div className="profile-avatar">{getInitials(user.fullname)}</div>
          <div className="profile-meta">
            <span className="profile-name">{user.fullname}</span>
            <span className="profile-email">{user.email}</span>
          </div>
        </div>
        <div className="profile-chevron">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </aside>
  );
};
