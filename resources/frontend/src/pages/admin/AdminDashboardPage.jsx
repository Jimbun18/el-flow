import { useEffect, useState } from 'react';
import { adminApi } from '../../services/adminApi';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminApi.getDashboard().then(res => setData(res.data)).catch(console.error);
  }, []);

  if (!data) return <div>Loading...</div>;

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '20px' }}>Dashboard Overview</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px' }}>
          <h3>Total Users</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{data.total_users}</p>
        </div>
        <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px' }}>
          <h3>Total PRDs</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{data.total_prds}</p>
        </div>
        <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px' }}>
          <h3>Generations (Today)</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{data.total_generations_today}</p>
        </div>
        <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px' }}>
          <h3>Generations (Week)</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{data.total_generations_week}</p>
        </div>
      </div>
    </div>
  );
}
