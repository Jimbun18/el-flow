import { useEffect, useState } from 'react';
import { adminApi } from '../../services/adminApi';
import { DollarSign, ArrowUpRight, ArrowDownLeft, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminCreditsPage() {
  const [activeTab, setActiveTab] = useState('balances'); // balances, transactions
  const [balances, setBalances] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  // Adjustment modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('add'); // add, deduct
  const [description, setDescription] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'balances') {
        const res = await adminApi.getCredits(page);
        setBalances(res.data.data || []);
        setLastPage(res.data.last_page || 1);
      } else {
        const res = await adminApi.getCreditTransactions(page);
        setTransactions(res.data.data || []);
        setLastPage(res.data.last_page || 1);
      }
    } catch (err) {
      toast.error('Gagal memuat data kredit');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab, page]);

  const handleOpenAdjust = (credit) => {
    setSelectedUser(credit.user);
    setAmount('');
    setType('add');
    setDescription('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
  };

  const handleSubmitAdjustment = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount) || amount <= 0) {
      toast.error('Jumlah kredit tidak valid');
      return;
    }

    try {
      await adminApi.adjustCredits({
        user_id: selectedUser.id,
        amount: parseInt(amount),
        type,
        description
      });
      toast.success('Kredit berhasil disesuaikan');
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyesuaikan kredit');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)' }}>Credits & Billing</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Kelola kuota kredit AI user dan monitor riwayat transaksi penggunaan kredit</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border)', marginBottom: '24px', paddingBottom: '1px' }}>
        <button 
          onClick={() => { setActiveTab('balances'); setPage(1); }}
          style={{
            padding: '12px 20px',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'balances' ? '2px solid #38bdf8' : '2px solid transparent',
            color: activeTab === 'balances' ? '#38bdf8' : 'var(--text-secondary)',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Daftar Kredit User
        </button>
        <button 
          onClick={() => { setActiveTab('transactions'); setPage(1); }}
          style={{
            padding: '12px 20px',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'transactions' ? '2px solid #38bdf8' : '2px solid transparent',
            color: activeTab === 'transactions' ? '#38bdf8' : 'var(--text-secondary)',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Riwayat Transaksi
        </button>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Memuat data...</div>
      ) : activeTab === 'balances' ? (
        /* BALANCES TAB */
        balances.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            Tidak ada data kredit user ditemukan
          </div>
        ) : (
          <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
           <div className="table-responsive">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>User</th>
                  <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Saldo Kredit</th>
                  <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Terakhir Diperbarui</th>
                  <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {balances.map((b) => (
                  <tr key={b.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ fontWeight: '500' }}>{b.user?.name || 'Unknown'}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{b.user?.email}</div>
                    </td>
                    <td style={{ padding: '16px 20px', fontWeight: '700', fontSize: '16px', color: '#fff' }}>
                      {b.balance} Credits
                    </td>
                    <td style={{ padding: '16px 20px' }}>{new Date(b.updated_at).toLocaleString('id-ID')}</td>
                    <td style={{ padding: '16px 20px' }}>
                      <button 
                        onClick={() => handleOpenAdjust(b)}
                        style={{
                          background: 'rgba(56, 189, 248, 0.1)',
                          border: 'none',
                          color: '#38bdf8',
                          padding: '6px 12px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '13px'
                        }}
                      >
                        Sesuaikan Kredit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
           </div>
          </div>
        )
      ) : (
        /* TRANSACTIONS TAB */
        transactions.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            Belum ada riwayat transaksi kredit
          </div>
        ) : (
          <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
           <div className="table-responsive">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Waktu</th>
                  <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>User</th>
                  <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Jumlah</th>
                  <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Tipe</th>
                  <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '16px 20px' }}>{new Date(t.created_at).toLocaleString('id-ID')}</td>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ fontWeight: '500' }}>{t.user?.name || 'Unknown'}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{t.user?.email}</div>
                    </td>
                    <td style={{ padding: '16px 20px', fontWeight: '700', color: t.type === 'add' ? 'var(--success)' : 'var(--danger)' }}>
                      {t.type === 'add' ? '+' : ''}{t.amount} Credits
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: '600',
                        background: t.type === 'add' ? 'var(--success-bg)' : 'var(--danger-bg)',
                        color: t.type === 'add' ? 'var(--success)' : 'var(--danger)'
                      }}>
                        {t.type === 'add' ? <ArrowUpRight size={12} /> : <ArrowDownLeft size={12} />}
                        {t.type.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontSize: '13px' }}>{t.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
           </div>
          </div>
        )
      )}

      {/* Pagination */}
      {!loading && lastPage > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '20px', gap: '10px' }}>
          <button 
            onClick={() => setPage(p => Math.max(p - 1, 1))} 
            disabled={page === 1}
            style={{ padding: '6px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '4px', color: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer' }}
          >
            Previous
          </button>
          <span style={{ alignSelf: 'center', color: 'var(--text-secondary)' }}>Page {page} of {lastPage}</span>
          <button 
            onClick={() => setPage(p => Math.min(p + 1, lastPage))} 
            disabled={page === lastPage}
            style={{ padding: '6px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '4px', color: '#fff', cursor: page === lastPage ? 'not-allowed' : 'pointer' }}
          >
            Next
          </button>
        </div>
      )}

      {/* Adjustment Modal */}
      {isModalOpen && selectedUser && (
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
          <form onSubmit={handleSubmitAdjustment} style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            width: '90%',
            maxWidth: '450px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Sesuaikan Kredit</h3>
              <button type="button" onClick={handleCloseModal} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ background: 'var(--bg-primary)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>User Target:</div>
              <div style={{ fontWeight: '600' }}>{selectedUser.name}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{selectedUser.email}</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Tindakan</label>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  type="button" 
                  onClick={() => setType('add')}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    border: type === 'add' ? '1px solid var(--success)' : '1px solid var(--border)',
                    background: type === 'add' ? 'var(--success-bg)' : 'transparent',
                    color: type === 'add' ? 'var(--success)' : 'var(--text-secondary)',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Tambah Kredit
                </button>
                <button 
                  type="button" 
                  onClick={() => setType('deduct')}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    border: type === 'deduct' ? '1px solid var(--danger)' : '1px solid var(--border)',
                    background: type === 'deduct' ? 'var(--danger-bg)' : 'transparent',
                    color: type === 'deduct' ? 'var(--danger)' : 'var(--text-secondary)',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Kurangi Kredit
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Jumlah Kredit</label>
              <input 
                type="number" 
                required
                min="1"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="Masukkan jumlah kredit"
                style={{ padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Keterangan / Alasan</label>
              <textarea 
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Contoh: Bonus daftar pertama, Refund error, Penyesuaian manual"
                rows="3"
                style={{ padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff', resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px', justifyContent: 'flex-end' }}>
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
                Terapkan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
