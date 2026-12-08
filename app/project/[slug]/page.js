import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getContent } from '../../../lib/store';
import Background from '../../../components/Background';
import { TechIcon, ProjectIcon } from '../../../components/Icons';
import { ArrowLeft, ExternalLink, CheckCircle2 } from 'lucide-react';

export async function generateStaticParams() {
  const { projects } = await getContent();
  return projects.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { projects, profile } = await getContent();
  const p = projects.find((x) => x.slug === slug);
  return { title: p ? `${p.title} | ${profile.name}` : profile.name };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const { projects } = await getContent();
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <>
      <Background />
      <main className="wrap detail">
        <Link href="/#portfolio" className="back"><ArrowLeft size={16} /> Back to projects</Link>
        <div className="detail-grid">
          <div className="fade-up">
            <p className="eyebrow">{p.subtitle}</p>
            <h1 className="grad-title">{p.title}</h1>
            <p className="muted lead">{p.description}</p>
            <div className="stat-row">
              <div className="stat-box"><b>{p.tech.length}</b><span>Technologies</span></div>
              <div className="stat-box"><b>{p.features.length}</b><span>Key features</span></div>
            </div>
            <div className="btn-row">
              {p.liveUrl && <a className="btn primary" href={p.liveUrl} target="_blank" rel="noreferrer">Live site <ExternalLink size={16} /></a>}
              {p.codeUrl && <a className="btn" href={p.codeUrl} target="_blank" rel="noreferrer">Source code <ExternalLink size={16} /></a>}
            </div>
            <h3 className="sub">Technologies used</h3>
            <div className="chips">{p.tech.map((t) => <span key={t} className="chip"><TechIcon name={t} />{t}</span>)}</div>
          </div>
          <div className="fade-up delay">
            {p.image ? <img className="detail-img" src={p.image} alt={p.title} /> : <div className="detail-img placeholder"><ProjectIcon name={p.icon} size={90} /><span>{p.title}</span></div>}
            <div className="card features">
              <h3>Key features</h3>
              <ul className="check-list">{p.features.map((f) => <li key={f}><CheckCircle2 size={18} />{f}</li>)}</ul>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
