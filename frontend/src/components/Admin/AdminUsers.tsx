import React, { useState, useEffect } from 'react';
import './Admin.css';
import { API_BASE_URL } from '../../config';

interface User {
  id: number;
  fullname: string;
  email: string;
  role: string;
}

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Oturum anahtarı bulunamadı. Lütfen tekrar giriş yapın.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setUsers(data.users || []);
      } else {
        setError(data.message || 'Kullanıcı listesi alınamadı.');
      }
    } catch (err) {
      console.error('Fetch users error:', err);
      setError('Sunucu bağlantı hatası.');
    } finally {
      setLoading(false);
    }
  };

  // Filter users based on query and role filter
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.fullname.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(u.id).includes(searchQuery);

    const matchesRole = roleFilter === 'all' || u.role === roleFilter;

    return matchesSearch && matchesRole;
  });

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
        Kayıtlı Kullanıcılar
      </div>

      <div className="admin-controls">
        <div className="admin-search-wrapper">
          <input
            type="text"
            placeholder="İsim, e-posta veya ID ile ara..."
            className="admin-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          className="admin-select-filter"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="all">Tüm Roller</option>
          <option value="admin">Yöneticiler (Admin)</option>
          <option value="customer">Müşteriler</option>
        </select>
      </div>

      {loading ? (
        <div className="empty-state" style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>
          Kullanıcı listesi yükleniyor...
        </div>
      ) : error ? (
        <div 
          className="form-alert error" 
          style={{ marginBottom: '20px', textAlign: 'center' }}
        >
          {error}
        </div>
      ) : filteredUsers.length === 0 ? (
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
          Aradığınız kriterlere uygun kayıtlı kullanıcı bulunamadı.
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Kullanıcı Adı</th>
                <th>E-Posta Adresi</th>
                <th>Rol</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td style={{ color: '#fbbf24', fontWeight: 600 }}>#{u.id}</td>
                  <td>{u.fullname}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`role-badge ${u.role}`}>
                      {u.role === 'admin' ? 'Yönetici' : 'Müşteri'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
