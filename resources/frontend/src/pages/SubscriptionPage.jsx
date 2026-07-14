import { useEffect, useState } from 'react';
import { billingApi } from '../services/api';
import { Star, Check, Sparkles, AlertCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function SubscriptionPage() {
  const [subscription, setSubscription] = useState(null);
  const [plans, setPlans] = useState([]);
  const [voucherCode, setVoucherCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [submittingVoucher, setSubmittingVoucher] = useState(false);
  const [submittingCheckout, setSubmittingCheckout] = useState(false);

  const loadSubscriptionData = async () => {
    try {
      const [subRes, plansRes] = await Promise.all([
        billingApi.getSubscription(),
        billingApi.getPricing()
      ]);
      setSubscription(subRes.data);
      setPlans(plansRes.data);
    } catch (err) {
      toast.error('Gagal mengambil data langganan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubscriptionData();
  }, []);

  const handleCheckout = async (planId) => {
    setSubmittingCheckout(true);
    try {
      const res = await billingApi.checkout(planId);
      toast.success(res.data.message);
      loadSubscriptionData();
    } catch (err) {
      toast.error('Gagal memproses upgrade langganan');
    } finally {
      setSubmittingCheckout(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Apakah Anda yakin ingin membatalkan langganan Pro Anda?')) return;
    try {
      const res = await billingApi.cancel();
      toast.success(res.data.message);
      loadSubscriptionData();
    } catch (err) {
      toast.error('Gagal membatalkan langganan');
    }
  };

  const handleRedeemVoucher = async (e) => {
    e.preventDefault();
    if (!voucherCode.trim()) return;

    setSubmittingVoucher(true);
    try {
      const res = await billingApi.redeemVoucher(voucherCode);
      toast.success(res.data.message);
      setVoucherCode('');
      loadSubscriptionData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menggunakan voucher');
    } finally {
      setSubmittingVoucher(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', justifyContent: 'center', alignItems: 'center', background: '#0a0e1a', color: 'white' }}>
        <div className="loading-spinner" style={{ marginRight: '12px' }} />
        <div>Memuat status langganan...</div>
      </div>
    );
  }

  const isPro = subscription?.plan?.name === 'Pro';
  const isCanceled = subscription?.status === 'canceled';

  return (
    <div className="sub-page-root" style={{ minHeight: '100vh', background: '#0a0e1a', color: '#f1f5f9', padding: '40px 80px', fontFamily: 'Inter, sans-serif' }}>
      
      <style>{`
        .sub-page-root {
          padding: 40px 80px;
        }
        .sub-header-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
        }
        .sub-grid-layout {
          display: grid;
          grid-template-columns: 1fr 350px;
          gap: 40px;
          align-items: start;
        }
        .plans-list-container {
          display: flex;
          gap: 24px;
        }
        .plans-list-container > div {
          flex: 1;
        }

        @media (max-width: 1024px) {
          .sub-page-root {
            padding: 30px 40px;
          }
          .sub-grid-layout {
            grid-template-columns: 1fr;
            gap: 32px;
          }
        }

        @media (max-width: 640px) {
          .sub-page-root {
            padding: 24px 20px;
          }
          .sub-header-container {
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
            margin-bottom: 24px;
          }
          .sub-header-container a {
            width: 100%;
            text-align: center;
            box-sizing: border-box;
          }
          .plans-list-container {
            flex-direction: column;
            gap: 20px;
          }
          .active-plan-banner {
            flex-direction: column;
            align-items: flex-start;
            gap: 20px;
          }
          .active-plan-banner button {
            width: 100%;
          }
        }
      `}</style>

      {/* Header */}
      <div className="sub-header-container">
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', margin: 0 }}>Kelola Langganan</h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px', margin: '4px 0 0' }}>Kelola paket akun, tagihan bulanan, dan redeem voucher promo</p>
        </div>
        <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: 'rgba(255,255,255,0.05)', color: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: '600', border: '1px solid rgba(255,255,255,0.08)', textDecoration: 'none' }}>
          <ArrowLeft size={16} />
          Kembali ke Dashboard
        </Link>
      </div>

      <div className="sub-grid-layout">
        
        {/* Left Side: Active Plan Info & Upgrades */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Active Subscription Status */}
          <div className="active-plan-banner" style={{
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(124, 58, 237, 0.05) 100%)',
            border: '1px solid rgba(124, 58, 237, 0.2)',
            borderRadius: '16px',
            padding: '32px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <span style={{
                background: isPro ? 'linear-gradient(135deg, #6366f1, #7c3aed)' : 'rgba(255,255,255,0.08)',
                padding: '4px 12px',
                borderRadius: '99px',
                fontSize: '11px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Paket Aktif: {subscription?.plan?.name || 'Free'}
              </span>

              {isPro ? (
                <div style={{ marginTop: '16px' }}>
                  {isCanceled ? (
                    <div style={{ display: 'flex', gap: '8px', color: '#f87171', fontSize: '14px', alignItems: 'center' }}>
                      <AlertCircle size={16} />
                      Langganan dibatalkan. Paket Pro berakhir pada {new Date(subscription.current_period_end).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}.
                    </div>
                  ) : (
                    <div style={{ fontSize: '14px', color: '#cbd5e1' }}>
                      Perpanjangan otomatis berikutnya: <strong>{new Date(subscription.current_period_end).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
                    </div>
                  )}
                </div>
              ) : (
                <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '16px', margin: '16px 0 0' }}>
                  Upgrade ke Pro untuk membuat PRD tanpa batas menggunakan model AI premium.
                </p>
              )}
            </div>

            {isPro && !isCanceled && (
              <button 
                onClick={handleCancel}
                style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  color: '#ef4444',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
              >
                Batalkan Langganan
              </button>
            )}
          </div>

          {/* Pricing Upgrade Options */}
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px', margin: '0 0 20px' }}>Pilih Paket Layanan</h2>
            <div className="plans-list-container">
              {plans.map((p) => {
                const isCurrent = subscription?.plan?.id === p.id;
                const includesList = JSON.parse(p.ai_models_included || '[]');

                return (
                  <div key={p.id} style={{
                    background: '#111827',
                    border: isCurrent ? '1px solid #7c3aed' : '1px solid rgba(255,255,255,0.06)',
                    borderRadius: '16px',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative'
                  }}>
                    {isCurrent && (
                      <span style={{
                        position: 'absolute',
                        top: '12px',
                        right: '16px',
                        fontSize: '11px',
                        background: 'rgba(124, 58, 237, 0.15)',
                        color: '#a78bfa',
                        padding: '2px 8px',
                        borderRadius: '99px',
                        fontWeight: '700'
                      }}>
                        Paket Aktif Anda
                      </span>
                    )}

                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px', marginTop: 0 }}>{p.name}</h3>
                      <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '20px' }}>
                        <span style={{ fontSize: '28px', fontWeight: '800' }}>
                          {p.price_monthly === 0 ? 'Rp 0' : `Rp ${p.price_monthly.toLocaleString('id-ID')}`}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '13px', marginLeft: '4px' }}>/bulan</span>
                      </div>

                      <div style={{ fontSize: '13px', color: '#cbd5e1', marginBottom: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px' }}>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                          <Check size={14} style={{ color: '#22c55e', flexShrink: 0 }} />
                          <span>Limit: {p.prd_limit_per_month === null ? 'PRD Tanpa Batas' : `${p.prd_limit_per_month} PRD / bulan`}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <Check size={14} style={{ color: '#22c55e', flexShrink: 0 }} />
                          <span>AI Models: {includesList.join(', ')}</span>
                        </div>
                      </div>
                    </div>

                    {!isCurrent && p.price_monthly > 0 && (
                      <button 
                        onClick={() => handleCheckout(p.id)}
                        disabled={submittingCheckout}
                        style={{
                          width: '100%',
                          padding: '12px',
                          background: 'linear-gradient(135deg, #6366f1, #7c3aed)',
                          border: 'none',
                          color: 'white',
                          fontWeight: '600',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          marginTop: '20px'
                        }}
                      >
                        {submittingCheckout ? 'Memproses...' : 'Upgrade Sekarang (Simulasi)'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Side: Voucher Redemption */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          <div style={{
            background: '#111827',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '16px',
            padding: '24px'
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px', marginTop: 0 }}>
              <Star size={18} style={{ color: '#a78bfa' }} />
              Gunakan Voucher
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '20px', lineHeight: '1.5' }}>
              Masukkan kode voucher Anda untuk mendapatkan bonus masa aktif Pro atau bonus kredit.
            </p>

            <form onSubmit={handleRedeemVoucher} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input 
                type="text" 
                placeholder="CONTOH: PRO30FREE"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: '#0a0e1a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
              <button 
                type="submit" 
                disabled={submittingVoucher || !voucherCode.trim()}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: 'linear-gradient(135deg, #6366f1, #7c3aed)',
                  border: 'none',
                  color: 'white',
                  fontWeight: '600',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                {submittingVoucher ? 'Memproses...' : 'Redeem Voucher'}
              </button>
            </form>
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.01)',
            border: '1px dashed rgba(255,255,255,0.1)',
            borderRadius: '16px',
            padding: '24px'
          }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '12px', marginTop: 0 }}>Catatan Pembayaran</h3>
            <ul style={{ paddingLeft: '20px', fontSize: '13px', color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: '8px', margin: 0 }}>
              <li>Pembayaran saat ini berjalan secara simulasi sandbox.</li>
              <li>Untuk langganan Pro, tagihan bulanan adalah Rp 150.000.</li>
              <li>Pengguna Free dibatasi 3 pembuatan PRD per bulan.</li>
            </ul>
          </div>

        </div>

      </div>
    </div>
  );
}
