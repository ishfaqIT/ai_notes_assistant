import { useState } from 'react';
import { Link } from 'react-router-dom';

function Landing() {
  const [heroImgOk, setHeroImgOk] = useState(true);

  return (
    <div style={{ width: '100%', overflowX: 'hidden' }}>
      
      {/* 1. Hero Section */}
      <section className="section-hero landing-hero-wrap">
        <div className="container landing-hero-inner" style={{ display: 'flex', alignItems: 'center', gap: '4rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '1.2', minWidth: '320px' }} className="animate-slide-up">
            <div className="landing-badge" aria-label="Free tier available">
              <span aria-hidden>✨</span> Free se shuru · Card ki zaroorat nahi
            </div>
            <h1 className="landing-hero-title">
              Har Imtihaan Mein Aapka Saathi ❤️
            </h1>
            <p style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.5rem)', color: 'var(--text-secondary)', marginBottom: '1rem', maxWidth: '580px', lineHeight: 1.55 }}>
              Smart notes, quizzes, exam mode aur revision — sab ek clean dashboard par, AI tutor jaisa feel.
            </p>
            <p style={{ fontFamily: 'monospace', fontSize: '0.95rem', letterSpacing: '0.04em', color: 'var(--secondary)', marginBottom: '2rem' }}>
              built for focused learners // zero clutter // max retention
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Link to="/register" className="btn btn-primary" style={{ fontSize: '1.1rem', padding: '1rem 2.25rem' }}>
                Free mein sign up
              </Link>
              <Link to="/login" className="btn btn-outline" style={{ fontSize: '1.1rem', padding: '1rem 2.25rem' }}>
                Pehle se account? Login
              </Link>
            </div>
            <div className="landing-trust-pills" aria-label="Highlights">
              <span className="landing-trust-pill">Structured notes</span>
              <span className="landing-trust-pill">PDF export</span>
              <span className="landing-trust-pill">Exam-style quizzes</span>
              <span className="landing-trust-pill">Hinglish friendly</span>
            </div>
          </div>
          <div style={{ flex: '1', minWidth: '300px' }} className="animate-fade-in delay-2 landing-hero-visual landing-float">
            <div className="glass-panel" style={{ padding: '1rem', borderRadius: '24px', overflow: 'hidden' }}>
              {heroImgOk ? (
                <img
                  src="/hero_visual.png"
                  alt="Student studying with AI Assistant"
                  style={{ width: '100%', borderRadius: '16px', display: 'block' }}
                  onError={() => setHeroImgOk(false)}
                />
              ) : (
                <div className="landing-hero-fallback" role="img" aria-label="Study with AI">
                  <span aria-hidden>📚✨</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Problem Section */}
      <section className="section-problem">
        <div className="container">
          <h2 className="section-title">Exam ke time par ye problems hoti hain...</h2>
          <div className="problem-grid">
            <div className="problem-card">
              <span style={{ fontSize: '3rem' }}>😓</span>
              <h3 style={{ marginTop: '1.5rem' }}>Too much syllabus</h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Syllabus khatam hi nahi hota, har roz naya chapter.</p>
            </div>
            <div className="problem-card">
              <span style={{ fontSize: '3rem' }}>🧐</span>
              <h3 style={{ marginTop: '1.5rem' }}>Samajh nahi aata kya important hai</h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Reading everything but remembering nothing important.</p>
            </div>
            <div className="problem-card">
              <span style={{ fontSize: '3rem' }}>😫</span>
              <h3 style={{ marginTop: '1.5rem' }}>Last moment revision stress</h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Panicking before the exam because of messy notes.</p>
            </div>
            <div className="problem-card">
              <span style={{ fontSize: '3rem' }}>⏳</span>
              <h3 style={{ marginTop: '1.5rem' }}>Practice karne ka time nahi</h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Writing practice gets skipped due to time crunch.</p>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '5rem' }}>
            <h3 style={{ fontSize: '2rem', color: 'var(--primary)' }}>Isi liye bana hai ImtihaanSaathi</h3>
          </div>
        </div>
      </section>

      {/* 3. Solution Section */}
      <section className="section-compact bg-accent">
        <div className="container">
          <h2 className="section-title">Your Path to Mastery</h2>
          <p className="section-subtitle">Pura focus sirf padhai par, baaki sab AI sambhaal lega.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem' }}>
            {[
              { icon: '📚', title: 'Smart Notes', text: 'Topic daalo → clear structured notes pao' },
              { icon: '🎯', title: 'Exam Mode', text: 'Important points + expected questions' },
              { icon: '🧠', title: 'Question Prediction', text: 'AI batayega kya aa sakta hai exam mein' },
              { icon: '🧪', title: 'Practice Tests', text: 'Instant quiz + self testing' },
              { icon: '⚡', title: 'Quick Revision', text: 'Last day ke liye short notes' }
            ].map((item, idx) => (
              <div key={idx} className="glass-panel hover-lift" style={{ padding: '2rem', textAlign: 'center' }}>
                <span style={{ fontSize: '2.5rem' }}>{item.icon}</span>
                <h3 style={{ margin: '1rem 0' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="section-compact">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem', marginTop: '4rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', background: 'rgba(255,255,255,0.05)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', border: '1px solid var(--primary)' }}>⌨️</div>
              <h3>1. Enter Topic</h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Type any subject name or syllabus topic.</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', background: 'rgba(255,255,255,0.05)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', border: '1px solid var(--secondary)' }}>⚙️</div>
              <h3>2. Choose Mode</h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Select Notes, Exam Mode, or Quiz.</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', background: 'rgba(255,255,255,0.05)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', border: '1px solid var(--primary)' }}>✨</div>
              <h3>3. Get Results Instantly</h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Download PDF and start learning!</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Emotional Connect Section */}
      <section className="section-story bg-accent">
        <div className="container story-content">
          <h2 style={{ fontSize: '3.5rem', marginBottom: '2rem' }}>Aap akelay nahi ho...</h2>
          <p style={{ fontSize: '1.4rem', color: 'var(--text-secondary)', lineHeight: '1.8' }}>
            Har student stress feel karta hai. Har exam important hota hai. <br />
            Par stress ko apni kamzori mat bano. <br />
            <strong style={{ color: 'var(--text-primary)' }}>ImtihaanSaathi har step par aapke saath hai.</strong>
          </p>
        </div>
      </section>

      {/* 6. Demo / Preview Section */}
      <section className="section-compact">
        <div className="container">
          <h2 className="section-title">Dekho kaise kaam karta hai</h2>
          <p className="section-subtitle">Clean layout, readable headings, turant use</p>
          <div className="glass-panel landing-demo-split" style={{ padding: 'clamp(1.5rem, 4vw, 3rem)', marginTop: '2rem' }}>
            <div className="markdown-content" style={{ padding: '2rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px' }}>
              <h2 style={{ background: 'none', WebkitTextFillColor: 'var(--secondary)', border: 'none', padding: 0 }}>Quantum Physics Notes</h2>
              <p>Education Level: Undergraduate</p>
              <hr style={{ opacity: 0.1, margin: '1rem 0' }} />
              <h3>Introduction</h3>
              <p>Quantum mechanics is a fundamental theory in physics that provides a description of the physical properties of nature at the scale of atoms and subatomic particles.</p>
              <ul>
                <li>Wave-particle duality</li>
                <li>The Uncertainty Principle</li>
                <li>Quantum Superposition</li>
              </ul>
            </div>
            <div>
              <h3>Generated in <span style={{ color: 'var(--primary)' }}>2.4 seconds</span></h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: '1rem', lineHeight: '1.6' }}>Our engine maps syllabus topics directly to high-yield educational structures, saving you hours of manual formatting.</p>
              <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                <span className="btn btn-outline" style={{ cursor: 'default' }}>Quiz Ready ✅</span>
                <span className="btn btn-outline" style={{ cursor: 'default' }}>PDF Formatted ✅</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Social Proof Section */}
      <section className="section-compact" style={{ background: 'rgba(255,255,255,0.02)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <p className="section-subtitle" style={{ marginBottom: '2rem' }}>
            Students jo chahte hain zyada smart, kam stress
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', margin: 0, background: 'linear-gradient(to right, var(--primary), var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>500+</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Happy learners</p>
            </div>
            <div style={{ width: '1px', height: '48px', background: 'var(--glass-border)', alignSelf: 'center' }} className="landing-stat-divider" aria-hidden />
            <div>
              <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', margin: 0, color: 'var(--secondary)' }}>4.9/5</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Average vibe check</p>
            </div>
            <div style={{ width: '1px', height: '48px', background: 'var(--glass-border)', alignSelf: 'center' }} className="landing-stat-divider" aria-hidden />
            <div>
              <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', margin: 0, color: 'var(--primary)' }}>24/7</h2>
              <p style={{ color: 'var(--text-secondary)' }}>AI when you need it</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7b. Testimonials */}
      <section className="section-compact bg-accent">
        <div className="container">
          <h2 className="section-title">Students jaisa experience</h2>
          <p className="section-subtitle">Yeh illustrative stories hain — aapki padhai ke scenes se milti-julti</p>
          <div className="landing-testimonial-grid">
            {[
              { initials: 'AK', name: 'Ayesha K.', role: 'Class 12, PCB', quote: 'Pehle notes scattered the. Ab ek topic daala aur poora structure mil gaya — revision fast ho gayi.' },
              { initials: 'RV', name: 'Rohan V.', role: 'B.Tech 2nd year', quote: 'Exam mode ne bataya kya important hai. Quiz se weak chapters pakad liye without extra coaching fees.' },
              { initials: 'SP', name: 'Sara P.', role: 'Competitive prep', quote: 'Last week panic kam hai kyunki quick revision cards se sab recall ho jata hai. Feels like a study buddy.' },
            ].map((t) => (
              <div key={t.initials} className="landing-testimonial-card">
                <p className="landing-quote">&ldquo;{t.quote}&rdquo;</p>
                <div className="landing-quote-author">
                  <div className="landing-avatar" aria-hidden>{t.initials}</div>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{t.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '1.75rem', maxWidth: '520px', marginLeft: 'auto', marginRight: 'auto' }}>
            Names / quotes are sample personas — typical ways students use the product, not paid endorsements.
          </p>
        </div>
      </section>

      {/* 8. Pricing Section */}
      <section className="section-compact">
        <div className="container">
          <h2 className="section-title">Simple Pricing</h2>
          <div className="pricing-grid">
            <div className="glass-panel pricing-card">
              <h3>Free Plan</h3>
              <h2 style={{ fontSize: '2.5rem' }}>₹0 <span style={{ fontSize: '1rem', fontWeight: 400 }}>/ month</span></h2>
              <ul style={{ textAlign: 'left', listStyle: 'none', color: 'var(--text-secondary)', lineHeight: '2' }}>
                <li>✅ 5 Smart Notes per month</li>
                <li>✅ Basic Quiz access</li>
                <li>✅ Community Support</li>
              </ul>
              <Link to="/register" className="btn btn-outline" style={{ marginTop: 'auto' }}>Get Started</Link>
            </div>
            <div className="glass-panel pricing-card popular">
              <div className="popular-badge">MOST POPULAR</div>
              <h3>Pro Plan</h3>
              <h2 style={{ fontSize: '2.5rem' }}>₹299 <span style={{ fontSize: '1rem', fontWeight: 400 }}>/ month</span></h2>
              <ul style={{ textAlign: 'left', listStyle: 'none', color: 'var(--text-secondary)', lineHeight: '2' }}>
                <li>✅ Unlimited Smart Notes</li>
                <li>✅ Full Exam Mode + Predictions</li>
                <li>✅ Advanced Quiz + Detailed Analysis</li>
                <li>✅ Priority Email Support</li>
              </ul>
              <Link to="/register" className="btn btn-primary" style={{ marginTop: 'auto' }}>Upgrade Now</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="section-compact">
        <div className="container">
          <div className="glass-panel" style={{ padding: '6rem 2rem', textAlign: 'center', background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.15), rgba(168, 85, 247, 0.15))', border: '1px solid var(--primary)' }}>
            <h2 style={{ fontSize: '3.5rem', marginBottom: '1.5rem' }}>Start Your Smart Study Journey Today</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto 3rem', fontSize: '1.3rem' }}>
              Join hundreds of students who are acing their exams without the stress.
            </p>
            <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
              <Link to="/register" className="btn btn-primary" style={{ padding: '1rem 4rem', fontSize: '1.2rem' }}>Get Started Free</Link>
              <Link to="/login" className="btn btn-outline" style={{ padding: '1rem 4rem', fontSize: '1.2rem' }}>Login</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Footer */}
      <footer className="footer-main">
        <div className="container">
          <div className="footer-grid">
            <div>
              <h3 className="navbar-brand" style={{ fontSize: '1.8rem', padding: 0 }}>ImtihanSaathi</h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: '1rem', lineHeight: '1.6' }}>
                Your AI companion for every exam. Making study smarter, faster, and stress-free.
              </p>
            </div>
            <div>
              <h4 style={{ marginBottom: '1.5rem' }}>Product</h4>
              <Link to="/" className="footer-link">Features</Link>
              <Link to="/" className="footer-link">Pricing</Link>
              <Link to="/" className="footer-link">How it works</Link>
            </div>
            <div>
              <h4 style={{ marginBottom: '1.5rem' }}>Company</h4>
              <Link to="/" className="footer-link">About Us</Link>
              <Link to="/" className="footer-link">Contact</Link>
              <Link to="/" className="footer-link">Privacy Policy</Link>
            </div>
            <div>
              <h4 style={{ marginBottom: '1.5rem' }}>Social</h4>
              <Link to="/" className="footer-link">Twitter</Link>
              <Link to="/" className="footer-link">LinkedIn</Link>
              <Link to="/" className="footer-link">Instagram</Link>
            </div>
          </div>
          <div style={{ textAlign: 'center', paddingTop: '3rem', borderTop: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            © 2026 ImtihanSaathi. All rights reserved.
          </div>
        </div>
      </footer>

    </div>
  );
}

export default Landing;
