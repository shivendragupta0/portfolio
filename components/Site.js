'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Background from './Background';
import { TechIcon, SocialIcon, ProjectIcon } from './Icons';
import { ArrowUpRight, Mail, Download, Send, Phone, MapPin, Copy, Check, Code2, Award, Layers, Menu, X, Eye, ExternalLink, Quote, Sparkles, Briefcase, GraduationCap, FileText } from 'lucide-react';
import { Splash, Particles, ScrollProgress, CursorGlow, usePointerEffects, useReveal, useScrollProgressVar, Counter, SplitText, reducedMotion } from './Effects';

const NAV = [
  ['home', 'Home'],
  ['about', 'About'],
  ['experience', 'Experience'],
  ['portfolio', 'Portfolio'],
  ['contact', 'Contact'],
];

function useTyping(words) {
  const [text, setText] = useState('');
  useEffect(() => {
    if (!words?.length) return;
    let w = 0, i = 0, deleting = false, timer;
    const tick = () => {
      const word = words[w % words.length];
      i += deleting ? -1 : 1;
      setText(word.slice(0, i));
      let delay = deleting ? 45 : 90;
      if (!deleting && i === word.length) { deleting = true; delay = 1600; }
      else if (deleting && i === 0) { deleting = false; w++; delay = 300; }
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, 400);
    return () => clearTimeout(timer);
  }, [words]);
  return text;
}

function useActiveSection() {
  const [active, setActive] = useState('home');
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
    }, { rootMargin: '-45% 0px -50% 0px' });
    NAV.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return active;
}

function CodeWindow({ profile }) {
  const [shown, setShown] = useState(0);
  const lines = [
    ['k', 'class '], ['t', 'Developer'], ['p', ' extends '], ['t', 'Model'], ['p', ' {'], ['br'],
    ['p', '  protected '], ['v', '$name'], ['p', ' = '], ['s', `'${profile.name}'`], ['p', ';'], ['br'],
    ['p', '  protected '], ['v', '$stack'], ['p', ' = ['], ['s', "'Laravel'"], ['p', ', '], ['s', "'Vue.js'"], ['p', ', '], ['s', "'Filament'"], ['p', '];'], ['br'],
    ['p', '  public function '], ['f', 'build'], ['p', '() {'], ['br'],
    ['p', '    return '], ['v', '$this'], ['p', '->'], ['f', 'ship'], ['p', '('], ['s', "'scalable apps'"], ['p', ');'], ['br'],
    ['p', '  }'], ['br'], ['p', '}'],
  ];
  const total = lines.reduce((n, [c, t]) => n + (c === 'br' ? 1 : t.length), 0);
  useEffect(() => {
    if (reducedMotion()) { setShown(total); return; }
    let n = 0, timer;
    const tick = () => {
      n += 1; setShown(n);
      if (n < total) timer = setTimeout(tick, 22);
    };
    timer = setTimeout(tick, 900);
    return () => clearTimeout(timer);
  }, [total]);
  let left = shown;
  const parts = [];
  lines.forEach(([c, t], i) => {
    if (left <= 0) return;
    if (c === 'br') { parts.push('\n'); left -= 1; return; }
    parts.push(<span key={i} className={`c-${c}`}>{t.slice(0, left)}</span>);
    left -= t.length;
  });
  return (
    <div className="code-window" data-tilt>
      <div className="glare" />
      <div className="code-bar"><i /><i /><i /><span>Developer.php</span></div>
      <pre>{parts}<span className="cursor">|</span></pre>
      <div className="orbit o1">Laravel</div>
      <div className="orbit o2">Vue.js</div>
      <div className="orbit o3">Gen AI</div>
    </div>
  );
}

// Posts to app/api/contact/route.js, which emails the message with Nodemailer.
function ContactForm({ email }) {
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [error, setError] = useState('');
  // Hide the success message a few seconds after the mail is sent.
  useEffect(() => {
    if (status !== 'sent') return;
    const timer = setTimeout(() => setStatus('idle'), 5000);
    return () => clearTimeout(timer);
  }, [status]);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not send your message.');
      form.reset();
      setStatus('sent');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }
  return (
    <form className="card form" onSubmit={submit}>
      <h3>Get in touch</h3>
      <input name="name" placeholder="Your name" required maxLength={100} />
      <input name="email" type="email" placeholder="Your email" required maxLength={200} />
      <textarea name="message" placeholder="Your message" rows={5} required maxLength={3000} />
      {/* Honeypot for spam bots: hidden from people and screen readers. */}
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
      <button className="btn primary full" data-magnetic disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send message'} <Send size={16} />
      </button>
      {status === 'sent' && <p className="form-msg ok">Thanks! Your message was sent. I&apos;ll get back to you soon.</p>}
      {status === 'error' && <p className="form-msg err">{error} You can also email me at {email}.</p>}
    </form>
  );
}

