import { useEffect, useState } from 'react';
import { adminApi } from '../../services/adminApi';
import { Plus, Edit2, Trash2, Key, Star } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminProvidersPage() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState(null);
  
  // Form states
  const [name, setName] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [isDefault, setIsDefault] = useState(false);
  const [rateLimit, setRateLimit] = useState(60);
  const [defaultModel, setDefaultModel] = useState('');

  const loadProviders = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getProviders();
      setProviders(res.data || []);
    } catch (err) {
      toast.error('Gagal memuat provider');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProviders();
  }, []);

  const handleOpenCreate = () => {
    setEditingProvider(null);
    setName('');
    setApiKey('');
    setIsActive(true);
    setIsDefault(false);
    setRateLimit(60);
    setDefaultModel('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProvider(p);
    setName(p.name);
    setApiKey(''); // Do not display existing api key for security
    setIsActive(p.is_active);
    setIsDefault(p.is_default);
    setRateLimit(p.rate_limit || 60);
    setDefaultModel(p.default_model || '');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = {
      name,
      is_active: isActive,
      is_default: isDefault,
      rate_limit: parseInt(rateLimit),
      default_model: defaultModel,
    };
    if (apiKey) {
      data.api_key = apiKey;
    }

    try {
      if (editingProvider) {
        await adminApi.updateProvider(editingProvider.id, data);
        toast.success('Provider berhasil diperbarui');
      } else {
        if (!apiKey) {
          toast.error('API Key wajib diisi untuk provider baru');
          return;
        }
        await adminApi.createProvider(data);
        toast.success('Provider baru berhasil ditambahkan');
      }
      setIsModalOpen(false);
      loadProviders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan provider');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus provider ini?')) return;
    try {
      await adminApi.deleteProvider(id);
      toast.success('Provider dihapus');
      loadProviders();
    } catch (err) {
      toast.error('Gagal menghapus provider');
    }
  };

  const handleToggleActive = async (id) => {
    try {
      await adminApi.toggleProviderActive(id);
      toast.success('Status aktif diubah');
      loadProviders();
    } catch (err) {
      toast.error('Gagal mengubah status');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await adminApi.setProviderDefault(id);
      toast.success('Provider default diatur');
      loadProviders();
    } catch (err) {
      toast.error('Gagal mengatur default provider');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)' }}>AI Providers</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Kelola API Key, rate limit, dan model default untuk masing-masing AI provider</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          style={{
            background: 'var(--accent-gradient)',
            color: 'white',
            border: 'none',
            padding: '10px 16px',
            borderRadius: 'var(--radius-md)',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Plus size={18} />
          Tambah Provider
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Memuat AI providers...</div>
      ) : providers.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
          Belum ada provider yang dikonfigurasi.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {providers.map((p) => (
            <div key={p.id} style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative'
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#fff' }}>{p.name}</h3>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {p.is_default && (
                      <span style={{
                        background: 'rgba(245, 158, 11, 0.1)',
                        color: 'var(--warning)',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: '600',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        <Star size={12} fill="var(--warning)" />
                        Default
                      </span>
                    )}
                    <span style={{
                      background: p.is_active ? 'var(--success-bg)' : 'var(--danger-bg)',
                      color: p.is_active ? 'var(--success)' : 'var(--danger)',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: '600'
                    }}>
                      {p.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Model Default:</span>
                    <span style={{ fontWeight: '600', fontFamily: 'monospace' }}>{p.default_model || 'N/A'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Rate Limit:</span>
                    <span style={{ fontWeight: '600' }}>{p.rate_limit ? `${p.rate_limit} panggilan / menit` : 'No Limit'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>API Key:</span>
                    <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>••••••••••••••••</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                <button 
                  onClick={() => handleOpenEdit(p)}
                  style={{ flex: 1, padding: '8px', background: 'rgba(255,255,255,0.05)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '13px' }}
                >
                  <Edit2 size={14} />
                  Edit
                </button>
                {!p.is_default && (
                  <button 
                    onClick={() => handleSetDefault(p.id)}
                    style={{ flex: 1, padding: '8px', background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '13px' }}
                  >
                    Set Default
                  </button>
                )}
                <button 
                  onClick={() => handleToggleActive(p.id)}
                  style={{ flex: 1, padding: '8px', background: p.is_active ? 'var(--danger-bg)' : 'var(--success-bg)', color: p.is_active ? 'var(--danger)' : 'var(--success)', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '13px' }}
                >
                  {p.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
                <button 
                  onClick={() => handleDelete(p.id)}
                  style={{ padding: '8px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <form onSubmit={handleSubmit} style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            width: '90%',
            maxWidth: '500px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
              {editingProvider ? 'Edit Provider' : 'Tambah Provider Baru'}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Nama Provider</label>
              <input 
                type="text" 
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Contoh: Gemini, OpenAI"
                style={{ padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>API Key</label>
              <input 
                type="password" 
                placeholder={editingProvider ? 'Kosongkan jika tidak ingin mengubah API Key' : 'Masukkan API Key provider'}
                required={!editingProvider}
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                style={{ padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Model Default</label>
                <input 
                  type="text" 
                  value={defaultModel}
                  onChange={e => setDefaultModel(e.target.value)}
                  placeholder="Contoh: gemini-1.5-flash"
                  style={{ padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Rate Limit (Panggilan/menit)</label>
                <input 
                  type="number" 
                  value={rateLimit}
                  onChange={e => setRateLimit(e.target.value)}
                  placeholder="Contoh: 60"
                  style={{ padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '20px', marginTop: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                <input type="checkbox" checked={isActive} onChange={e => setIsActive(e.target.checked)} />
                Provider Aktif
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                <input type="checkbox" checked={isDefault} onChange={e => setIsDefault(e.target.checked)} />
                Set default provider
              </label>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '16px', justifyContent: 'flex-end' }}>
              <button 
                type="button" 
                onClick={handleCloseModal}
                style={{ padding: '10px 16px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff', cursor: 'pointer' }}
              >
                Batal
              </button>
              <button 
                type="submit"
                style={{ padding: '10px 16px', background: 'var(--accent-gradient)', border: 'none', borderRadius: 'var(--radius-sm)', color: '#fff', fontWeight: '600', cursor: 'pointer' }}
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
