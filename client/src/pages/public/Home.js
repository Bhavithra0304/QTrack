import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Home.css';

const features = [
  { icon: '🎫', title: 'Digital Token Generation', desc: 'Issue queue tokens instantly online — no physical presence required until it\'s your turn.' },
  { icon: '📡', title: 'Real-Time Queue Tracking', desc: 'Monitor live queue position with Socket.IO-powered instant updates across all devices.' },
  { icon: '⏱️', title: 'Intelligent ETA Prediction', desc: 'Dynamic wait-time calculation based on active counters, service time, and queue depth.' },
  { icon: '🚨', title: 'Priority Queue Engine', desc: 'Emergency, VIP, and Normal tiers with automatic priority-based queue reordering.' },
  { icon: '🖥️', title: 'Multi-Counter Distribution', desc: 'Intelligent load balancing across multiple service counters for maximum throughput.' },
  { icon: '📈', title: 'Executive Analytics', desc: 'Comprehensive dashboards with hourly traffic, department performance, and efficiency KPIs.' },
];

const industries = [
  '🏥 Hospitals', '🏦 Banks', '🏛️ Government', '🔧 Service Centers', '💈 Salons', '🎓 Colleges'
];

const steps = [
  { num: '01', title: 'Register & Sign In', desc: 'Create your account in under 60 seconds' },
  { num: '02', title: 'Select Service', desc: 'Choose your organization and department' },
  { num: '03', title: 'Get Your Token', desc: 'Receive a unique digital queue token' },
  { num: '04', title: 'Track & Arrive', desc: 'Monitor live and arrive just in time' },
];

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <span className="hero-eyebrow-dot" />
            Enterprise Queue Intelligence Platform
          </div>
          <h1>
            Eliminate Waiting Lines with <span className="highlight">Smart Queue Management</span>
          </h1>
          <p>
            A real-time digital queue platform that helps organizations reduce congestion,
            improve service efficiency, and deliver a superior customer experience across every industry.
          </p>
          <div className="hero-actions">
            {user ? (
              <Link to={user.role === 'admin' ? '/admin' : user.role === 'staff' ? '/staff' : '/dashboard'} className="btn-primary">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn-primary">Get Started Free →</Link>
                <Link to="/login" className="btn-secondary">Sign In</Link>
              </>
            )}
          </div>
          <div className="hero-trust">
            <div className="trust-avatars">
              {['A','B','C','D'].map(l => <div key={l} className="trust-avatar">{l}</div>)}
            </div>
            <span>Trusted by 500+ organizations worldwide</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="queue-demo-wrap">
            <div className="queue-demo-glow" />
            <div className="queue-demo">
              <div className="demo-header">
                <span className="demo-header-title">Live Queue — Cardiology</span>
                <span className="demo-live"><span className="demo-live-dot" />Live</span>
              </div>
              <div className="demo-token active">
                <span>A101</span>
                <div className="demo-token-right">
                  <span className="demo-serving-badge">Now Serving</span>
                  <span>Counter 2</span>
                </div>
              </div>
              {[['A102','2 min'],['A103','4 min'],['A104','6 min']].map(([t,e]) => (
                <div key={t} className="demo-token">
                  <span>{t}</span>
                  <div className="demo-token-right"><span>{e} wait</span></div>
                </div>
              ))}
              <div className="hero-stats">
                <div className="hero-stat"><div className="hero-stat-val">3</div><div className="hero-stat-label">Waiting</div></div>
                <div className="hero-stat"><div className="hero-stat-val">2</div><div className="hero-stat-label">Counters</div></div>
                <div className="hero-stat"><div className="hero-stat-val">6m</div><div className="hero-stat-label">Max ETA</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Industries */}
      <section className="industries">
        <div className="section-eyebrow">Industries Served</div>
        <h2>Built for Every Sector</h2>
        <p className="section-sub">One platform, infinite use cases — from healthcare to government services.</p>
        <div className="industry-grid">
          {industries.map(ind => <div key={ind} className="industry-chip">{ind}</div>)}
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="section-eyebrow">Platform Capabilities</div>
        <h2>Everything You Need to Run Smarter Queues</h2>
        <p className="section-sub">Enterprise-grade features designed for high-volume, multi-department operations.</p>
        <div className="features-grid">
          {features.map(f => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon-wrap">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="how-it-works">
        <div className="section-eyebrow">Getting Started</div>
        <h2>Up and Running in Minutes</h2>
        <p className="section-sub">A seamless onboarding experience for users, staff, and administrators.</p>
        <div className="steps">
          {steps.map(s => (
            <div key={s.num} className="step">
              <div className="step-num">{s.num}</div>
              <div className="step-title">{s.title}</div>
              <div className="step-text">{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="home-footer">
        <div className="footer-brand">⚡ SmartQueue</div>
        <div className="footer-copy">© 2024 SmartQueue Enterprise · All rights reserved</div>
      </footer>
    </div>
  );
};

export default Home;
