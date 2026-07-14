import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Check, HelpCircle, Code, Menu, X } from 'lucide-react';
import Logo from '../components/Logo';

export default function LandingPage() {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pricing = {
    free: {
      name: 'Free',
      price: 0,
      features: [
        '3 PRD per bulan',
        'Model AI standard (Gemini 1.5 Flash)',
        'Ekspor teks markdown',
        'Penyimpanan cloud standard'
      ]
    },
    pro: {
      name: 'Pro',
      price: 150000,
      features: [
        'PRD tanpa batas',
        'Model AI premium (Gemini 1.5 Pro & GPT-4o)',
        'Klarifikasi interaktif AI tanpa batas',
        'Task Breakdown detail & integrasi coding agent',
        'Dukungan prioritas & respon cepat'
      ]
    }
  };

  const steps = [
    { number: '01', title: 'Tulis Ide Kasar', desc: 'Tuang ide aplikasi Anda secara santai, pilih preferensi teknologi jika ada.' },
    { number: '02', title: 'Klarifikasi AI', desc: 'AI akan menanyakan beberapa pertanyaan relevan untuk melengkapi detail fitur.' },
    { number: '03', title: 'Strukturkan Fitur', desc: 'AI merancang peta fitur terstruktur yang bisa Anda edit langsung.' },
    { number: '04', title: 'Ekspor PRD & Task', desc: 'PRD premium dan breakdown task siap pakai langsung ditempel ke cursor/windsurf.' }
  ];

  const faqs = [
    { q: 'Apakah El Flow bisa digunakan secara gratis?', a: 'Ya, paket Free memberikan akses untuk membuat hingga 3 PRD per bulan dengan model standard kami.' },
    { q: 'Apakah saya bisa membatalkan langganan kapan saja?', a: 'Ya, Anda bisa membatalkan langganan Pro kapan saja di panel pengaturan. Akun Anda akan tetap Pro hingga masa aktif bulan tersebut berakhir.' },
    { q: 'Bagaimana cara menggunakan voucher gratis?', a: 'Jika Anda memiliki kode voucher, Anda bisa memasukkannya di halaman Kelola Langganan setelah masuk ke dashboard.' },
    { q: 'Bagaimana format ekspor task breakdown?', a: 'Task breakdown diekspor dalam format markdown terstruktur dengan checkbox, siap ditempel ke AI Coding Agent Anda.' }
  ];

  return (
    <div className="landing-root" style={{ background: '#0a0e1a', color: '#f1f5f9', minHeight: '100vh', fontFamily: 'Inter, sans-serif', overflowX: 'hidden' }}>
      
      <style>{`
        .landing-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 80px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          position: sticky;
          top: 0;
          background: rgba(10, 14, 26, 0.85);
          backdrop-filter: blur(12px);
          z-index: 100;
          height: 72px;
          transition: all 0.3s ease;
        }
        .landing-nav {
          display: flex;
          gap: 32px;
          font-size: 14px;
        }
        .landing-nav a {
          color: #94a3b8;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
        }
        .landing-nav a:hover {
          color: #fff;
        }
        .landing-hero {
          padding: 120px 20px 80px;
          text-align: center;
          background: radial-gradient(circle at top, rgba(99, 102, 241, 0.15) 0%, transparent 60%);
        }
        .landing-hero-title {
          font-size: 64px;
          font-weight: 900;
          line-height: 1.1;
          margin-bottom: 24px;
          background: linear-gradient(180deg, #ffffff 0%, #cbd5e1 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: -1.5px;
        }
        .landing-hero-subtitle {
          font-size: 20px;
          color: #94a3b8;
          max-width: 600px;
          margin: 0 auto 40px;
          line-height: 1.6;
        }
        .landing-section {
          padding: 80px 80px;
          border-top: 1px solid rgba(255,255,255,0.04);
        }
        .landing-section-title {
          font-size: 36px;
          font-weight: 800;
          text-align: center;
          margin-bottom: 56px;
          letter-spacing: -0.5px;
        }
        .landing-grid-4 {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 32px;
        }
        .landing-grid-3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        .pricing-container {
          display: flex;
          justify-content: center;
          gap: 32px;
          max-width: 900px;
          margin: 0 auto;
        }
        .pricing-card {
          flex: 1;
          min-width: 280px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.05);
          borderRadius: 24px;
          padding: 40px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .pricing-card.pro {
          background: rgba(99, 102, 241, 0.03);
          border: 1px solid rgba(99, 102, 241, 0.3);
          box-shadow: 0 10px 40px rgba(99, 102, 241, 0.08);
          position: relative;
        }
        .faq-container {
          max-width: 800px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .hamburger-btn {
          display: none;
        }
        .mobile-menu {
          display: none;
        }
        .touch-target {
          min-height: 44px;
          min-width: 44px;
        }

        /* Responsive Breakpoints */
        @media (max-width: 1024px) {
          .landing-header {
            padding: 16px 40px;
          }
          .landing-section {
            padding: 60px 40px;
          }
          .landing-grid-4 {
            grid-template-columns: repeat(2, 1fr);
          }
          .landing-grid-3 {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 640px) {
          .landing-header {
            padding: 12px 20px;
            height: 56px;
          }
          .landing-nav {
            display: none;
          }
          .landing-header-actions {
            display: none;
          }
          .hamburger-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            background: transparent;
            border: none;
            color: #fff;
            cursor: pointer;
            padding: 4px;
          }
          .landing-hero {
            padding: 80px 20px 60px;
          }
          .landing-hero-title {
            font-size: 32px;
            letter-spacing: -0.8px;
            line-height: 1.2;
          }
          .landing-hero-subtitle {
            font-size: 16px;
            margin-bottom: 32px;
          }
          .landing-section {
            padding: 48px 20px;
          }
          .landing-section-title {
            font-size: 26px;
            margin-bottom: 36px;
          }
          .landing-grid-4, .landing-grid-3 {
            grid-template-columns: 1fr;
            gap: 20px;
          }
          .pricing-container {
            flex-direction: column;
            gap: 24px;
          }
          .pricing-card {
            padding: 32px 24px;
          }
          .landing-hero-cta {
            width: 100%;
            display: flex;
            justify-content: center;
            box-sizing: border-box;
          }
          .landing-hero-cta button {
            width: 100%;
            justify-content: center;
          }
          .mobile-menu {
            display: block;
            position: fixed;
            top: 56px;
            left: 0;
            right: 0;
            background: #0a0e1a;
            border-bottom: 1px solid rgba(255,255,255,0.08);
            padding: 24px;
            z-index: 99;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
          }
          .mobile-menu-links {
            display: flex;
            flex-direction: column;
            gap: 20px;
            margin-bottom: 24px;
          }
          .mobile-menu-links a {
            color: #94a3b8;
            text-decoration: none;
            font-size: 16px;
            font-weight: 600;
          }
          .mobile-menu-actions {
            display: flex;
            flex-direction: column;
            gap: 12px;
          }
          .mobile-menu-actions button {
            width: 100%;
            height: 44px;
          }
        }
      `}</style>

      {/* Header */}
      <header className="landing-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Logo variant="type" size={32} />
          <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '99px', color: '#a78bfa', marginLeft: '2px', border: '1px solid rgba(255,255,255,0.05)', fontWeight: 'bold' }}>Plan</span>
        </div>
        
        <nav className="landing-nav">
          <a href="#cara-kerja">Cara Kerja</a>
          <a href="#fitur">Fitur</a>
          <a href="#pricing">Harga</a>
          <a href="#faq">FAQ</a>
        </nav>
        
        <div className="landing-header-actions" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <button onClick={() => navigate('/login')} className="touch-target" style={{ background: 'transparent', border: 'none', color: '#f1f5f9', cursor: 'pointer', fontSize: '14px', fontWeight: '600', padding: '8px 12px' }}>
            Masuk
          </button>
          <button onClick={() => navigate('/register')} className="touch-target" style={{
            background: 'linear-gradient(135deg, #6366f1, #7c3aed)',
            border: 'none',
            color: '#fff',
            padding: '8px 20px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(124, 58, 237, 0.2)'
          }}>
            Mulai gratis
          </button>
        </div>

        <button className="hamburger-btn touch-target" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu fade-in">
          <div className="mobile-menu-links">
            <a href="#cara-kerja" onClick={() => setMobileMenuOpen(false)}>Cara Kerja</a>
            <a href="#fitur" onClick={() => setMobileMenuOpen(false)}>Fitur</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>Harga</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
          </div>
          <div className="mobile-menu-actions">
            <button onClick={() => { setMobileMenuOpen(false); navigate('/login'); }} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>
              Masuk
            </button>
            <button onClick={() => { setMobileMenuOpen(false); navigate('/register'); }} style={{ background: 'linear-gradient(135deg, #6366f1, #7c3aed)', border: 'none', color: 'white', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>
              Mulai gratis
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="landing-hero">
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(124, 58, 237, 0.1)',
          border: '1px solid rgba(124, 58, 237, 0.3)',
          padding: '6px 16px',
          borderRadius: '99px',
          color: '#a78bfa',
          fontSize: '13px',
          fontWeight: '600',
          marginBottom: '24px'
        }}>
          <Sparkles size={14} />
          Ubah Ide Jadi Rencana Siap Code
        </div>
        <h1 className="landing-hero-title">
          Rencanain sebelum ngoding
        </h1>
        <p className="landing-hero-subtitle">
          Ubah ide aplikasi kasar jadi PRD terstruktur dan task siap ditempel ke AI coding agent kamu.
        </p>
        <div className="landing-hero-cta">
          <button onClick={() => navigate('/register')} className="touch-target" style={{
            background: 'linear-gradient(135deg, #6366f1, #7c3aed, #a855f7)',
            border: 'none',
            color: '#fff',
            padding: '16px 36px',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '700',
            cursor: 'pointer',
            boxShadow: '0 8px 32px rgba(124, 58, 237, 0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            Buat PRD pertama kamu
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* Cara Kerja */}
      <section id="cara-kerja" className="landing-section">
        <h2 className="landing-section-title">Bagaimana Plan Bekerja</h2>
        <div className="landing-grid-4">
          {steps.map((s, idx) => (
            <div key={idx} style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.05)',
              padding: '32px 24px',
              borderRadius: '16px',
              position: 'relative'
            }}>
              <span style={{ fontSize: '48px', fontWeight: '900', color: 'rgba(124, 58, 237, 0.15)', position: 'absolute', top: '16px', right: '20px' }}>
                {s.number}
              </span>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '12px', marginTop: '16px' }}>{s.title}</h3>
              <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: '1.6' }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Fitur Grid */}
      <section id="fitur" className="landing-section" style={{ background: 'rgba(255,255,255,0.01)' }}>
        <h2 className="landing-section-title">Fitur Utama Plan</h2>
        <div className="landing-grid-3">
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '32px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}><Sparkles size={20} color="#a78bfa" /> Klarifikasi Alur Cerdas</h3>
            <p style={{ color: '#94a3b8', fontSize: '14px' }}>AI menganalisis ide kasar Anda dan menanyakan bagian-bagian krusial yang masih mengambang sebelum menulis PRD.</p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '32px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}><Code size={20} color="#a78bfa" /> Coding Agent Ready</h3>
            <p style={{ color: '#94a3b8', fontSize: '14px' }}>Task breakdown didesain spesifik untuk agent pengembang seperti Cursor Composer, Windsurf, atau Cline agar eksekusi lancar.</p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '32px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}><Check size={20} color="#a78bfa" /> Manajemen Versi PRD</h3>
            <p style={{ color: '#94a3b8', fontSize: '14px' }}>Pantau setiap revisi PRD Anda tanpa takut kehilangan ide di versi sebelumnya. Setiap modifikasi dicatat rapi.</p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="landing-section">
        <h2 className="landing-section-title">Harga Langganan</h2>
        
        <div className="pricing-container">
          {/* Free Plan */}
          <div className="pricing-card">
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '12px' }}>{pricing.free.name}</h3>
              <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '32px' }}>
                <span style={{ fontSize: '36px', fontWeight: '800' }}>Rp 0</span>
                <span style={{ color: '#94a3b8', marginLeft: '8px' }}>/selamanya</span>
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '40px' }}>
                {pricing.free.features.map((f, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px', color: '#94a3b8' }}>
                    <Check size={16} style={{ color: '#22c55e' }} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <button onClick={() => navigate('/register')} className="touch-target" style={{
              width: '100%',
              padding: '12px',
              background: 'rgba(255,255,255,0.05)',
              border: 'none',
              borderRadius: '8px',
              color: 'white',
              fontWeight: '600',
              cursor: 'pointer'
            }}>
              Mulai Sekarang
            </button>
          </div>

          {/* Pro Plan */}
          <div className="pricing-card pro">
            <span style={{
              position: 'absolute',
              top: '20px',
              right: '24px',
              background: 'linear-gradient(135deg, #6366f1, #7c3aed)',
              padding: '4px 12px',
              borderRadius: '99px',
              fontSize: '11px',
              fontWeight: '700'
            }}>POPULER</span>
            
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '12px' }}>{pricing.pro.name}</h3>
              <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '32px' }}>
                <span style={{ fontSize: '36px', fontWeight: '800' }}>Rp 150.000</span>
                <span style={{ color: '#94a3b8', marginLeft: '8px' }}>/bulan</span>
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '40px' }}>
                {pricing.pro.features.map((f, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px', color: '#cbd5e1' }}>
                    <Check size={16} style={{ color: '#a78bfa' }} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <button onClick={() => navigate('/register')} className="touch-target" style={{
              width: '100%',
              padding: '12px',
              background: 'linear-gradient(135deg, #6366f1, #7c3aed)',
              border: 'none',
              borderRadius: '8px',
              color: 'white',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(124, 58, 237, 0.2)'
            }}>
              Upgrade ke Pro
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="landing-section" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h2 className="landing-section-title" style={{ fontSize: '32px' }}>Pertanyaan Umum</h2>
        <div className="faq-container">
          {faqs.map((faq, index) => (
            <div key={index} style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '12px',
              overflow: 'hidden'
            }}>
              <button 
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="touch-target"
                style={{
                  width: '100%',
                  textAlign: 'left',
                  background: 'transparent',
                  border: 'none',
                  padding: '20px 24px',
                  color: 'white',
                  fontWeight: '600',
                  fontSize: '15px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <span>{faq.q}</span>
                <HelpCircle size={18} style={{ color: '#94a3b8' }} />
              </button>
              {openFaq === index && (
                <div style={{ padding: '0 24px 20px', color: '#94a3b8', fontSize: '14px', lineHeight: '1.6' }}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '48px 20px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        marginTop: '80px',
        textAlign: 'center',
        background: '#070a14'
      }}>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
          El Flow membangun tools buat developer yang gerak cepat.
        </p>
        <p style={{ color: '#64748b', fontSize: '13px' }}>
          Plan adalah produk pertama kami — lainnya segera hadir.
        </p>
        <p style={{ color: '#475569', fontSize: '12px', marginTop: '24px' }}>
          &copy; 2026 El Flow. All rights reserved.
        </p>
      </footer>

    </div>
  );
}
