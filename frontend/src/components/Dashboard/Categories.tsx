import React from 'react';

export interface Category {
  id: number;
  name: string;
  base_price: string | number;
  requires_partner_info?: boolean | null;
  extra_question_price?: string | number | null;
  max_extra_questions?: number | null;
  tier_prices?: any;
}

export interface SessionOption {
  name: string;
  price: number;
  description: string;
  duration: string;
  cards: string;
  extraQuestionsCount: number;
  category_id?: number;
}

interface CategoriesProps {
  categories: Category[];
  loadingCategories: boolean;
  view: 'home' | 'category';
  selectedCategory: Category | null;
  onViewChange: (view: 'home' | 'category') => void;
  onCategorySelect: (category: Category | null) => void;
  onOpenBooking: (session: SessionOption) => void;
}

export const getCategoryIcon = (catName: string) => {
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
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2h-4v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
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
  return (
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
};

export const getCategoryClass = (catName: string) => {
  const lower = catName.toLowerCase();
  if (lower.includes('aşk')) return 'love';
  if (lower.includes('ilişki')) return 'relation';
  if (lower.includes('kariyer')) return 'career';
  if (lower.includes('aklımdaki')) return 'ex';
  return '';
};

export const getSessionOptionsForCategory = (category: Category): SessionOption[] => {
  if (category.id === 21 || category.name.toLowerCase().includes('ilişki')) {
    return [
      {
        name: 'İlişki Açılımı (1 Soru)',
        price: 360,
        description: 'Genel analiz and merak ettiğiniz 1 özel sorunun yanıtı.',
        duration: '',
        cards: '',
        extraQuestionsCount: 1,
      },
      {
        name: 'İlişki Açılımı (2 Soru)',
        price: 420,
        description: 'Karşılıklı beklentiler, gizli duygular and merak ettiğiniz 2 detaylı soru.',
        duration: '',
        cards: '',
        extraQuestionsCount: 2,
      },
      {
        name: 'İlişki Açılımı (3 Soru)',
        price: 480,
        description: 'Kapsamlı ilişki uyum haritası and aklınızdaki 3 detaylı soru.',
        duration: '',
        cards: '',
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
        duration: '',
        cards: '',
        extraQuestionsCount: 1,
      },
      {
        name: 'Çift Soru Bakımı',
        price: Number(tierPrices['2'] || 190),
        description: 'İki farklı sorunuz için detaylı and bağlantılı kart analizi.',
        duration: '',
        cards: '',
        extraQuestionsCount: 2,
      },
      {
        name: 'Üç Soru Bakımı',
        price: Number(tierPrices['3'] || 250),
        description: 'Hayatınızın farklı alanlarından merak ettiğiniz 3 soruya rehberlik.',
        duration: '',
        cards: '',
        extraQuestionsCount: 3,
      },
      {
        name: 'Dört Soru Bakımı',
        price: Number(tierPrices['4'] || 310),
        description: 'Kapsamlı soru-cevap seansı ile 4 soruya tarot ışığı.',
        duration: '',
        cards: '',
        extraQuestionsCount: 4,
      },
      {
        name: 'Beş Soru Bakımı',
        price: Number(tierPrices['5'] || 360),
        description: 'Tüm merak ettikleriniz için en derin analizli 5 soru bakımı.',
        duration: '',
        cards: '',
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
        duration: '',
        cards: '',
        extraQuestionsCount: 0,
        category_id: 23,
      },
      {
        name: 'Evrenden Kariyer Mesajı',
        price: 100,
        description: 'İş and finansal yaşamınız için evrensel mesaj and rehberlik.',
        duration: '',
        cards: '',
        extraQuestionsCount: 0,
        category_id: 24,
      },
      {
        name: 'Evrenden Genel Mesaj',
        price: 100,
        description: 'Şu anki genel enerjiniz and yakın gelecek için evrensel rehberlik kartı.',
        duration: '',
        cards: '',
        extraQuestionsCount: 0,
        category_id: 25,
      },
    ];
  }

  return [
    {
      name: category.name,
      price: Number(category.base_price),
      description: `${category.name} alanında ruhsal rehberlik seansı.`,
      duration: '',
      cards: '',
      extraQuestionsCount: 0,
    },
  ];
};

export const Categories: React.FC<CategoriesProps> = ({
  categories,
  loadingCategories,
  view,
  selectedCategory,
  onViewChange,
  onCategorySelect,
  onOpenBooking
}) => {
  return (
    <>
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
                      onClick={() => onCategorySelect(cat)}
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

      {/* CATEGORY OPTIONS PANEL */}
      {view === 'category' && selectedCategory && (
        <>
          <button className="back-link" onClick={() => { onViewChange('home'); onCategorySelect(null); }}>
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

                  <button className="book-btn" onClick={() => onOpenBooking(session)}>
                    Randevu Al
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
};
