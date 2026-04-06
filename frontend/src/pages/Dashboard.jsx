import { useState, useEffect, useContext, useMemo } from 'react';
import API, { createCheckoutSession, apiErrorMessage } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import html2pdf from 'html2pdf.js';
import ReactMarkdown from 'react-markdown';
import Mermaid from '../components/Mermaid';

function Dashboard() {
  const { user } = useContext(AuthContext);
  const [notes, setNotes] = useState([]);
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('Science');
  const [level, setLevel] = useState('High School');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [expandedNotes, setExpandedNotes] = useState(new Set());
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showFeatureModal, setShowFeatureModal] = useState(false);
  const [currentFeature, setCurrentFeature] = useState(null);
  const [featureContent, setFeatureContent] = useState('');
  const [featureLoading, setFeatureLoading] = useState(false);

  const [streak, setStreak] = useState(0);
  const [studyPlan, setStudyPlan] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [aiInsights, setAiInsights] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [newTaskTopic, setNewTaskTopic] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('30 mins');

  const [isPremium, setIsPremium] = useState(false);
  const [loadingStripe, setLoadingStripe] = useState(false);

  const categories = ['Science', 'Mathematics', 'Computer Science', 'Humanities', 'Commerce', 'Research Topics'];
  const levels = ['Class 6', 'Class 8', 'High School', 'Undergraduate', 'Masters', 'PhD'];

  const STUDY_TIPS = useMemo(
    () => [
      { title: '25-minute focus', text: 'Ek topic, 25 min full focus — phone silent. 5 min break, phir agla round.' },
      { title: 'Pehle outline', text: 'Notes padhne se pehle 1 min mein headings dekho — dimaag map ban jata hai.' },
      { title: 'Khud se bolo', text: 'Jo padha woh mirror / khud ko explain karo — weak points turant pata chal jate hain.' },
      { title: 'Sona important hai', text: 'Raat bhar jag karne se yaaddasht kamzor hoti hai. Neend = free revision.' },
      { title: 'Chhota goal', text: 'Aaj sirf 1 concept clear karna hai — bada enough hai. Kal doosra.' },
    ],
    []
  );

  const tipOfDay = useMemo(() => {
    const d = new Date();
    const idx = (d.getDate() + d.getMonth() * 13) % STUDY_TIPS.length;
    return STUDY_TIPS[idx];
  }, [STUDY_TIPS]);

  const quickStartTopics = ['Photosynthesis', 'SQL joins', 'Newton laws', 'Operating system basics', 'Integration by parts'];

  const openGenerateWithTopic = (t) => {
    setTopic(t);
    setShowGenerateModal(true);
  };

  const notifications = useMemo(() => {
    const list = [];
    const ws = dashboardStats?.weakSubject;
    if (ws && ws !== 'None') {
      list.push({ id: 'weak', text: `Spend extra time on ${ws} — it looks like your lightest area so far.`, type: 'warning' });
    }
    if (aiInsights?.aiSuggestion) {
      list.push({ id: 'ai', text: aiInsights.aiSuggestion, type: 'info' });
    }
    if (list.length === 0) {
      list.push({ id: 'welcome', text: 'Generate a note or try Exam Mode to build your study profile.', type: 'info' });
    }
    return list;
  }, [dashboardStats, aiInsights]);

  const fetchNotes = async () => {
    try {
      const { data } = await API.get('/notes');
      setNotes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setNotes([]);
    }
  };

  const fetchTasks = async () => {
    try {
      const { data } = await API.get('/tasks');
      const rows = Array.isArray(data) ? data : [];
      setStudyPlan(
        rows.map((t) => ({
          id: t.id,
          topic: t.topic,
          time: t.time_estimate || '30 mins',
          completed: Boolean(t.completed),
        }))
      );
    } catch (err) {
      console.error(err);
      setStudyPlan([]);
    }
  };

  const fetchDashboardSummary = async () => {
    try {
      const { data } = await API.get('/dashboard/summary');
      setStreak(data.streak ?? 0);
      setDashboardStats(data.stats ?? null);
      setAiInsights(data.aiInsights ?? null);
    } catch (err) {
      console.error(err);
      setDashboardStats(null);
      setAiInsights(null);
    }
  };

  const refreshDashboard = async () => {
    setDashboardLoading(true);
    try {
      await Promise.all([fetchNotes(), fetchTasks(), fetchDashboardSummary()]);
    } finally {
      setDashboardLoading(false);
    }
  };

  useEffect(() => {
    refreshDashboard();
    if (user?.isPremium !== undefined) {
      setIsPremium(user.isPremium);
    }
    // Intentionally omit refreshDashboard: stable-enough reload when `user` changes (login/logout).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const generateNote = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await API.post('/notes/generate', { topic, category, educationLevel: level });
      await refreshDashboard();
      if (data?.success === false) {
        setError(data.helpHint || data.apiError || 'AI hit a limit — see the saved note for details.');
      } else {
        setTopic('');
        setShowGenerateModal(false);
      }
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleFeatureTrigger = (feature) => {
    setCurrentFeature(feature);
    setFeatureContent('');
    setShowFeatureModal(true);
    setTopic('');
  };

  const runFeatureAction = async (e) => {
    e.preventDefault();
    if (!topic) return;
    setFeatureLoading(true);
    setError('');

    let path = '/features/';
    switch (currentFeature.label) {
      case 'Exam Mode':
        path += 'exam-mode';
        break;
      case 'Take Quiz':
        path += 'quiz';
        break;
      case 'Quick Revision':
        path += 'revision';
        break;
      case 'Predict Questions':
        path += 'predict';
        break;
      default:
        setFeatureLoading(false);
        return;
    }

    try {
      const { data } = await API.post(path, { topic, educationLevel: level });
      setFeatureContent(data.content);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setFeatureLoading(false);
    }
  };

  const deleteNote = async (id) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await API.delete(`/notes/${id}`);
      await refreshDashboard();
    } catch (err) {
      console.error(err);
    }
  };

  const escapeHtml = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const downloadPDF = async (note) => {
    const container = document.createElement('div');
    container.style.padding = '40px';
    container.style.fontFamily = "'Georgia', serif";
    const noteElement = document.getElementById(`markdown-note-${note.id}`);
    container.innerHTML = `
      <div style="text-align: center; border-bottom: 2px solid #ccc; padding-bottom: 1rem; margin-bottom: 2rem;">
        <h1>${escapeHtml(note.topic)}</h1>
        <p>${escapeHtml(note.education_level || '')} | ${escapeHtml(note.category || '')}</p>
      </div>
      <div>${noteElement ? noteElement.innerHTML : '<p>Expand the note to include content in the PDF.</p>'}</div>
      <div style="margin-top: 3rem; text-align: center; font-size: 10px; color: #999;">Generated via ImtihanSaathi</div>
    `;
    const opt = { margin: 15, filename: `${note.topic}.pdf`, html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4' } };
    await html2pdf().from(container).set(opt).save();
  };

  const toggleExpand = (id) => {
    const newExpanded = new Set(expandedNotes);
    newExpanded.has(id) ? newExpanded.delete(id) : newExpanded.add(id);
    setExpandedNotes(newExpanded);
  };

  const toggleTodo = async (id) => {
    const item = studyPlan.find((i) => i.id === id);
    if (!item) return;
    const next = !item.completed;
    try {
      await API.patch(`/tasks/${id}`, { completed: next });
      setStudyPlan((prev) => prev.map((row) => (row.id === id ? { ...row, completed: next } : row)));
    } catch (err) {
      console.error(err);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    const t = newTaskTopic.trim();
    if (!t) return;
    try {
      await API.post('/tasks', { topic: t, timeEstimate: newTaskTime });
      setNewTaskTopic('');
      await fetchTasks();
      await fetchDashboardSummary();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpgrade = async () => {
    if (isPremium) return;
    setLoadingStripe(true);
    try {
      const { data } = await createCheckoutSession();
      if (data?.url) {
        window.location.href = data.url;
      } else {
        alert('Checkout is not available. Is Stripe configured on the server?');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      const msg = error.response?.data?.message || 'Upgrade failed. Please try again.';
      alert(msg);
    } finally {
      setLoadingStripe(false);
    }
  };

  const filteredNotes = notes.filter((n) => {
    const matchesSearch = (n.topic || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || n.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const totalTasks = dashboardStats?.totalTasks ?? studyPlan.length;
  const completedTasks = dashboardStats?.completedTasks ?? studyPlan.filter((s) => s.completed).length;
  const taskProgressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const notesProgressPct = Math.min(100, notes.length * 8);
  const categoryCount = dashboardStats?.categoryDistribution?.length ?? 0;
  const highYieldList = Array.isArray(aiInsights?.highYieldTopics) ? aiInsights.highYieldTopics : [];

  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '5rem' }}>
      <div className="dashboard-tip-banner" role="status">
        <span style={{ fontSize: '1.5rem', lineHeight: 1 }} aria-hidden>💡</span>
        <div>
          <strong style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.95rem' }}>{tipOfDay.title}</strong>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{tipOfDay.text}</span>
        </div>
      </div>

      <header className="glass-panel" style={{ padding: '1.5rem 2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', marginTop: '0', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <p style={{ color: 'var(--secondary)', fontSize: '0.8rem', fontWeight: 600, margin: '0 0 0.2rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {timeGreeting}
          </p>
          <h1 style={{ fontSize: '1.8rem', margin: 0 }}>👋 Welcome back, {user?.name?.split(' ')[0] || 'Learner'}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.35rem', maxWidth: '520px' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            {dashboardLoading ? <span style={{ marginLeft: '0.5rem', opacity: 0.7 }}>· Syncing…</span> : null}
            <span style={{ display: 'block', marginTop: '0.35rem', fontSize: '0.82rem' }}>
              Chhota step aaj → kal zyada aasan. Pehle notes, phir quiz ya revision.
            </span>
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
          <div className="badge-streak" title="Login karke padhte raho — streak badhega">
            🔥 {streak} day{streak === 1 ? '' : 's'} streak
          </div>
          <div style={{ textAlign: 'right' }}>
            <h4 style={{ margin: 0, fontSize: '0.9rem' }}>Aaj kya padhna hai?</h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Note expand karke PDF save kar sakte ho</span>
          </div>
        </div>
      </header>

      <div className="dashboard-quick-topics">
        <span>Quick start — topic pick karo:</span>
        {quickStartTopics.map((t) => (
          <button key={t} type="button" className="dashboard-chip" onClick={() => openGenerateWithTopic(t)}>
            {t}
          </button>
        ))}
      </div>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '-0.5rem 0 1.25rem' }}>Neeche cards se notes, exam mode, quiz — jo mood ho woh choose karo.</p>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        {[
          { icon: '📚', label: 'Generate Notes', action: () => setShowGenerateModal(true), color: 'var(--primary)' },
          { icon: '🎯', label: 'Exam Mode', color: 'var(--secondary)' },
          { icon: '🧪', label: 'Take Quiz', color: '#10b981' },
          { icon: '⚡', label: 'Quick Revision', color: '#f59e0b' },
          { icon: '🔮', label: 'Predict Questions', color: '#8b5cf6' },
          { icon: isPremium ? '👑' : '💎', label: isPremium ? 'Premium Active!' : 'Upgrade Premium', action: handleUpgrade, color: isPremium ? '#10b981' : 'gold' },
        ].map((btn, i) => (
          <div
            key={i}
            onClick={btn.action || (() => handleFeatureTrigger(btn))}
            className="glass-panel hover-lift"
            style={{ padding: '1.5rem', textAlign: 'center', cursor: 'pointer', borderBottom: `4px solid ${btn.color}` }}
            role={btn.action ? 'button' : undefined}
            onKeyDown={(e) => e.key === 'Enter' && (btn.action ? btn.action() : handleFeatureTrigger(btn))}
            tabIndex={0}
          >
            <span style={{ fontSize: '2rem' }}>{btn.icon}</span>
            <h4 style={{ marginTop: '0.8rem', fontSize: '1rem' }}>{btn.label}</h4>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.45rem', marginBottom: 0, lineHeight: 1.35 }}>
              {btn.label === 'Generate Notes' && 'Syllabus topic → clear notes'}
              {btn.label === 'Exam Mode' && 'Important points + strategy'}
              {btn.label === 'Take Quiz' && 'MCQs se self-check'}
              {btn.label === 'Quick Revision' && 'Last-day short summary'}
              {btn.label === 'Predict Questions' && 'Kya aa sakta hai — idea'}
              {(btn.label === 'Upgrade Premium' || btn.label === 'Premium Active!') && (isPremium ? 'Thank you for supporting us' : 'Unlimited + priority')}
            </p>
            {btn.label === 'Upgrade Premium' && loadingStripe ? <p style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>Redirecting…</p> : null}
          </div>
        ))}
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(280px, 1fr)', gap: '2rem' }} className="dashboard-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <section className="glass-panel stat-row-responsive" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            <div className="stat-card">
              <h4>Tasks done</h4>
              <div className="value" style={{ color: 'var(--primary)' }}>
                {completedTasks}
                <span style={{ fontSize: '0.9rem', opacity: 0.8 }}> / {totalTasks || '0'}</span>
              </div>
              <div className="progress-container">
                <div className="progress-fill" style={{ width: `${taskProgressPct}%` }}></div>
              </div>
            </div>
            <div className="stat-card" style={{ borderLeft: '1px solid var(--glass-border)', borderRight: '1px solid var(--glass-border)' }}>
              <h4>Notes generated</h4>
              <div className="value">{notes.length}</div>
              <div className="progress-container">
                <div className="progress-fill" style={{ width: `${notesProgressPct}%` }}></div>
              </div>
            </div>
            <div className="stat-card">
              <h4>Subject areas</h4>
              <div className="value" style={{ color: 'var(--secondary)' }}>
                {categoryCount}
              </div>
              <div className="progress-container">
                <div className="progress-fill" style={{ width: `${Math.min(100, categoryCount * 20)}%` }}></div>
              </div>
            </div>
          </section>

          <section className="glass-panel" style={{ padding: '2rem', flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2 style={{ margin: 0 }}>📂 Saved Notes</h2>
              <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                <input type="text" placeholder="Search..." className="input-field" style={{ maxWidth: '180px', padding: '0.5rem 1rem' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                <select className="input-field" style={{ maxWidth: '140px', padding: '0.5rem' }} value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                  <option value="All">All Subjects</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              {filteredNotes.length === 0 && notes.length === 0 ? (
                <div className="dashboard-empty-notes">
                  <p style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📖</p>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Abhi vault khali hai — achhi jagah se shuruat!</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.25rem', maxWidth: '400px', marginLeft: 'auto', marginRight: 'auto' }}>
                    Upar quick start se koi topic choose karo ya &quot;Generate Notes&quot; dabao. Pehla note banate hi yahan save ho jayega.
                  </p>
                  <button type="button" className="btn btn-primary" onClick={() => setShowGenerateModal(true)}>
                    Pehla note banao ✨
                  </button>
                </div>
              ) : null}
              {filteredNotes.length === 0 && notes.length > 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>Koi note is search/filter se match nahi karta — filter badal kar dekho.</p>
              ) : null}
              {filteredNotes.map((note) => (
                <div key={note.id} className="glass-panel" style={{ padding: '1.2rem', background: 'rgba(255,255,255,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <div onClick={() => toggleExpand(note.id)} style={{ cursor: 'pointer', flex: 1, minWidth: 0 }} title="Tap to expand — PDF ke liye pehle expand karo">
                      <h3 style={{ margin: 0, color: 'var(--primary)', fontSize: '1.3rem' }}>{note.topic}</h3>
                      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
                        <span className="insight-tag">{note.category}</span>
                        <span className="insight-tag" style={{ background: 'rgba(236, 72, 153, 0.1)', color: 'var(--secondary)' }}>
                          {note.education_level}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                      <button type="button" onClick={() => downloadPDF(note)} className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                        📕 PDF
                      </button>
                      <button type="button" onClick={() => deleteNote(note.id)} className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', borderColor: 'rgba(239,68,68,0.3)', color: '#ef4444' }}>
                        🗑️
                      </button>
                    </div>
                  </div>
                  {expandedNotes.has(note.id) && (
                    <div id={`markdown-note-${note.id}`} className="markdown-content" style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(0,0,0,0.1)', borderRadius: '8px' }}>
                      <ReactMarkdown
                        components={{
                          code({ children, className }) {
                            const match = /language-(\w+)/.exec(className || '');
                            return match && match[1] === 'mermaid' ? <Mermaid chart={String(children).replace(/\n$/, '')} /> : <code className={className}>{children}</code>;
                          },
                        }}
                      >
                        {note.content}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="glass-panel" style={{ padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
              🔮 Exam Insights <span className="badge-streak" style={{ fontSize: '0.7rem' }}>AI</span>
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }} className="insights-grid">
              <div style={{ padding: '1.2rem', background: 'rgba(79, 70, 229, 0.05)', borderRadius: '12px', borderLeft: '4px solid var(--primary)' }}>
                <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>🎯 High-yield topics</h4>
                <ul style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', paddingLeft: '1.2rem', margin: 0 }}>
                  {highYieldList.length ? highYieldList.map((line, idx) => <li key={idx}>{line}</li>) : <li>Add notes to get personalized topic ideas.</li>}
                </ul>
              </div>
              <div style={{ padding: '1.2rem', background: 'rgba(236, 72, 153, 0.05)', borderRadius: '12px', borderLeft: '4px solid var(--secondary)' }}>
                <h4 style={{ color: 'var(--secondary)', marginBottom: '0.5rem' }}>🤖 Coach note</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                  {aiInsights?.aiSuggestion || 'Your suggestions will appear here after you generate a few notes.'}
                </p>
                {aiInsights?.weakAreaHint && aiInsights.weakAreaHint !== 'N/A' ? (
                  <p style={{ fontSize: '0.8rem', color: 'var(--primary)', marginTop: '0.75rem', marginBottom: 0 }}>
                    Next focus: {aiInsights.weakAreaHint}
                  </p>
                ) : null}
              </div>
            </div>
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <section className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '0.35rem' }}>📅 Today&apos;s plan</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Checklist se clutter kam — ek-ek task khatam karte jao.</p>
            <form onSubmit={addTask} style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <input type="text" className="input-field" placeholder="New task (e.g. Revise chapter 3)" value={newTaskTopic} onChange={(e) => setNewTaskTopic(e.target.value)} />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input type="text" className="input-field" placeholder="Time" value={newTaskTime} onChange={(e) => setNewTaskTime(e.target.value)} style={{ flex: 1 }} />
                <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
                  Add
                </button>
              </div>
            </form>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {studyPlan.length === 0 ? <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No tasks yet. Add one above.</p> : null}
              {studyPlan.map((todo) => (
                <div key={todo.id} className="todo-item">
                  <div className={`checkbox-custom ${todo.completed ? 'checked' : ''}`} onClick={() => toggleTodo(todo.id)} onKeyDown={(e) => e.key === 'Enter' && toggleTodo(todo.id)} role="button" tabIndex={0}>
                    {todo.completed && '✓'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h5 style={{ margin: 0, textDecoration: todo.completed ? 'line-through' : 'none', color: todo.completed ? 'var(--text-secondary)' : 'var(--text-primary)' }}>{todo.topic}</h5>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>~{todo.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '0.35rem' }}>🧪 Performance</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Kam notes wale subject ko &quot;focus&quot; area maano — pressure nahi, plan.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Light practice area:</span>
                <h4 style={{ color: dashboardStats?.weakSubject && dashboardStats.weakSubject !== 'None' ? '#f97316' : 'var(--text-secondary)' }}>
                  {dashboardStats?.weakSubject && dashboardStats.weakSubject !== 'None' ? dashboardStats.weakSubject : 'Keep adding notes'}
                </h4>
              </div>
              <button type="button" className="btn btn-outline" style={{ width: '100%', fontSize: '0.9rem' }} onClick={() => setShowGenerateModal(true)}>
                Generate notes in this area
              </button>
            </div>
          </section>

          <section className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
            <h4 style={{ margin: '0 0 0.65rem', fontSize: '0.9rem', color: 'var(--primary)' }}>🎒 Chhoti cheezein, bada asar</h4>
            <ul className="dashboard-study-tips" style={{ margin: 0, paddingLeft: '1.1rem' }}>
              <li>Pani peete raho — focus zyada rehta hai.</li>
              <li>Ek waqt par ek kaam; multitasking se padhai slow hoti hai.</li>
              <li>Galat jawab = seekhne ka chance, shame nahi.</li>
            </ul>
          </section>

          <section>
            <div className="glass-panel" style={{ padding: '1.2rem', marginBottom: '1.5rem', background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(236, 72, 153, 0.1))', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h4 style={{ margin: 0, color: 'var(--primary)' }}>💙 You&apos;re improving every day</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.4rem', marginBottom: 0 }}>Consistency beats perfection. Small steps add up.</p>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.6rem', paddingLeft: '0.15rem' }}>Updates &amp; nudges</p>
            {notifications.map((n) => (
              <div key={n.id} style={{ padding: '0.8rem 1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '10px', fontSize: '0.8rem', marginBottom: '0.8rem', borderLeft: `3px solid ${n.type === 'warning' ? '#f59e0b' : 'var(--primary)'}` }}>
                {n.text}
              </div>
            ))}
          </section>
        </div>
      </div>

      {showGenerateModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(8px)' }}>
          <div className="glass-panel animate-slide-up" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ margin: 0 }}>📚 Generate Smart Notes</h2>
              <button type="button" onClick={() => setShowGenerateModal(false)} className="btn btn-outline" style={{ border: 'none', fontSize: '1.5rem' }}>
                ×
              </button>
            </div>
            {error && <p style={{ color: '#ef4444', marginBottom: '1rem' }}>{error}</p>}
            <form onSubmit={generateNote}>
              <div className="input-group">
                <label>Topic / Concept</label>
                <input type="text" className="input-field" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Backpropagation in Neural Networks" required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label>Subject</label>
                  <select className="input-field" value={category} onChange={(e) => setCategory(e.target.value)}>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label>Your Level</label>
                  <select className="input-field" value={level} onChange={(e) => setLevel(e.target.value)}>
                    {levels.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '2rem', padding: '1rem' }} disabled={loading}>
                {loading ? 'AI Professor is writing...' : 'Generate Notes ✨'}
              </button>
            </form>
          </div>
        </div>
      )}
      {showFeatureModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(10px)' }}>
          <div className="glass-panel animate-slide-up" style={{ width: '90%', maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto', padding: '2.5rem', position: 'relative' }}>
            <button type="button" onClick={() => setShowFeatureModal(false)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: 'white', fontSize: '2rem', cursor: 'pointer' }}>
              ×
            </button>

            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <span style={{ fontSize: '3rem' }}>{currentFeature?.icon}</span>
              <h2 style={{ marginTop: '0.5rem' }}>{currentFeature?.label}</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Enter a topic to activate AI {currentFeature?.label}</p>
            </div>

            {!featureContent ? (
              <form onSubmit={runFeatureAction} style={{ maxWidth: '500px', margin: '0 auto' }}>
                {error && <p style={{ color: '#ef4444', marginBottom: '1rem' }}>{error}</p>}
                <div className="input-group">
                  <label>Topic / Concept</label>
                  <input type="text" className="input-field" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Photosynthesis" required />
                </div>
                <div className="input-group">
                  <label>Your Level</label>
                  <select className="input-field" value={level} onChange={(e) => setLevel(e.target.value)}>
                    {levels.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '1rem' }} disabled={featureLoading}>
                  {featureLoading ? 'AI is processing...' : `Generate ${currentFeature?.label} ✨`}
                </button>
              </form>
            ) : (
              <div className="animate-fade-in">
                <div className="markdown-content" style={{ padding: '2rem', background: 'rgba(255,255,255,0.03)', borderRadius: '15px', border: '1px solid var(--glass-border)' }}>
                  <ReactMarkdown
                    components={{
                      code({ children, className }) {
                        const match = /language-(\w+)/.exec(className || '');
                        return match && match[1] === 'mermaid' ? <Mermaid chart={String(children).replace(/\n$/, '')} /> : <code className={className}>{children}</code>;
                      },
                    }}
                  >
                    {featureContent}
                  </ReactMarkdown>
                </div>
                <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => setFeatureContent('')} className="btn btn-outline">
                    Try Another Topic
                  </button>
                  <button type="button" onClick={() => window.print()} className="btn btn-primary">
                    Print / Save as PDF
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
