import { useEffect, useState } from 'react';
import { adminApi } from '../../services/adminApi';
import { ToggleLeft, ToggleRight, Settings, Info } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminSettingsPage() {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFeatures = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getFeatures();
      setFeatures(res.data || []);
    } catch (err) {
      toast.error('Gagal memuat feature flags');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeatures();
  }, []);

  const handleToggle = async (f) => {
    try {
      await adminApi.toggleFeature(f.id);
      toast.success(`Feature '${f.name}' diubah`);
      loadFeatures();
    } catch (err) {
      toast.error('Gagal mengubah feature flag');
    }
  };

  const flagDescriptions = {
    registration_enabled: 'Mengaktifkan/menonaktifkan form pendaftaran user baru pada aplikasi.',
    credit_system: 'Mengaktifkan sistem kuota kredit. Jika aktif, setiap pemanggilan AI akan memotong kredit user.',
    maintenance_mode: 'Mengaktifkan mode pemeliharaan. Jika aktif, user non-admin tidak dapat mengakses aplikasi.',
  };

  const flagTitles = {
    registration_enabled: 'Pendaftaran User Baru',
    credit_system: 'Sistem Kredit AI',
    maintenance_mode: 'Mode Pemeliharaan (Maintenance)',
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)' }}>System Settings</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Kelola konfigurasi sistem global, aktifkan/matikan fitur (feature flags) tanpa deploy ulang</p>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Memuat pengaturan...</div>
      ) : features.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
          Tidak ada feature flag yang dikonfigurasi di database.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '800px' }}>
          
          <div style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '24px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#fff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={18} />
              Feature Flags
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {features.map((f) => (
                <div key={f.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  transition: 'border-color var(--transition-fast)'
                }}>
                  <div style={{ paddingRight: '20px' }}>
                    <h4 style={{ fontWeight: '600', color: '#fff', marginBottom: '4px' }}>
                      {flagTitles[f.name] || f.name}
                    </h4>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {flagDescriptions[f.name] || 'Tidak ada deskripsi untuk feature flag ini.'}
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => handleToggle(f)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: f.is_enabled ? 'var(--success)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    {f.is_enabled ? (
                      <ToggleRight size={44} style={{ color: 'var(--success)' }} />
                    ) : (
                      <ToggleLeft size={44} style={{ color: 'var(--text-muted)' }} />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div style={{
            background: 'rgba(99, 102, 241, 0.05)',
            border: '1px dashed rgba(99, 102, 241, 0.3)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px',
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-start'
          }}>
            <Info size={20} style={{ color: 'var(--accent-secondary)', flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h5 style={{ fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px' }}>Informasi Tambahan</h5>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Feature flag disimpan di database. Perubahan flag langsung berdampak pada jalannya sistem tanpa membutuhkan waktu tunggu cache atau siklus deploy. Pastikan Anda berhati-hati sebelum menonaktifkan fitur utama.
              </p>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
