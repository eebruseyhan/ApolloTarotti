import React, { useState, useEffect } from 'react';
import type { Category } from '../Dashboard/Categories';
import './Admin.css';
import { API_BASE_URL } from '../../config';

interface AdminCategoriesProps {
  selectedCategory: Category | null;
  onRefreshCategories: () => void;
  onCancel: () => void;
}

export const AdminCategories: React.FC<AdminCategoriesProps> = ({
  selectedCategory,
  onRefreshCategories,
  onCancel
}) => {
  const isEditMode = !!selectedCategory;
  const [name, setName] = useState('');
  const [basePrice, setBasePrice] = useState(0);
  const [extraQuestionPrice, setExtraQuestionPrice] = useState(0);
  const [maxExtraQuestions, setMaxExtraQuestions] = useState(0);
  const [requiresPartnerInfo, setRequiresPartnerInfo] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');

  useEffect(() => {
    if (selectedCategory) {
      setName(selectedCategory.name);
      setBasePrice(Number(selectedCategory.base_price) || 0);
      setExtraQuestionPrice(Number(selectedCategory.extra_question_price) || 0);
      setMaxExtraQuestions(selectedCategory.max_extra_questions || 0);
      setRequiresPartnerInfo(!!selectedCategory.requires_partner_info);
    } else {
      // Clear form for create mode
      setName('');
      setBasePrice(0);
      setExtraQuestionPrice(0);
      setMaxExtraQuestions(0);
      setRequiresPartnerInfo(false);
    }
    setError('');
    setSuccess('');
    setShowConfirmModal(false);
    setConfirmInput('');
  }, [selectedCategory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Kategori adı zorunludur.');
      return;
    }
    if (basePrice <= 0) {
      setError('Temel fiyat sıfırdan büyük olmalıdır.');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const url = isEditMode
        ? `${API_BASE_URL}/api/admin/categories/${selectedCategory.id}`
        : `${API_BASE_URL}/api/admin/categories`;


      const method = isEditMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: name.trim(),
          base_price: basePrice,
          extra_question_price: extraQuestionPrice,
          max_extra_questions: maxExtraQuestions,
          requires_partner_info: requiresPartnerInfo
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(isEditMode ? 'Kategori başarıyla güncellendi!' : 'Kategori başarıyla oluşturuldu!');
        onRefreshCategories();
        if (!isEditMode) {
          // Clear inputs on success create
          setName('');
          setBasePrice(0);
          setExtraQuestionPrice(0);
          setMaxExtraQuestions(0);
          setRequiresPartnerInfo(false);
        }
      } else {
        setError(data.message || 'İşlem gerçekleştirilirken bir hata oluştu.');
      }
    } catch (err) {
      console.error('Category operation error:', err);
      setError('Sunucu bağlantı hatası.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategoryConfirm = async () => {
    if (!selectedCategory || confirmInput.toLowerCase() !== 'sil') return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      setLoading(true);
      setError('');
      setSuccess('');
      setShowConfirmModal(false);

      const response = await fetch(`${API_BASE_URL}/api/admin/categories/${selectedCategory.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess('Kategori başarıyla silindi!');
        onRefreshCategories();
        setTimeout(() => {
          onCancel();
        }, 1000);
      } else {
        setError(data.message || 'Kategori silinirken bir hata oluştu.');
      }
    } catch (err) {
      console.error('Delete category error:', err);
      setError('Sunucu bağlantı hatası.');
    } finally {
      setLoading(false);
      setConfirmInput('');
    }
  };

  return (
    <div className="admin-panel-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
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
        {isEditMode ? 'Kategoriyi Düzenle' : 'Yeni Kategori Ekle'}
      </div>

      <div 
        className="booking-modal" 
        style={{ 
          position: 'relative', 
          width: '100%', 
          animation: 'none', 
          maxHeight: 'none', 
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
          padding: '30px',
          margin: '0 auto'
        }}
      >
        <h3 
          style={{ 
            fontFamily: "'Cinzel', serif", 
            color: '#fbbf24', 
            fontSize: '18px', 
            marginBottom: '20px',
            marginTop: 0
          }}
        >
          {isEditMode ? `Mevcut Kategori: ${selectedCategory.name}` : 'Mistik Yeni Kategori Bilgileri'}
        </h3>

        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-group">
            <label>Kategori Adı</label>
            <input
              type="text"
              className="form-input"
              placeholder="Örn: İlişki Uyum Açılımı"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Temel Ücret (₺)</label>
              <input
                type="number"
                className="form-input"
                placeholder="0.00"
                min="0"
                step="0.01"
                value={basePrice || ''}
                onChange={(e) => setBasePrice(parseFloat(e.target.value) || 0)}
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label>Ekstra Soru Ücreti (₺)</label>
              <input
                type="number"
                className="form-input"
                placeholder="0.00"
                min="0"
                step="0.01"
                value={extraQuestionPrice || ''}
                onChange={(e) => setExtraQuestionPrice(parseFloat(e.target.value) || 0)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-row" style={{ alignItems: 'center' }}>
            <div className="form-group">
              <label>Maksimum Ekstra Soru Sayısı</label>
              <input
                type="number"
                className="form-input"
                placeholder="0"
                min="0"
                step="1"
                value={maxExtraQuestions || ''}
                onChange={(e) => setMaxExtraQuestions(parseInt(e.target.value, 10) || 0)}
                disabled={loading}
              />
            </div>

            <div className="form-group" style={{ flexDirection: 'row', gap: '10px', marginTop: '22px' }}>
              <input
                type="checkbox"
                id="partnerInfoCheckbox"
                style={{ 
                  width: '18px', 
                  height: '18px', 
                  accentColor: '#fbbf24',
                  cursor: 'pointer' 
                }}
                checked={requiresPartnerInfo}
                onChange={(e) => setRequiresPartnerInfo(e.target.checked)}
                disabled={loading}
              />
              <label htmlFor="partnerInfoCheckbox" style={{ cursor: 'pointer', userSelect: 'none' }}>
                Partner Bilgisi İstensin
              </label>
            </div>
          </div>

          {error && (
            <div className="form-alert error">
              {error}
            </div>
          )}

          {success && (
            <div className="form-alert info" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.25)', color: '#34d399' }}>
              {success}
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', marginTop: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="submit-btn"
              onClick={onCancel}
              disabled={loading}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: 'none',
                flex: '1 1 100px'
              }}
            >
              Geri Dön
            </button>

            {isEditMode && (
              <button
                type="button"
                className="submit-btn"
                onClick={() => setShowConfirmModal(true)}
                disabled={loading}
                style={{
                  background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
                  color: '#fff',
                  border: 'none',
                  boxShadow: '0 4px 15px rgba(239, 68, 68, 0.25)',
                  flex: '1 1 120px'
                }}
              >
                Kategoriyi Sil
              </button>
            )}

            <button
              type="submit"
              className="submit-btn"
              disabled={loading}
              style={{
                background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
                color: '#0d0614',
                fontWeight: 700,
                boxShadow: '0 4px 15px rgba(251, 191, 36, 0.3)',
                flex: '2 1 180px'
              }}
            >
              {loading ? 'Kaydediliyor...' : isEditMode ? 'Kategoriyi Güncelle' : 'Kategori Oluştur'}
            </button>
          </div>
        </form>
      </div>

      {/* Deletion confirmation modal matching Profile delete modal styling */}
      {showConfirmModal && (
        <div className="booking-modal-overlay">
          <div 
            className="booking-modal" 
            style={{ 
              maxWidth: '500px', 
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
              Kategoriyi Silmek İstediğinizden Emin Misiniz?
            </h3>

            <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
              <strong>"{name}"</strong> kategorisini silmek geri döndürülemez bir işlemdir. Bu kategoriye ait randevular silinmeyecek fakat kategorisiz kalacaktır.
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
                disabled={loading}
                onClick={() => {
                  setShowConfirmModal(false);
                  setConfirmInput('');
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
                disabled={loading || confirmInput.toLowerCase() !== 'sil'}
                onClick={handleDeleteCategoryConfirm}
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
                {loading ? 'Siliniyor...' : 'Evet, Sil'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
