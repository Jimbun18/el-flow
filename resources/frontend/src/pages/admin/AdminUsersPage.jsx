import { useEffect, useState } from 'react';
import { adminApi } from '../../services/adminApi';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);

  const loadUsers = () => {
    adminApi.getUsers().then(res => setUsers(res.data.data)).catch(console.error);
  };

  useEffect(() => { loadUsers(); }, []);

  const toggleStatus = async (user) => {
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    await adminApi.updateUserStatus(user.id, newStatus);
    loadUsers();
  };

  const resetPassword = async (id) => {
    if(confirm("Are you sure?")) {
      try {
        const res = await adminApi.resetUserPassword(id);
        alert("New Password: " + res.data.new_password);
      } catch (err) {
        alert("Failed to reset password");
      }
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '20px' }}>User Management</h1>
      <div className="table-responsive">
      <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #334155' }}>
            <th style={{ padding: '10px' }}>ID</th>
            <th style={{ padding: '10px' }}>Name</th>
            <th style={{ padding: '10px' }}>Email</th>
            <th style={{ padding: '10px' }}>Role</th>
            <th style={{ padding: '10px' }}>Status</th>
            <th style={{ padding: '10px' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id} style={{ borderBottom: '1px solid #1e293b' }}>
              <td style={{ padding: '10px' }}>{u.id}</td>
              <td style={{ padding: '10px' }}>{u.name}</td>
              <td style={{ padding: '10px' }}>{u.email}</td>
              <td style={{ padding: '10px' }}>{u.role}</td>
              <td style={{ padding: '10px' }}>
                <span style={{ color: u.status === 'active' ? '#4ade80' : '#f87171' }}>{u.status}</span>
              </td>
              <td style={{ padding: '10px' }}>
                <button onClick={() => toggleStatus(u)} style={{ marginRight: '10px', padding: '4px 8px', borderRadius: '4px', border: '1px solid #475569', background: '#334155', color: 'white', cursor: 'pointer' }}>Toggle Status</button>
                <button onClick={() => resetPassword(u.id)} style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #475569', background: '#334155', color: 'white', cursor: 'pointer' }}>Reset Pwd</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
