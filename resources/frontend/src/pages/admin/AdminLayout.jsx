import { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ChevronLeft, ChevronRight, Menu, X, LogOut, ArrowLeft } from 'lucide-react';
import Logo from '../../components/Logo';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Sidebar states
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('elflow_admin_collapsed') === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleToggleCollapse = () => {
    const nextState = !collapsed;
    setCollapsed(nextState);
    localStorage.setItem('elflow_admin_collapsed', String(nextState));
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin' },
    { name: 'Users', path: '/admin/users' },
    { name: 'Logs', path: '/admin/logs' },
    { name: 'PRDs', path: '/admin/prds' },
    { name: 'Providers', path: '/admin/providers' },
    { name: 'Credits', path: '/admin/credits' },
    { name: 'Vouchers', path: '/admin/vouchers' },
    { name: 'Settings', path: '/admin/settings' },
  ];

  return (
    <div className="app-layout" style={{ display: 'flex', minHeight: '100vh', background: '#0a0e1a' }}>
      
      <style>{`
        /* Sidebar styling */
        .admin-sidebar {
          width: ${collapsed ? '80px' : '260px'};
          background: #111827;
          border-right: 1px solid rgba(255,255,255,0.08);
          display: flex;
          flex-direction: column;
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          z-index: 50;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .admin-main {
          flex: 1;
          margin-left: ${collapsed ? '80px' : '260px'};
          padding: 30px;
          min-height: 100vh;
          overflow-y: auto;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .sidebar-logo-container {
          padding: 20px;
          display: flex;
          align-items: center;
          justify-content: ${collapsed ? 'center' : 'space-between'};
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .sidebar-nav-link {
          display: block;
          padding: 12px 20px;
          color: #94a3b8;
          text-decoration: none;
          border-left: 3px solid transparent;
          font-size: 14px;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          text-align: ${collapsed ? 'center' : 'left'};
          transition: all 0.2s;
        }
        .sidebar-nav-link:hover {
          color: #fff;
          background: rgba(255,255,255,0.02);
        }
        .sidebar-nav-link.active {
          color: #38bdf8;
          background: rgba(56, 189, 248, 0.1);
          border-left: 3px solid #38bdf8;
        }
        .mobile-admin-header {
          display: none;
        }

        @media (max-width: 1024px) {
          .admin-sidebar {
            transform: translateX(${mobileOpen ? '0' : '-100%'});
            width: 260px !important;
          }
          .admin-main {
            margin-left: 0 !important;
            padding: 20px;
            padding-top: 80px;
          }
          .sidebar-logo-container {
            justify-content: space-between !important;
          }
          .sidebar-nav-link {
            text-align: left !important;
            padding: 12px 20px !important;
          }
          .mobile-admin-header {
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
          .mobile-admin-btn {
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
      <div className="mobile-admin-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Logo variant="type" size={28} />
          <span style={{ fontSize: '10px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '2px 6px', borderRadius: '99px', fontWeight: 'bold' }}>Admin</span>
        </div>
        <button className="mobile-admin-btn touch-target" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="sidebar-logo-container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Logo variant={collapsed ? 'mark' : 'type'} size={28} />
            {!collapsed && (
              <span style={{ fontSize: '10px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '2px 8px', borderRadius: '99px', fontWeight: 'bold' }}>Admin</span>
            )}
          </div>
          {!collapsed && (
            <button 
              onClick={handleToggleCollapse} 
              style={{ background: 'transparent', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 4 }}
              className="touch-target hide-tablet"
            >
              <ChevronLeft size={16} />
            </button>
          )}
          {collapsed && (
            <button 
              onClick={handleToggleCollapse} 
              style={{ background: 'transparent', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 4, marginTop: 4 }}
              className="touch-target hide-tablet"
            >
              <ChevronRight size={16} />
            </button>
          )}
        </div>

        <nav style={{ flex: 1, padding: '10px 0' }}>
          {navItems.map(item => (
            <Link 
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`sidebar-nav-link ${location.pathname === item.path ? 'active' : ''}`}
            >
              {collapsed ? item.name.substring(0, 3) : item.name}
            </Link>
          ))}
        </nav>

        <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          {!collapsed && (
            <div style={{ marginBottom: '12px', fontSize: '13px', color: '#cbd5e1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.email}
            </div>
          )}
          <Link 
            to="/dashboard" 
            style={{ 
              display: 'block', 
              width: '100%', 
              padding: '8px', 
              background: '#38bdf8', 
              color: '#000', 
              fontWeight: 'bold',
              borderRadius: '8px', 
              cursor: 'pointer', 
              textDecoration: 'none', 
              textAlign: 'center', 
              marginBottom: '8px',
              fontSize: '13px'
            }}
          >
            {collapsed ? <ArrowLeft size={16} style={{ margin: '0 auto' }} /> : 'Back to App'}
          </Link>
          <button 
            onClick={handleLogout}
            style={{ 
              width: '100%', 
              padding: '8px', 
              background: 'rgba(239, 68, 68, 0.1)', 
              color: '#ef4444', 
              border: '1px solid rgba(239, 68, 68, 0.2)', 
              borderRadius: '8px', 
              cursor: 'pointer',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {collapsed ? <LogOut size={16} /> : 'Logout'}
          </button>
        </div>
      </div>

      {/* Backdrop for mobile drawer */}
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
      <div className="admin-main">
        <Outlet />
      </div>
    </div>
  );
}
