import { useEffect, useState } from 'react';
import { adminApi } from '../../services/adminApi';
import { Search, Eye, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function AdminPrdsPage() {
  const [prds, setPrds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const navigate = useNavigate();

  const loadPrds = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getPrds(page);
      setPrds(res.data.data || []);
      setLastPage(res.data.last_page || 1);
    } catch (err) {
      toast.error('Gagal memuat semua PRD');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrds();
  }, [page]);

  const statusLabels = {
    draft: 'Draft',
    input: 'Input Ide',
    clarifying: 'Klarifikasi',
    structuring: 'Struktur',
    documenting: 'Dokumen',
    tasking: 'Task',
    completed: 'Selesai',
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)' }}>PRD Moderation</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Daftar seluruh dokumen PRD yang dibuat oleh user untuk keperluan debugging & support</p>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Memuat daftar PRD...</div>
      ) : prds.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
          Belum ada PRD yang dibuat di dalam sistem
        </div>
      ) : (
        <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
         <div className="table-responsive">
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>ID</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Judul PRD</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>User</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Terakhir Diperbarui</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {prds.map((prd) => (
                <tr key={prd.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '16px 20px' }}>{prd.id}</td>
                  <td style={{ padding: '16px 20px', fontWeight: '500', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {prd.title || 'Untitled'}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ fontWeight: '500' }}>{prd.user?.name || 'Unknown'}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{prd.user?.email}</div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span className={`status-badge ${prd.status}`} style={{ display: 'inline-block' }}>
                      {statusLabels[prd.status] || prd.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>{new Date(prd.updated_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td style={{ padding: '16px 20px' }}>
                    <button 
                      onClick={() => navigate(`/prd/${prd.id}`)}
                      style={{
                        background: 'var(--accent-gradient)',
                        border: 'none',
                        color: 'white',
                        padding: '6px 12px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px'
                      }}
                    >
                      <ExternalLink size={14} />
                      Buka PRD Flow
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
         </div>

          {/* Pagination */}
          {lastPage > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '20px', gap: '10px', borderTop: '1px solid var(--border)' }}>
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
        </div>
      )}
    </div>
  );
}
