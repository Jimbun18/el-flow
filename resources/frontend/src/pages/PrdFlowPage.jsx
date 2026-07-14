import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usePolling } from '../hooks/usePolling';
import { prdApi } from '../services/api';
import toast from 'react-hot-toast';
import {
  Sparkles, FileText, ArrowLeft, LogOut,
  Lightbulb, MessageCircle, Network, FileCheck, ListTodo,
  Check, ChevronDown, ChevronRight, Plus, X, Copy,
  RefreshCw, Edit3, Save, Menu, ChevronLeft
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Logo from '../components/Logo';

const STEPS = [
  { key: 'input', label: 'Ide', icon: Lightbulb },
  { key: 'clarification', label: 'Klarifikasi', icon: MessageCircle },
  { key: 'structure', label: 'Struktur', icon: Network },
  { key: 'document', label: 'PRD', icon: FileCheck },
  { key: 'tasks', label: 'Tasks', icon: ListTodo },
];

const STATUS_TO_STEP = {
  draft: 0, input: 0,
  clarifying: 1,
  structuring: 2,
  documenting: 3,
  tasking: 4, completed: 4,
};

const TECH_OPTIONS = {
  frontend: ['React', 'Vue.js', 'Next.js', 'Nuxt.js', 'Angular', 'Svelte', 'Flutter Web', 'HTML/CSS/JS'],
  backend: ['Laravel', 'Express.js', 'Django', 'FastAPI', 'Spring Boot', 'Go', 'Ruby on Rails', 'NestJS'],
  database: ['MySQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Supabase', 'Firebase', 'Redis'],
  deployment: ['Vercel', 'Railway', 'AWS', 'DigitalOcean', 'Heroku', 'Google Cloud', 'Docker + VPS'],
};

export default function PrdFlowPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [prd, setPrd] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Sidebar & Responsive states
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('elflow_prd_collapsed') === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleToggleCollapse = () => {
    const nextState = !collapsed;
    setCollapsed(nextState);
    localStorage.setItem('elflow_prd_collapsed', String(nextState));
  };

  // Input state
  const [ideaText, setIdeaText] = useState('');
  const [techMode, setTechMode] = useState('ai_choose');
  const [techStack, setTechStack] = useState({ frontend: '', backend: '', database: '', deployment: '' });

  // Clarification state
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});

  // Structure state
  const [structure, setStructure] = useState(null);
  const [expandedPhases, setExpandedPhases] = useState({});

  // PRD state
  const [prdContent, setPrdContent] = useState('');
  const [editingPrd, setEditingPrd] = useState(false);

  // Tasks state
  const [tasks, setTasks] = useState([]);

  // Mind Map canvas and connections state
  const canvasRef = useRef(null);
  const [connections, setConnections] = useState([]);
  const [editingNode, setEditingNode] = useState(null); // { type: 'feature' | 'sub_feature', phaseIdx, featureIdx, subIdx }
  const [editValue, setEditValue] = useState('');

  const updateLines = useCallback(() => {
    const canvas = canvasRef.current;
    const root = document.getElementById('root-node');
    if (!canvas || !root || !structure) return;

    const canvasRect = canvas.getBoundingClientRect();
    const rootRect = root.getBoundingClientRect();

    const rootExitX = rootRect.right - canvasRect.left;
    const rootExitY = rootRect.top + rootRect.height / 2 - canvasRect.top;

    const newConns = [];

    structure.phases?.forEach((phase, phaseIdx) => {
      phase.features?.forEach((feature, featIdx) => {
        const featId = `feature-${phaseIdx}-${featIdx}`;
        const subId = `subfeatures-${phaseIdx}-${featIdx}`;

        const featEl = document.getElementById(featId);
        const subEl = document.getElementById(subId);

        if (featEl) {
          const featRect = featEl.getBoundingClientRect();
          const featEntryX = featRect.left - canvasRect.left;
          const featEntryY = featRect.top + featRect.height / 2 - canvasRect.top;

          // Curve from root to feature node
          const d1 = `M ${rootExitX} ${rootExitY} C ${(rootExitX + featEntryX) / 2} ${rootExitY}, ${(rootExitX + featEntryX) / 2} ${featEntryY}, ${featEntryX} ${featEntryY}`;
          newConns.push({ path: d1, color: 'var(--accent-primary)' });

          if (subEl) {
            const subRect = subEl.getBoundingClientRect();
            const featExitX = featRect.right - canvasRect.left;
            const featExitY = featRect.top + featRect.height / 2 - canvasRect.top;

            const subEntryX = subRect.left - canvasRect.left;
            const subEntryY = subRect.top + subRect.height / 2 - canvasRect.top;

            // Curve from feature node to subfeatures card
            const d2 = `M ${featExitX} ${featExitY} C ${(featExitX + subEntryX) / 2} ${featExitY}, ${(featExitX + subEntryX) / 2} ${subEntryY}, ${subEntryX} ${subEntryY}`;
            newConns.push({ path: d2, color: 'var(--accent-secondary)' });
          }
        }
      });
    });

    setConnections(newConns);
  }, [structure]);

  // Trigger line updates on layout changes or window resizes
  useEffect(() => {
    if (currentStep === 2 && structure) {
      const timer = setTimeout(() => {
        updateLines();
      }, 100);

      window.addEventListener('resize', updateLines);

      let observer;
      if (canvasRef.current) {
        observer = new ResizeObserver(() => {
          updateLines();
        });
        observer.observe(canvasRef.current);
      }

      return () => {
        clearTimeout(timer);
        window.removeEventListener('resize', updateLines);
        if (observer) {
          observer.disconnect();
        }
      };
    }
  }, [currentStep, structure, updateLines]);

  const startEditFeature = (phaseIdx, featureIdx, currentValue) => {
    setEditingNode({ type: 'feature', phaseIdx, featureIdx });
    setEditValue(currentValue);
  };

  const saveEditFeature = () => {
    if (!editingNode || !structure) return;
    const { phaseIdx, featureIdx } = editingNode;
    const phases = [...structure.phases];
    phases[phaseIdx].features[featureIdx].name = editValue.trim() || 'Fitur Tanpa Nama';
    setStructure({ ...structure, phases });
    setEditingNode(null);
  };

  const startEditSubFeature = (phaseIdx, featureIdx, subIdx, currentValue) => {
    setEditingNode({ type: 'sub_feature', phaseIdx, featureIdx, subIdx });
    setEditValue(currentValue);
  };

  const saveEditSubFeature = () => {
    if (!editingNode || !structure) return;
    const { phaseIdx, featureIdx, subIdx } = editingNode;
    const phases = [...structure.phases];
    phases[phaseIdx].features[featureIdx].sub_features[subIdx] = editValue.trim() || 'Sub-fitur';
    setStructure({ ...structure, phases });
    setEditingNode(null);
  };

  const addSubFeature = (phaseIdx, featureIdx) => {
    if (!structure) return;
    const phases = [...structure.phases];
    if (!phases[phaseIdx].features[featureIdx].sub_features) {
      phases[phaseIdx].features[featureIdx].sub_features = [];
    }
    phases[phaseIdx].features[featureIdx].sub_features.push('Sub-fitur Baru');
    setStructure({ ...structure, phases });
  };

  const removeSubFeature = (phaseIdx, featureIdx, subIdx) => {
    if (!structure) return;
    const phases = [...structure.phases];
    phases[phaseIdx].features[featureIdx].sub_features = phases[phaseIdx].features[featureIdx].sub_features.filter((_, i) => i !== subIdx);
    setStructure({ ...structure, phases });
  };

  // Polling
  const { data: pollData, startPolling, stopPolling } = usePolling(id, generating);

  const fetchPrd = useCallback(async () => {
    try {
      const res = await prdApi.get(id);
      const data = res.data;
      setPrd(data);

      // Restore state from data
      if (data.input) {
        setIdeaText(data.input.idea_text || '');
        setTechMode(data.input.tech_preference_mode || 'ai_choose');
        setTechStack(data.input.tech_stack || { frontend: '', backend: '', database: '', deployment: '' });
        if (data.input.clarification_questions) {
          setQuestions(data.input.clarification_questions);
        }
        if (data.input.clarification_answers) {
          setAnswers(data.input.clarification_answers);
        }
      }
      if (data.structure) {
        setStructure(data.structure.structure_data);
        const expanded = {};
        (data.structure.structure_data?.phases || []).forEach((_, i) => expanded[i] = true);
        setExpandedPhases(expanded);
      }
      if (data.active_version) {
        setPrdContent(data.active_version.content_markdown || '');
        if (data.active_version.tasks) {
          setTasks(data.active_version.tasks);
        }
      }

      // Set current step based on status
      const stepIndex = STATUS_TO_STEP[data.status] ?? 0;
      setCurrentStep(stepIndex);
    } catch (err) {
      toast.error('Gagal memuat PRD');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchPrd();
  }, [fetchPrd]);

  // Handle poll completion
  useEffect(() => {
    if (pollData && pollData.latest_generation) {
      const gen = pollData.latest_generation;
      if (gen.status === 'completed') {
        setGenerating(false);
        toast.success('Berhasil di-generate!');
        fetchPrd();
      } else if (gen.status === 'failed') {
        setGenerating(false);
        toast.error(gen.error_message || 'Gagal generate. Coba lagi.');
      }
    }
  }, [pollData, fetchPrd]);

  // === HANDLERS ===

  const handleSaveInput = async () => {
    if (!ideaText.trim() || ideaText.trim().length < 10) {
      toast.error('Deskripsikan ide Anda minimal 10 karakter');
      return;
    }
    try {
      await prdApi.saveInput(id, {
        idea_text: ideaText,
        tech_preference_mode: techMode,
        tech_stack: techMode === 'manual' ? techStack : null,
      });
      toast.success('Ide berhasil disimpan!');
      // Generate questions
      setGenerating(true);
      await prdApi.generateQuestions(id);
      setCurrentStep(1);
    } catch (err) {
      toast.error('Gagal menyimpan ide');
      setGenerating(false);
    }
  };

  const handleAnswerQuestions = async () => {
    const answered = Object.keys(answers).length;
    if (answered === 0) {
      toast.error('Jawab minimal 1 pertanyaan');
      return;
    }
    try {
      await prdApi.answerQuestions(id, answers);
      toast.success('Jawaban disimpan!');
      setGenerating(true);
      await prdApi.generateStructure(id);
      setCurrentStep(2);
    } catch (err) {
      toast.error('Gagal menyimpan jawaban');
      setGenerating(false);
    }
  };

  const handleApproveStructure = async () => {
    try {
      if (structure) {
        await prdApi.updateStructure(id, structure);
      }
      await prdApi.approveStructure(id);
      toast.success('Struktur disetujui!');
      setGenerating(true);
      await prdApi.generatePrd(id);
      setCurrentStep(3);
    } catch (err) {
      toast.error('Gagal approve struktur');
      setGenerating(false);
    }
  };

  const handleSavePrd = async () => {
    try {
      await prdApi.updatePrdContent(id, prdContent);
      setEditingPrd(false);
      toast.success('PRD berhasil disimpan!');
    } catch (err) {
      toast.error('Gagal menyimpan PRD');
    }
  };

  const handleRegeneratePrd = async () => {
    setGenerating(true);
    try {
      await prdApi.regeneratePrd(id);
    } catch (err) {
      toast.error('Gagal regenerate PRD');
      setGenerating(false);
    }
  };

  const handleGenerateTasks = async () => {
    setGenerating(true);
    try {
      await prdApi.generateTasks(id);
      setCurrentStep(4);
    } catch (err) {
      toast.error('Gagal generate tasks');
      setGenerating(false);
    }
  };

  const handleCopyMarkdown = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Berhasil disalin ke clipboard!');
  };

  const handleCopyTasks = () => {
    let text = '';
    tasks.forEach((phase) => {
      text += `## Fase ${phase.phase_number}\n`;
      phase.tasks.forEach((task, i) => {
        text += `- [ ] ${task}\n`;
      });
      text += '\n';
    });
    navigator.clipboard.writeText(text);
    toast.success('Tasks berhasil disalin!');
  };

  // Structure editing helpers
  const addPhase = () => {
    if (!structure) return;
    const newPhase = {
      phase_number: (structure.phases?.length || 0) + 1,
      features: [{ name: 'Fitur Baru', sub_features: ['Sub-fitur 1'] }],
    };
    setStructure({ ...structure, phases: [...(structure.phases || []), newPhase] });
    setExpandedPhases({ ...expandedPhases, [(structure.phases?.length || 0)]: true });
  };

  const removePhase = (phaseIdx) => {
    if (!structure) return;
    const phases = structure.phases.filter((_, i) => i !== phaseIdx);
    phases.forEach((p, i) => p.phase_number = i + 1);
    setStructure({ ...structure, phases });
  };

  const addFeature = (phaseIdx) => {
    if (!structure) return;
    const phases = [...structure.phases];
    phases[phaseIdx].features.push({ name: 'Fitur Baru', sub_features: ['Sub-fitur 1'] });
    setStructure({ ...structure, phases });
  };

  const removeFeature = (phaseIdx, featureIdx) => {
    if (!structure) return;
    const phases = [...structure.phases];
    phases[phaseIdx].features = phases[phaseIdx].features.filter((_, i) => i !== featureIdx);
    setStructure({ ...structure, phases });
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // === STEP NAVIGATION ===
  const canGoToStep = (stepIdx) => {
    if (!prd) return false;
    const maxStep = STATUS_TO_STEP[prd.status] ?? 0;
    return stepIdx <= maxStep;
  };

  // === RENDER ===

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '100vh' }}>
        <div className="loading-spinner" />
        <p className="loading-text">Memuat PRD...</p>
      </div>
    );
  }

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
        .mobile-prd-header {
          display: none;
        }

        /* Mobile specific styling for mindmap accordion */
        .mobile-phase-card {
          background: #111827;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 12px;
          margin-bottom: 16px;
          overflow: hidden;
        }
        .mobile-phase-header-btn {
          width: 100%;
          padding: 16px;
          background: rgba(255,255,255,0.02);
          border: none;
          color: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 700;
          font-size: 15px;
          cursor: pointer;
        }
        .mobile-feature-card {
          background: #0a0e1a;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        @media (max-width: 1024px) {
          .sidebar {
            transform: translateX(${mobileOpen ? '0' : '-100%'});
            width: 260px !important;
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
          .mobile-prd-header {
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
          .stepper {
            flex-wrap: wrap;
            gap: 12px 6px;
          }
        }
      `}</style>

      {/* Mobile Top Header */}
      <div className="mobile-prd-header">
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
              className="touch-target hide-tablet"
            >
              <ChevronLeft size={18} />
            </button>
          )}
          {collapsed && (
            <button 
              onClick={handleToggleCollapse}
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px', marginTop: 4 }}
              className="touch-target hide-tablet"
            >
              <ChevronRight size={18} />
            </button>
          )}
        </div>
        <nav className="sidebar-nav" style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          <button className="sidebar-link" onClick={() => navigate('/dashboard')}>
            <ArrowLeft size={18} />
            <span className="sidebar-text">Kembali</span>
          </button>
          <button className="sidebar-link active">
            <FileText size={18} />
            <span className="sidebar-text" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {prd?.title || 'PRD Baru'}
            </span>
          </button>
        </nav>
        <div className="sidebar-footer" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px', marginTop: 'auto' }}>
          {!collapsed && (
            <div style={{ padding: '8px 12px', marginBottom: 8 }}>
              <p style={{ fontSize: 14, fontWeight: 500, color: 'white' }}>{user?.name}</p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user?.email}</p>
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

      {/* Main */}
      <main className="main-content">
        {/* Stepper */}
        <div className="stepper">
          {STEPS.map((step, idx) => (
            <div key={step.key} style={{ display: 'flex', alignItems: 'center', flex: idx < STEPS.length - 1 ? 1 : 'none' }}>
              <div
                className={`stepper-step ${currentStep === idx ? 'active' : ''} ${canGoToStep(idx) && idx < currentStep ? 'completed' : ''} ${canGoToStep(idx) ? 'clickable' : ''}`}
                onClick={() => canGoToStep(idx) && setCurrentStep(idx)}
              >
                <span className="stepper-step-number">
                  {canGoToStep(idx) && idx < currentStep ? <Check size={14} /> : idx + 1}
                </span>
                <span>{step.label}</span>
              </div>
              {idx < STEPS.length - 1 && <div className="stepper-divider" />}
            </div>
          ))}
        </div>

        {/* Loading overlay */}
        {generating && (
          <div className="loading-container fade-in" style={{ position: 'relative', zIndex: 10 }}>
            <div className="loading-spinner" />
            <div className="loading-dots">
              <span></span><span></span><span></span>
            </div>
            <p className="loading-text">AI sedang berpikir...</p>
            <p className="loading-text" style={{ fontSize: 12 }}>Ini mungkin memakan waktu 10-30 detik</p>
          </div>
        )}

        {/* Step Content */}
        {!generating && (
          <div className="fade-slide-in">
            {/* STEP 0: Input Ide */}
            {currentStep === 0 && (
              <div>
                <h2 className="page-title" style={{ marginBottom: 8 }}>Deskripsikan Ide Anda</h2>
                <p className="page-description" style={{ marginBottom: 32 }}>
                  Ceritakan aplikasi apa yang ingin Anda buat. Cukup 1-3 kalimat.
                </p>

                <div className="card" style={{ maxWidth: 720, marginBottom: 24 }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <textarea
                      className="form-input"
                      placeholder="Contoh: Saya ingin membuat aplikasi manajemen keuangan pribadi yang bisa tracking pengeluaran harian, kategorisasi otomatis, dan menampilkan ringkasan bulanan."
                      value={ideaText}
                      onChange={(e) => setIdeaText(e.target.value)}
                      style={{ minHeight: 140 }}
                    />
                  </div>
                </div>

                {/* Tech Preference */}
                <div className="card" style={{ maxWidth: 720, marginBottom: 32 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Preferensi Teknologi</h3>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                    <button
                      className={`chip ${techMode === 'ai_choose' ? 'selected' : ''}`}
                      onClick={() => setTechMode('ai_choose')}
                    >
                      <Sparkles size={14} /> Biarkan AI pilih
                    </button>
                    <button
                      className={`chip ${techMode === 'manual' ? 'selected' : ''}`}
                      onClick={() => setTechMode('manual')}
                    >
                      Pilih sendiri
                    </button>
                  </div>

                  {techMode === 'manual' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      {Object.entries(TECH_OPTIONS).map(([layer, options]) => (
                        <div key={layer} className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" style={{ textTransform: 'capitalize' }}>{layer}</label>
                          <select
                            className="form-input"
                            value={techStack[layer] || ''}
                            onChange={(e) => setTechStack({ ...techStack, [layer]: e.target.value })}
                          >
                            <option value="">Pilih {layer}...</option>
                            {options.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button className="btn btn-primary btn-lg" onClick={handleSaveInput} disabled={!ideaText.trim()}>
                  <Sparkles size={18} />
                  Lanjutkan
                </button>
              </div>
            )}

            {/* STEP 1: Clarification */}
            {currentStep === 1 && (
              <div>
                <div className="page-header">
                  <div>
                    <h2 className="page-title">Pertanyaan Klarifikasi</h2>
                    <p className="page-description">Jawab pertanyaan berikut agar AI memahami kebutuhan Anda lebih dalam</p>
                  </div>
                  <span className="question-counter" style={{ fontSize: 14 }}>
                    {Object.keys(answers).length}/{questions.length} dijawab
                  </span>
                </div>

                <div className="clarification-container">
                  {questions.map((q, idx) => (
                    <div key={q.id || idx} className="question-card">
                      <div className="question-header">
                        <span className="question-counter">{idx + 1}/{questions.length}</span>
                      </div>
                      <p className="question-text">{q.question}</p>

                      {q.quick_options && (
                        <div className="quick-options">
                          {q.quick_options.map((opt, optIdx) => (
                            <button
                              key={optIdx}
                              className={`chip ${answers[q.id || idx] === opt ? 'selected' : ''}`}
                              onClick={() => setAnswers({ ...answers, [q.id || idx]: opt })}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}

                      <textarea
                        className="form-input"
                        placeholder="Atau ketik jawaban Anda di sini..."
                        value={answers[q.id || idx] || ''}
                        onChange={(e) => setAnswers({ ...answers, [q.id || idx]: e.target.value })}
                        style={{ minHeight: 80 }}
                      />
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 32, display: 'flex', gap: 12 }}>
                  <button className="btn btn-secondary" onClick={() => setCurrentStep(0)}>
                    <ArrowLeft size={16} /> Kembali
                  </button>
                  <button className="btn btn-primary btn-lg" onClick={handleAnswerQuestions}>
                    <Network size={18} /> Generate Struktur
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Structure */}
            {currentStep === 2 && structure && (
              <div>
                <div className="page-header">
                  <div>
                    <h2 className="page-title">Struktur Fitur</h2>
                    <p className="page-description">
                      {structure.project_name && `Proyek: ${structure.project_name} — `}
                      Tinjau, edit, atau susun ulang peta pikiran (mind map) fitur sebelum menyetujui
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-secondary btn-sm" onClick={addPhase}>
                      <Plus size={14} /> Tambah Fase
                    </button>
                  </div>
                </div>

                {isMobile ? (
                  /* Accordion version on Mobile Screen */
                  <div className="mobile-structure-list" style={{ marginTop: '24px' }}>
                    {structure.phases?.map((phase, phaseIdx) => (
                      <div key={phaseIdx} className="mobile-phase-card">
                        <button 
                          type="button"
                          className="mobile-phase-header-btn touch-target"
                          onClick={() => setExpandedPhases(prev => ({ ...prev, [phaseIdx]: !prev[phaseIdx] }))}
                        >
                          <span>Fase {phase.phase_number}: {phase.name || 'Fase'}</span>
                          {expandedPhases[phaseIdx] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        </button>

                        {expandedPhases[phaseIdx] && (
                          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {phase.features?.map((feature, featureIdx) => {
                              const featId = `feature-mob-${phaseIdx}-${featureIdx}`;
                              return (
                                <div key={featureIdx} className="mobile-feature-card" id={featId}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '12px', color: 'var(--text-accent)', fontWeight: 'bold' }}>Fitur</span>
                                    <button 
                                      type="button" 
                                      className="btn btn-ghost touch-target"
                                      style={{ padding: 4 }}
                                      onClick={() => removeFeature(phaseIdx, featureIdx)}
                                    >
                                      <X size={16} />
                                    </button>
                                  </div>

                                  {editingNode?.type === 'feature' && 
                                   editingNode.phaseIdx === phaseIdx && 
                                   editingNode.featureIdx === featureIdx ? (
                                    <input
                                      type="text"
                                      className="form-input"
                                      value={editValue}
                                      onChange={(e) => setEditValue(e.target.value)}
                                      onBlur={saveEditFeature}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') saveEditFeature();
                                        if (e.key === 'Escape') setEditingNode(null);
                                      }}
                                      autoFocus
                                    />
                                  ) : (
                                    <div 
                                      style={{ fontWeight: '700', fontSize: '15px', cursor: 'pointer', padding: '8px 0', color: '#fff' }}
                                      onClick={() => startEditFeature(phaseIdx, featureIdx, feature.name)}
                                    >
                                      {feature.name}
                                    </div>
                                  )}

                                  {/* Subfeatures */}
                                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '10px', marginTop: '4px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Sub Fitur</span>
                                      <button 
                                        type="button" 
                                        className="btn btn-ghost touch-target" 
                                        style={{ padding: '2px 8px', fontSize: '11px' }}
                                        onClick={() => addSubFeature(phaseIdx, featureIdx)}
                                      >
                                        + Tambah
                                      </button>
                                    </div>
                                    
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                      {feature.sub_features?.map((sub, subIdx) => (
                                        <div key={subIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.02)', padding: '6px 12px', borderRadius: '6px' }}>
                                          {editingNode?.type === 'sub_feature' && 
                                           editingNode.phaseIdx === phaseIdx && 
                                           editingNode.featureIdx === featureIdx && 
                                           editingNode.subIdx === subIdx ? (
                                            <input
                                              type="text"
                                              className="form-input"
                                              value={editValue}
                                              onChange={(e) => setEditValue(e.target.value)}
                                              onBlur={saveEditSubFeature}
                                              onKeyDown={(e) => {
                                                if (e.key === 'Enter') saveEditSubFeature();
                                                if (e.key === 'Escape') setEditingNode(null);
                                              }}
                                              autoFocus
                                            />
                                          ) : (
                                            <span 
                                              style={{ fontSize: '13px', cursor: 'pointer', flex: 1 }}
                                              onClick={() => startEditSubFeature(phaseIdx, featureIdx, subIdx, sub)}
                                            >
                                              {sub}
                                            </span>
                                          )}
                                          <button 
                                            type="button" 
                                            className="btn btn-ghost touch-target" 
                                            style={{ padding: 4 }}
                                            onClick={() => removeSubFeature(phaseIdx, featureIdx, subIdx)}
                                          >
                                            <X size={14} />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  /* SVG Mind-Map canvas on Desktop Screen */
                  <div className="mindmap-container">
                    <div className="mindmap-canvas" ref={canvasRef}>
                      {/* SVG Connector Lines */}
                      <svg className="mindmap-svg">
                        {connections.map((conn, idx) => (
                          <path
                            key={idx}
                            d={conn.path}
                            fill="none"
                            stroke={conn.color}
                            strokeWidth="2"
                            strokeDasharray="5 5"
                            style={{ animation: 'dash 30s linear infinite' }}
                          />
                        ))}
                      </svg>

                      {/* Kolom 1: Root Node */}
                      <div className="mindmap-root-wrapper">
                        <div className="mindmap-node root-node" id="root-node">
                          <div className="root-icon">
                            <Logo variant="mark" size={24} />
                          </div>
                          <div className="root-title">{structure.project_name || 'EcoBank Digital'}</div>
                          <div className="root-subtitle">Aplikasi Utama</div>
                        </div>
                      </div>

                      {/* Kolom 2: Branches (Feature Node + Subfeatures Node) */}
                      <div className="mindmap-branches-wrapper">
                        {structure.phases?.flatMap((phase, phaseIdx) => 
                          phase.features?.map((feature, featureIdx) => {
                            const featId = `feature-${phaseIdx}-${featureIdx}`;
                            const subId = `subfeatures-${phaseIdx}-${featureIdx}`;

                            return (
                              <div key={`${phaseIdx}-${featureIdx}`} className="mindmap-row">
                                {/* Feature Node */}
                                <div className="mindmap-node feature-node" id={featId}>
                                  <div className="phase-node-header">
                                    <span className="phase-badge">Fase {phase.phase_number}</span>
                                    <div className="feature-actions">
                                      <button 
                                        className="btn btn-ghost btn-sm feature-delete-btn"
                                        style={{ padding: 2 }}
                                        onClick={() => removeFeature(phaseIdx, featureIdx)}
                                        title="Hapus Fitur"
                                      >
                                        <X size={14} />
                                      </button>
                                    </div>
                                  </div>

                                  {editingNode?.type === 'feature' && 
                                   editingNode.phaseIdx === phaseIdx && 
                                   editingNode.featureIdx === featureIdx ? (
                                    <input
                                      type="text"
                                      className="feature-node-input"
                                      value={editValue}
                                      onChange={(e) => setEditValue(e.target.value)}
                                      onBlur={saveEditFeature}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') saveEditFeature();
                                        if (e.key === 'Escape') setEditingNode(null);
                                      }}
                                      autoFocus
                                    />
                                  ) : (
                                    <div 
                                      className="feature-node-title"
                                      onClick={() => startEditFeature(phaseIdx, featureIdx, feature.name)}
                                      title="Klik untuk mengedit nama fitur"
                                    >
                                      {feature.name}
                                    </div>
                                  )}
                                </div>

                                {/* Subfeatures Node */}
                                <div className="mindmap-node subfeatures-node" id={subId}>
                                  <div className="subfeatures-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>Sub Fitur</span>
                                    <button
                                      className="btn btn-ghost btn-sm"
                                      style={{ padding: '0 4px', height: 'auto', minHeight: 'auto' }}
                                      onClick={() => addSubFeature(phaseIdx, featureIdx)}
                                      title="Tambah Sub Fitur"
                                    >
                                      <Plus size={12} />
                                    </button>
                                  </div>
                                  <div className="subfeatures-list">
                                    {feature.sub_features?.map((sub, subIdx) => (
                                      <div key={subIdx} className="subfeature-item-wrapper">
                                        <div className="subfeature-bullet" />
                                        {editingNode?.type === 'sub_feature' && 
                                         editingNode.phaseIdx === phaseIdx && 
                                         editingNode.featureIdx === featureIdx && 
                                         editingNode.subIdx === subIdx ? (
                                          <input
                                            type="text"
                                            className="subfeature-input"
                                            value={editValue}
                                            onChange={(e) => setEditValue(e.target.value)}
                                            onBlur={saveEditSubFeature}
                                            onKeyDown={(e) => {
                                              if (e.key === 'Enter') saveEditSubFeature();
                                              if (e.key === 'Escape') setEditingNode(null);
                                            }}
                                            autoFocus
                                          />
                                        ) : (
                                          <div 
                                            className="subfeature-text"
                                            onClick={() => startEditSubFeature(phaseIdx, featureIdx, subIdx, sub)}
                                            title="Klik untuk mengedit sub-fitur"
                                          >
                                            {sub}
                                          </div>
                                        )}
                                        <button 
                                          className="btn btn-ghost btn-sm feature-delete-btn"
                                          style={{ padding: 2, marginLeft: 'auto' }}
                                          onClick={() => removeSubFeature(phaseIdx, featureIdx, subIdx)}
                                          title="Hapus Sub Fitur"
                                        >
                                          <X size={12} />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div style={{ 
                  position: 'sticky', 
                  bottom: 0, 
                  backgroundColor: 'var(--bg-card)', 
                  borderTop: '1px solid var(--border)', 
                  padding: '16px 0', 
                  marginTop: 32, 
                  display: 'flex', 
                  gap: 12, 
                  alignItems: 'center',
                  zIndex: 20,
                  boxShadow: '0 -4px 12px -4px rgba(0, 0, 0, 0.5)'
                }}>
                  <button className="btn btn-secondary" onClick={() => setCurrentStep(1)}>
                    <ArrowLeft size={16} /> Kembali
                  </button>
                  <button className="btn btn-secondary" onClick={addPhase}>
                    <Plus size={16} /> Tambah Fase
                  </button>
                  {structure.phases?.map((phase, idx) => (
                    <button 
                      key={idx} 
                      className="btn btn-secondary btn-sm"
                      onClick={() => addFeature(idx)}
                    >
                      <Plus size={12} /> Fitur Fase {phase.phase_number}
                    </button>
                  ))}
                  <button className="btn btn-primary btn-lg" style={{ marginLeft: 'auto' }} onClick={handleApproveStructure}>
                    <FileCheck size={18} /> Setujui & Generate PRD
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: PRD Document */}
            {currentStep === 3 && (
              <div>
                <div className="page-header">
                  <div>
                    <h2 className="page-title">Dokumen PRD</h2>
                    <p className="page-description">
                      Versi {typeof prd?.active_version === 'object' ? prd.active_version?.version_number : (prd?.active_version || 1)} — Review, edit, atau regenerate
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => handleCopyMarkdown(prdContent)}>
                      <Copy size={14} /> Copy Markdown
                    </button>
                    {editingPrd ? (
                      <button className="btn btn-primary btn-sm" onClick={handleSavePrd}>
                        <Save size={14} /> Simpan
                      </button>
                    ) : (
                      <button className="btn btn-secondary btn-sm" onClick={() => setEditingPrd(true)}>
                        <Edit3 size={14} /> Edit
                      </button>
                    )}
                    <button className="btn btn-secondary btn-sm" onClick={handleRegeneratePrd}>
                      <RefreshCw size={14} /> Regenerate
                    </button>
                  </div>
                </div>

                <div className="card" style={{ maxWidth: 900 }}>
                  {editingPrd ? (
                    <textarea
                      className="form-input"
                      value={prdContent}
                      onChange={(e) => setPrdContent(e.target.value)}
                      style={{ minHeight: 500, fontFamily: 'monospace', fontSize: 13 }}
                    />
                  ) : (
                    <div className="markdown-content">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{prdContent}</ReactMarkdown>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: 32, display: 'flex', gap: 12 }}>
                  <button className="btn btn-secondary" onClick={() => setCurrentStep(2)}>
                    <ArrowLeft size={16} /> Kembali
                  </button>
                  <button className="btn btn-primary btn-lg" onClick={handleGenerateTasks}>
                    <ListTodo size={18} /> Generate Task Breakdown
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Tasks */}
            {currentStep === 4 && (
              <div>
                <div className="page-header">
                  <div>
                    <h2 className="page-title">Task Breakdown</h2>
                    <p className="page-description">Checklist task siap di-copy ke AI coding agent</p>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={handleCopyTasks}>
                    <Copy size={14} /> Copy Semua Tasks
                  </button>
                </div>

                {tasks.length > 0 ? (
                  <div style={{ maxWidth: 800 }}>
                    {tasks.map((phase, phaseIdx) => (
                      <div key={phaseIdx} className="task-phase fade-slide-in" style={{ animationDelay: `${phaseIdx * 0.1}s` }}>
                        <div className="task-phase-header">
                          <span className="phase-badge">Fase {phase.phase_number}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                            {phase.tasks?.length || 0} task
                          </span>
                        </div>
                        <ul className="task-list">
                          {phase.tasks?.map((task, taskIdx) => (
                            <li key={taskIdx} className="task-item">
                              <span className="task-number">{taskIdx + 1}</span>
                              <span>{task}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-state-icon"><ListTodo size={36} /></div>
                    <h3 className="empty-state-title">Belum ada task</h3>
                    <p className="empty-state-text">Generate task breakdown dari dokumen PRD Anda</p>
                  </div>
                )}

                <div style={{ marginTop: 32, display: 'flex', gap: 12 }}>
                  <button className="btn btn-secondary" onClick={() => setCurrentStep(3)}>
                    <ArrowLeft size={16} /> Kembali ke PRD
                  </button>
                  <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                    <Check size={16} /> Selesai
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