export default function Site({ content }) {
  const { profile, about, experience, projects, certificates, skills, education, contact } = content;
  const typed = useTyping(profile.typingWords);
  const active = useActiveSection();
  const [tab, setTab] = useState('projects');
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState('');
  const timeline = useRef(null);
  useReveal(tab);
  usePointerEffects();
  useScrollProgressVar(timeline);
  const tabs = [['projects', <Code2 key="p" size={20} />, 'Projects'], ['certificates', <Award key="c" size={20} />, 'Certificates'], ['stack', <Layers key="s" size={20} />, 'Tech Stack']];
  const tabIndex = tabs.findIndex(([k]) => k === tab);
  const allSkills = skills.flatMap((g) => g.items);

  const copy = (v) => { navigator.clipboard?.writeText(v); setCopied(v); setTimeout(() => setCopied(''), 1500); };

  return (
    <>
      <Splash name={profile.name} />
      <Background />
      <Particles />
      <ScrollProgress />
      <CursorGlow />
      <nav className="nav">
        <div className="wrap nav-in">
          <a href="#home" className="logo">{profile.shortName}</a>
          <button className="burger" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <X size={22} /> : <Menu size={22} />}</button>
          <div className={`nav-links ${menu ? 'open' : ''}`}>
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className={active === id ? 'active' : ''} onClick={() => setMenu(false)}>{label}</a>
            ))}
          </div>
        </div>
      </nav>

      <main>
        <section id="home" className="wrap hero">
          <div className="hero-text">
            <span className="badge fade-up"><Sparkles size={14} /> {profile.badge}</span>
            <h1>
              <SplitText text={profile.titleLine1} className="white" delay={0.2} />
              <SplitText text={profile.titleLine2} className="grad" delay={0.2 + profile.titleLine1.length * 0.045} />
            </h1>
            <p className="typing fade-up d2">{typed}<span className="caret" /></p>
            <p className="muted fade-up d3">{profile.intro}</p>
            <div className="chips">{profile.heroTags.map((t, i) => <span key={t} className="chip pop-in" style={{ animationDelay: `${0.7 + i * 0.08}s` }}><TechIcon name={t} />{t}</span>)}</div>
            <div className="btn-row fade-up d4">
              <a href="#portfolio" className="btn primary" data-magnetic>Projects <ArrowUpRight size={16} /></a>
              <a href="#contact" className="btn" data-magnetic>Contact <Mail size={16} /></a>
              {profile.resumeUrl && <a href={profile.resumeUrl} className="btn" data-magnetic download>Resume <Download size={16} /></a>}
            </div>
            <div className="socials fade-up d4">
              {profile.socials.map((s) => (
                <a key={s.label} href={s.url} target="_blank" rel="noreferrer" aria-label={s.label} data-magnetic><SocialIcon name={s.label} /></a>
              ))}
            </div>
          </div>
          <div className="hero-art zoom-in"><CodeWindow profile={profile} /></div>
        </section>

        <section id="about" className="wrap section">
          <h2 className="section-title reveal">{about.heading}</h2>
          <p className="section-sub reveal">Transforming ideas into scalable web applications</p>
          <div className="about-grid">
            <div className="reveal from-left">
              <h3 className="hello">Hello, I&apos;m <span className="grad">{profile.name}</span></h3>
              <p className="muted lead">{about.text}</p>
              <blockquote className="quote"><Quote size={18} className="q-icon" />{about.quote}</blockquote>
              <div className="btn-row">
                {profile.resumeUrl && <a href={profile.resumeUrl} className="btn primary" data-magnetic download><FileText size={16} /> Download CV</a>}
                <a href="#portfolio" className="btn" data-magnetic><Code2 size={16} /> View Projects</a>
              </div>
            </div>
            <div className="avatar-wrap reveal from-right">
              <div className="avatar-ring" /><div className="avatar">
                {profile.photo ? <img src={profile.photo} alt={profile.name} /> : <span>{profile.name.split(' ').map((w) => w[0]).join('')}</span>}
              </div>
            </div>
          </div>
          <div className="stats">
            {about.stats.map((s, i) => (
              <div key={s.label} className="card stat reveal" data-tilt style={{ '--d': i }}>
                <div className="glare" />
                <b className="grad"><Counter value={s.value} /></b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="experience" className="wrap section">
          <h2 className="section-title reveal">Experience</h2>
          <p className="section-sub reveal">My journey so far</p>
          <div className="timeline" ref={timeline}>
            {experience.map((job, i) => (
              <div key={job.role + job.period} className={`t-item reveal ${i % 2 ? 'from-right' : 'from-left'}`}>
                <div className="t-dot"><Briefcase size={12} /></div>
                <div className="card t-card">
                  <div className="t-head">
                    <div><h3>{job.role}</h3><p className="muted">{job.company} · {job.location}</p></div>
                    <span className="period">{job.period}</span>
                  </div>
                  <ul>{job.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                  <div className="chips small">{job.tags.map((t) => <span key={t} className="chip"><TechIcon name={t} size={13} />{t}</span>)}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="edu">
            {education.map((e, i) => (
              <div key={e.degree} className="card edu-card reveal" data-tilt style={{ '--d': i }}>
                <div className="glare" />
                <div className="edu-top"><span className="edu-icon"><GraduationCap size={20} /></span><span className="period">{e.period}</span></div>
                <h3>{e.degree}</h3>
                <p className="muted">{e.school}</p>
                <p className="score">{e.score}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="portfolio" className="wrap section">
          <h2 className="section-title reveal">Portfolio Showcase</h2>
          <p className="section-sub reveal">Projects, certifications and the tools I work with</p>
          <div className="tabs card reveal" style={{ '--i': tabIndex }}>
            <span className="tab-pill" aria-hidden="true" />
            {tabs.map(([k, ic, label]) => (
              <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><i>{ic}</i>{label}</button>
            ))}
          </div>

          {tab === 'projects' && (
            <div className="grid3 tab-panel" key="projects">
              {projects.map((p, n) => (
                <article key={p.slug} className="card project pop" data-tilt style={{ animationDelay: `${n * 90}ms` }}>
                  <div className="glare" />
                  <div className="thumb-wrap">
                    {p.image ? <img src={p.image} alt={p.title} loading="lazy" /> : <div className="thumb"><ProjectIcon name={p.icon} /><span>{p.title}</span></div>}
                  </div>
                  <h3>{p.title}</h3>
                  <p className="muted">{p.description}</p>
                  <div className="chips small">{p.tech.slice(0, 4).map((t) => <span key={t} className="chip"><TechIcon name={t} size={13} />{t}</span>)}</div>
                  <div className="p-links">
                    {p.liveUrl || p.codeUrl ? <a href={p.liveUrl || p.codeUrl} target="_blank" rel="noreferrer">Live demo <ExternalLink size={14} /></a> : <span className="muted">Private project</span>}
                    <Link href={`/project/${p.slug}`} className="details">Details <ArrowUpRight size={14} /></Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {tab === 'certificates' && (
            <div className="grid3 certs tab-panel" key="certs">
              {certificates.map((c, n) => (
                <div key={c.title} className="card cert pop" data-tilt style={{ animationDelay: `${n * 90}ms` }}>
                  <div className="glare" />
                  {c.image ? (
                    <a className="cert-img" href={c.url || c.image} target="_blank" rel="noreferrer">
                      <img src={c.image} alt={`${c.title} certificate`} loading="lazy" />
                      <span className="cert-view"><Eye size={18} /> View</span>
                    </a>
                  ) : <div className="cert-icon"><Award size={30} /></div>}
                  <div className="cert-body">
                    <span className="cert-issuer"><TechIcon name={c.issuer} size={14} />{c.issuer}</span>
                    <h3>{c.title}</h3>
                    {c.date && <p className="muted">{c.date}</p>}
                    {c.credentialId && <p className="muted small">Credential ID {c.credentialId}</p>}
                    {c.url && <a href={c.url} target="_blank" rel="noreferrer">View certificate <ExternalLink size={14} /></a>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'stack' && (
            <div className="tab-panel" key="stack">
              <div className="marquee" aria-hidden="true">
                {[0, 1].map((row) => (
                  <div key={row} className={`marquee-track ${row ? 'reverse' : ''}`}>
                    {[...allSkills, ...allSkills].map((s, i) => <span key={i} className="chip"><TechIcon name={s} size={18} />{s}</span>)}
                  </div>
                ))}
              </div>
            <div className="stack">
              {skills.map((g, n) => (
                <div key={g.group} className="card stack-group pop" style={{ animationDelay: `${n * 70}ms` }}>
                  <h3>{g.group}</h3>
                  <div className="chips">{g.items.map((s) => <span key={s} className="chip glow"><TechIcon name={s} />{s}</span>)}</div>
                </div>
              ))}
            </div>
            </div>
          )}
        </section>

        <section id="contact" className="wrap section">
          <h2 className="section-title reveal">{contact.heading}</h2>
          <p className="section-sub reveal">{contact.text}</p>
          <div className="contact-grid">
            <div className="reveal from-left">
              <ContactForm email={profile.email} />
            </div>
            <div className="card contact-info reveal from-right">
              <h3>Contact details</h3>
              <button className="info-row" onClick={() => copy(profile.email)}><i><Mail size={18} /></i><b>{profile.email}</b><em>{copied === profile.email ? <Check size={16} /> : <Copy size={16} />}</em></button>
              <button className="info-row" onClick={() => copy(profile.phone)}><i><Phone size={18} /></i><b>{profile.phone}</b><em>{copied === profile.phone ? <Check size={16} /> : <Copy size={16} />}</em></button>
              <div className="info-row static"><i><MapPin size={18} /></i><b>{profile.location}</b></div>
              <h3 className="sub">Connect with me</h3>
              <div className="connect">
                {profile.socials.map((s) => (
                  <a key={s.label} href={s.url} target="_blank" rel="noreferrer"><SocialIcon name={s.label} /><span>{s.label}</span></a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">© {new Date().getFullYear()} {profile.name}. All rights reserved.</footer>
    </>
  );
}
