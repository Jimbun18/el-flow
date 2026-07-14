import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { prdApi } from '../services/api';
import { Plus, Search, FileText, Sparkles, LogOut, Trash2, Clock, ChevronLeft, ChevronRight, Menu, X, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../components/Logo';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [prds, setPrds] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // Sidebar states
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('elflow_dashboard_collapsed') === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  const fetchPrds = async () => {
    try {
      const res = await prdApi.list(search);
      setPrds(res.data.data || []);
    } catch (err) {
      toast.error('Gagal memuat daftar PRD');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrds();
  }, [search]);

  const handleToggleCollapse = () => {
    const nextState = !collapsed;
    setCollapsed(nextState);
    localStorage.setItem('elflow_dashboard_collapsed', String(nextState));
  };

  const handleCreate = async () => {
    setCreating(true);
    try {
      const res = await prdApi.create();
      navigate(`/prd/${res.data.id}`);
    } catch (err) {
      toast.error('Gagal membuat PRD baru');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm('Hapus PRD ini?')) return;
    try {
      await prdApi.delete(id);
      setPrds(prds.filter(p => p.id !== id));
      toast.success('PRD berhasil dihapus');
    } catch (err) {
      toast.error('Gagal menghapus PRD');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const statusLabels = {
    draft: 'Draft',
    input: 'Input Ide',
    clarifying: 'Klarifikasi',
    structuring: 'Struktur',
    documenting: 'Dokumen',
    tasking: 'Task',
    completed: 'Selesai',
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="app-layout" style={{ display: 'flex', minHeight: '100vh', background: '#0a0e1a' }}>
      
      <style>{`
        /* Sidebar layout adjustments */
        .sidebar {
          width: ${collapsed ? '80px' : '260px'};
          background: #111827;
          border-right: 1px solid rgba(255,255,255,0.08);
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          z-index: 50;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .main-content {
          flex: 1;
          margin-left: ${collapsed ? '80px' : '260px'};
          padding: 32px 40px;
          min-height: 100vh;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .sidebar-logo {
          display: flex;
          align-items: center;
          justify-content: ${collapsed ? 'center' : 'space-between'};
          gap: 12px;
          padding: 8px ${collapsed ? '0' : '12px'};
          margin-bottom: 32px;
        }
        .sidebar-link {
          display: flex;
          align-items: center;
          justify-content: ${collapsed ? 'center' : 'flex-start'};
          gap: 12px;
          padding: 10px 12px;
          border-radius: 12px;
          color: #94a3b8;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.2s;
          cursor: pointer;
          border: none;
          background: none;
          width: 100%;
          text-align: left;
        }
        .sidebar-link:hover {
          background: rgba(255,255,255,0.05);
          color: #fff;
        }
        .sidebar-link.active {
          background: rgba(124, 58, 237, 0.1);
          color: #a78bfa;
        }
        .sidebar-text {
          display: ${collapsed ? 'none' : 'inline'};
        }
        .mobile-header {
          display: none;
        }

        /* Responsive styling */
        @media (max-width: 1024px) {
          .sidebar {
            transform: translateX(${mobileOpen ? '0' : '-100%'});
            width: 260px !important; /* Always full width on mobile drawer */
          }
          .main-content {
            margin-left: 0 !important;
            padding: 20px;
            padding-top: 80px;
          }
          .sidebar-text {
            display: inline !important;
          }
          .sidebar-logo {
            justify-content: space-between !important;
            padding: 8px 12px !important;
          }
          .sidebar-link {
            justify-content: flex-start !important;
          }
          .mobile-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            height: 60px;
            background: #111827;
            border-bottom: 1px solid rgba(255,255,255,0.08);
            padding: 0 20px;
            z-index: 40;
          }
          .mobile-menu-btn {
            background: transparent;
            border: none;
            color: white;
            cursor: pointer;
            padding: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
        }
      `}</style>

      {/* Mobile Top Header */}
      <div className="mobile-header">
        <Logo variant="type" size={28} />
        <button className="mobile-menu-btn touch-target" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Logo variant={collapsed ? 'mark' : 'type'} size={32} />
          {!collapsed && (
            <button 
              onClick={handleToggleCollapse}
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
              title="Collapse sidebar"
              className="touch-target hide-tablet"
            >
              <ChevronLeft size={18} />
            </button>
          )}
          {collapsed && (
            <button 
              onClick={handleToggleCollapse}
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px', marginTop: 4 }}
              title="Expand sidebar"
              className="touch-target hide-tablet"
            >
              <ChevronRight size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          <button className="sidebar-link active">
            <FileText size={18} />
            <span className="sidebar-text">PRD Saya</span>
          </button>
          
          <button className="sidebar-link" onClick={() => { setMobileOpen(false); navigate('/subscription'); }}>
            <CreditCard size={18} />
            <span className="sidebar-text">Kelola Langganan</span>
          </button>

          {user?.role === 'superadmin' && (
            <button className="sidebar-link" onClick={() => { setMobileOpen(false); navigate('/admin'); }} style={{ color: 'var(--text-accent)' }}>
              <Sparkles size={18} />
              <span className="sidebar-text">Superadmin Panel</span>
            </button>
          )}
        </nav>

        <div className="sidebar-footer" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px', marginTop: 'auto' }}>
          {!collapsed && (
            <div style={{ padding: '8px 12px', marginBottom: 8 }}>
              <p style={{ fontSize: 14, fontWeight: 500, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</p>
            </div>
          )}
          <button className="sidebar-link" onClick={handleLogout}>
            <LogOut size={18} />
            <span className="sidebar-text">Keluar</span>
          </button>
        </div>
      </aside>

      {/* Backdrop for Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div 
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(2px)',
            zIndex: 45
          }}
        />
      )}

      {/* Main Content */}
      <main className="main-content">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h1 className="page-title" style={{ fontSize: '28px', fontWeight: '800' }}>PRD Saya</h1>
            <p className="page-description" style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>Kelola semua dokumen PRD Anda di sini</p>
          </div>
          <button className="btn btn-primary touch-target" onClick={handleCreate} disabled={creating} style={{ height: '44px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={18} />
            {creating ? 'Membuat...' : 'Buat PRD Baru'}
          </button>
        </div>

        {/* Search */}
        <div className="search-input-wrapper" style={{ marginBottom: 24 }}>
          <Search size={18} />
          <input
            className="search-input"
            type="text"
            placeholder="Cari PRD..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Content */}
        {loading ? (
          <div className="loading-container" style={{ padding: '40px', textAlign: 'center' }}>
            <div className="loading-spinner" />
            <p className="loading-text">Memuat daftar PRD...</p>
          </div>
        ) : prds.length === 0 ? (
          <div className="empty-state fade-slide-in">
            <div className="empty-state-icon">
              <FileText size={36} />
            </div>
            <h3 className="empty-state-title">
              {search ? 'Tidak ada hasil' : 'Belum ada PRD'}
            </h3>
            <p className="empty-state-text">
              {search
                ? 'Coba kata kunci lain'
                : 'Mulai dengan membuat PRD baru dari ide aplikasi Anda'}
            </p>
            {!search && (
              <button className="btn btn-primary btn-lg touch-target" onClick={handleCreate} disabled={creating} style={{ height: '44px' }}>
                <Plus size={18} />
                Buat PRD Baru
              </button>
            )}
          </div>
        ) : (
          <div className="prd-grid fade-in">
            {prds.map((prd) => (
              <div
                key={prd.id}
                className="prd-card"
                onClick={() => navigate(`/prd/${prd.id}`)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <span className={`status-badge ${prd.status}`}>
                    {statusLabels[prd.status] || prd.status}
                  </span>
                  <button
                    className="btn btn-icon btn-ghost touch-target"
                    onClick={(e) => handleDelete(e, prd.id)}
                    title="Hapus PRD"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <h3 className="prd-card-title" style={{ marginTop: 12 }}>
                  {prd.title}
                </h3>
                <div className="prd-card-meta">
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} />
                    {formatDate(prd.updated_at)}
                  </span>
                  {prd.versions_count > 0 && (
                    <span>v{prd.active_version}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
