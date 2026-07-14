import { useEffect, useState } from 'react';
import { adminApi } from '../../services/adminApi';
import { Search, Eye, Filter, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  
  // Filters
  const [stage, setStage] = useState('');
  const [model, setModel] = useState('');
  const [status, setStatus] = useState('');
  const [userId, setUserId] = useState('');
  
  // Active detail log for modal
  const [selectedLog, setSelectedLog] = useState(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (stage) filters.stage = stage;
      if (model) filters.model = model;
      if (status) filters.status = status;
      if (userId) filters.user_id = userId;

      const res = await adminApi.getLogs(page, filters);
      setLogs(res.data.data || []);
      setLastPage(res.data.last_page || 1);
    } catch (err) {
      toast.error('Gagal mengambil log AI');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, stage, model, status, userId]);

  const handleOpenDetail = (log) => {
    setSelectedLog(log);
  };

  const handleCloseDetail = () => {
    setSelectedLog(null);
  };

  return (
    <div style={{ paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)' }}>AI Generation Logs</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Monitor and debug AI generation inputs, outputs, and token usage</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding: '16px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '150px' }}>
          <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Tahap</label>
          <select 
            value={stage} 
            onChange={(e) => { setStage(e.target.value); setPage(1); }}
            style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
          >
            <option value="">Semua Tahap</option>
            <option value="clarification">Klarifikasi</option>
            <option value="structure">Struktur</option>
            <option value="prd">PRD</option>
            <option value="task">Task</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '150px' }}>
          <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Model</label>
          <select 
            value={model} 
            onChange={(e) => { setModel(e.target.value); setPage(1); }}
            style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
          >
            <option value="">Semua Model</option>
            <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
            <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
            <option value="gpt-4o">GPT-4o</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '150px' }}>
          <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Status</label>
          <select 
            value={status} 
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
          >
            <option value="">Semua Status</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '120px' }}>
          <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>User ID</label>
          <input 
            type="text" 
            placeholder="Cari User ID..." 
            value={userId}
            onChange={(e) => { setUserId(e.target.value); setPage(1); }}
            style={{ padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: '#fff' }}
          />
        </div>
      </div>

      {/* Logs Table */}
      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Memuat log AI...</div>
      ) : logs.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
          Tidak ada log ditemukan
        </div>
      ) : (
        <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
         <div className="table-responsive">
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Waktu</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>User</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Tahap</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Model</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Token In/Out</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontWeight: '600' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} style={{ borderBottom: '1px solid var(--border)' }} className="table-row-hover">
                  <td style={{ padding: '16px 20px' }}>{new Date(log.created_at).toLocaleString('id-ID')}</td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ fontWeight: '500' }}>{log.user?.name || 'Unknown'}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{log.user?.email}</div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      background: 'rgba(255,255,255,0.05)',
                      color: 'var(--text-secondary)'
                    }}>
                      {log.stage}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px', fontFamily: 'monospace', fontSize: '13px' }}>{log.model}</td>
                  <td style={{ padding: '16px 20px' }}>
                    {log.tokens_in} / {log.tokens_out}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 8px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '12px',
                      fontWeight: '500',
                      background: log.status === 'success' ? 'var(--success-bg)' : 'var(--danger-bg)',
                      color: log.status === 'success' ? 'var(--success)' : 'var(--danger)'
                    }}>
                      {log.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <button 
                      onClick={() => handleOpenDetail(log)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-accent)',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Eye size={16} />
                      Detail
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

      {/* Detail Modal */}
      {selectedLog && (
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
            maxWidth: '900px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}>
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '600' }}>AI Log Detail</h3>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>ID: {selectedLog.id} | Stage: {selectedLog.stage}</span>
              </div>
              <button onClick={handleCloseDetail} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                <div style={{ background: 'var(--bg-primary)', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Model</div>
                  <div style={{ fontWeight: '500' }}>{selectedLog.model}</div>
                </div>
                <div style={{ background: 'var(--bg-primary)', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Tokens (In/Out)</div>
                  <div style={{ fontWeight: '500' }}>{selectedLog.tokens_in} / {selectedLog.tokens_out}</div>
                </div>
                <div style={{ background: 'var(--bg-primary)', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Waktu Eksekusi</div>
                  <div style={{ fontWeight: '500' }}>{selectedLog.execution_time ? `${selectedLog.execution_time}s` : 'N/A'}</div>
                </div>
              </div>

              <div>
                <h4 style={{ marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>Prompt / Input</h4>
                <pre style={{
                  background: 'var(--bg-primary)',
                  padding: '16px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  fontFamily: 'monospace',
                  fontSize: '13px',
                  whiteSpace: 'pre-wrap',
                  maxHeight: '200px',
                  overflowY: 'auto'
                }}>{selectedLog.prompt || 'No input prompt captured'}</pre>
              </div>

              <div>
                <h4 style={{ marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>AI Response</h4>
                <pre style={{
                  background: 'var(--bg-primary)',
                  padding: '16px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  fontFamily: 'monospace',
                  fontSize: '13px',
                  whiteSpace: 'pre-wrap',
                  maxHeight: '300px',
                  overflowY: 'auto',
                  color: selectedLog.status === 'failed' ? 'var(--danger)' : '#fff'
                }}>{selectedLog.response || 'No response captured'}</pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
