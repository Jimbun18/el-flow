import { useEffect, useState } from 'react';
import { adminApi } from '../../services/adminApi';
import { Plus, X, Eye, ToggleLeft, ToggleRight, Gift } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminVouchersPage() {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isRedemptionsModalOpen, setIsRedemptionsModalOpen] = useState(false);
  const [selectedVoucherForRedemptions, setSelectedVoucherForRedemptions] = useState(null);
  const [redemptions, setRedemptions] = useState([]);
  const [loadingRedemptions, setLoadingRedemptions] = useState(false);

  // Form states
  const [code, setCode] = useState('');
  const [type, setType] = useState('free_days'); // free_days, free_plan, credit_bonus
  const [value, setValue] = useState('');
  const [planId, setPlanId] = useState('');
  const [maxRedemptions, setMaxRedemptions] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  const loadVouchers = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getVouchers();
      setVouchers(res.data.data || []);
    } catch (err) {
      toast.error('Gagal memuat kupon voucher');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVouchers();
  }, []);

  const handleOpenCreate = () => {
    setCode('');
    setType('free_days');
    setValue('');
    setPlanId('');
    setMaxRedemptions('');
    setExpiresAt('');
    setIsCreateModalOpen(true);
  };

  const handleCloseCreate = () => {
    setIsCreateModalOpen(false);
  };

  const handleAutoGenerateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let randomCode = 'ELFLOW-';
    for (let i = 0; i < 6; i++) {
      randomCode += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCode(randomCode);
  };

  const handleCreateVoucher = async (e) => {
    e.preventDefault();
    if (!value || value <= 0) {
      toast.error('Nilai voucher tidak valid');
      return;
    }

    const data = {
      code: code ? code.toUpperCase() : null,
      type,
      value: parseInt(value),
      plan_id: (type === 'free_days' || type === 'free_plan') ? parseInt(planId || 2) : null, // Default to Pro (ID 2)
      max_redemptions: maxRedemptions ? parseInt(maxRedemptions) : null,
      expires_at: expiresAt ? expiresAt : null
    };

    try {
      await adminApi.createVoucher(data);
      toast.success('Kupon voucher berhasil dibuat');
      setIsCreateModalOpen(false);
      loadVouchers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal membuat voucher');
    }
  };

  const handleToggleStatus = async (voucher) => {
    const newStatus = voucher.status === 'active' ? 'disabled' : 'active';
    try {
      await adminApi.updateVoucherStatus(voucher.id, newStatus);
      toast.success(`Voucher ${voucher.code} status diubah`);
      loadVouchers();
    } catch (err) {
      toast.error('Gagal memperbarui voucher');
    }
  };

  const handleOpenRedemptions = async (voucher) => {
    setSelectedVoucherForRedemptions(voucher);
    setLoadingRedemptions(true);
    setIsRedemptionsModalOpen(true);
    try {
      const res = await adminApi.getVoucherRedemptions(voucher.id);
      setRedemptions(res.data.data || []);
    } catch (err) {
      toast.error('Gagal mengambil riwayat klaim');
    } finally {
      setLoadingRedemptions(false);
    }
  };

  const handleCloseRedemptions = () => {
    setIsRedemptionsModalOpen(false);
    setSelectedVoucherForRedemptions(null);
  };

  const typeLabels = {
    free_days: 'Hari Gratis',
    free_plan: 'Paket Gratis',
    credit_bonus: 'Bonus Kredit'
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)' }}>Voucher Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Buat dan kelola kode kupon gratis langganan Pro atau bonus kredit bagi user</p>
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
          Buat Voucher Baru
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Memuat vouchers...</div>
      ) : vouchers.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
          Belum ada kode voucher dibuat
        </div>
      ) : (
        <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
         <div className="table-responsive">
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Kode</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Tipe</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Nilai Efek</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Pemakaian</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Expired</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {vouchers.map((v) => (
                <tr key={v.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '16px 20px', fontWeight: '700', color: '#fff', fontFamily: 'monospace', fontSize: '15px' }}>{v.code}</td>
                  <td style={{ padding: '16px 20px' }}>{typeLabels[v.type] || v.type}</td>
                  <td style={{ padding: '16px 20px' }}>
                    {v.type === 'credit_bonus' ? `${v.value} Kredit` : `${v.value} Hari Pro`}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <strong>{v.redeemed_count}</strong> / {v.max_redemptions === null ? '∞' : v.max_redemptions}
                  </td>
                  <td style={{ padding: '16px 20px', fontSize: '13px' }}>
                    {v.expires_at ? new Date(v.expires_at).toLocaleDateString('id-ID') : 'Tidak ada'}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: '600',
                      background: v.status === 'active' ? 'var(--success-bg)' : 'var(--danger-bg)',
                      color: v.status === 'active' ? 'var(--success)' : 'var(--danger)'
                    }}>
                      {v.status.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px', display: 'flex', gap: '12px' }}>
                    <button 
                      onClick={() => handleOpenRedemptions(v)}
                      style={{ background: 'transparent', border: 'none', color: '#38bdf8', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}
                    >
                      <Eye size={14} />
                      Klaim
                      <span style={{ 
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(56, 189, 248, 0.15)',
                        color: '#38bdf8',
                        borderRadius: '10px',
                        padding: '2px 8px',
                        fontSize: '11px',
                        fontWeight: '600',
                      }}>
                        {v.redeemed_count}
                      </span>
                    </button>
                    <button 
                      onClick={() => handleToggleStatus(v)}
                      style={{ background: 'transparent', border: 'none', color: v.status === 'active' ? 'var(--danger)' : 'var(--success)', cursor: 'pointer', fontSize: '13px' }}
                    >
                      {v.status === 'active' ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
         </div>
        </div>
      )}

      {/* Create Voucher Modal */}
      {isCreateModalOpen && (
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
          <form onSubmit={handleCreateVoucher} style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            width: '90%',
            maxWidth: '480px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Buat Voucher Baru</h3>
              <button type="button" onClick={handleCloseCreate} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Tipe Voucher</label>
              <select 
                value={type} 
                onChange={(e) => setType(e.target.value)}
                style={{ padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
              >
                <option value="free_days">Hari Gratis (Paket Pro)</option>
                <option value="free_plan">Upgrade Paket Gratis</option>
                <option value="credit_bonus">Bonus Saldo Kredit</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Kode Voucher</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  value={code} 
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Contoh: LAUNCH2026 (Kosongkan untuk auto)"
                  style={{ flex: 1, padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff', fontFamily: 'monospace' }}
                />
                <button 
                  type="button" 
                  onClick={handleAutoGenerateCode}
                  style={{ padding: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff', cursor: 'pointer', fontSize: '13px' }}
                >
                  Auto
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {type === 'credit_bonus' ? 'Jumlah Kredit' : 'Jumlah Hari'}
                </label>
                <input 
                  type="number" 
                  required
                  min="1"
                  value={value}
                  onChange={e => setValue(e.target.value)}
                  placeholder="Masukkan nilai"
                  style={{ padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Maks Pemakaian (Kuota)</label>
                <input 
                  type="number" 
                  value={maxRedemptions}
                  onChange={e => setMaxRedemptions(e.target.value)}
                  placeholder="Kosongkan untuk unlimited"
                  style={{ padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Tanggal Kedaluwarsa (Expired)</label>
              <input 
                type="date" 
                value={expiresAt}
                onChange={e => setExpiresAt(e.target.value)}
                style={{ padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '16px', justifyContent: 'flex-end' }}>
              <button 
                type="button" 
                onClick={handleCloseCreate}
                style={{ padding: '10px 16px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff', cursor: 'pointer' }}
              >
                Batal
              </button>
              <button 
                type="submit"
                style={{ padding: '10px 16px', background: 'var(--accent-gradient)', border: 'none', borderRadius: 'var(--radius-sm)', color: '#fff', fontWeight: '600', cursor: 'pointer' }}
              >
                Buat Voucher
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Voucher Redemptions Modal */}
      {isRedemptionsModalOpen && selectedVoucherForRedemptions && (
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
          <div style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            width: '90%',
            maxWidth: '550px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            maxHeight: '80vh'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Riwayat Klaim Voucher</h3>
                <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>Kode: {selectedVoucherForRedemptions.code}</span>
              </div>
              <button type="button" onClick={handleCloseRedemptions} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ overflowY: 'auto', flex: 1 }}>
              {loadingRedemptions ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-secondary)' }}>Memuat riwayat klaim...</div>
              ) : redemptions.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Belum ada user yang mengklaim voucher ini.</div>
              ) : (
                <div className="table-responsive">
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      <th style={{ padding: '10px 0', color: 'var(--text-secondary)' }}>User</th>
                      <th style={{ padding: '10px 0', color: 'var(--text-secondary)' }}>Waktu Klaim</th>
                    </tr>
                  </thead>
                  <tbody>
                    {redemptions.map((r) => (
                      <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '12px 0' }}>
                          <div style={{ fontWeight: '600', color: '#fff' }}>{r.user?.name}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{r.user?.email}</div>
                        </td>
                        <td style={{ padding: '12px 0', fontSize: '13px' }}>
                          {new Date(r.redeemed_at).toLocaleString('id-ID')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
