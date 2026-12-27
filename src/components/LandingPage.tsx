import { useState } from 'react';
import {
  Aperture, Home, Folder, LayoutGrid, Settings, Info, Zap, Crop,
  SlidersHorizontal, Download, ArrowRight, Play, Clock3, Crown,
  Image as ImageIcon, Plus, Github, Activity, Sparkles, ChevronRight,
} from 'lucide-react';

interface Props { onLaunch: () => void; }

const PROJECTS = [
  { name: 'Midnight drive', meta: 'JPG · Recently viewed', style: 'project-car' },
  { name: 'Alpine silence', meta: 'Landscape · Sample', style: 'project-mountain' },
  { name: 'City at dusk', meta: 'Urban · Sample', style: 'project-city' },
  { name: 'Soft details', meta: 'Nature · Sample', style: 'project-flower' },
];

export default function LandingPage({ onLaunch }: Props) {
  const [activePage, setActivePage] = useState('Home');
  const nav = [
    { label: 'Home', icon: Home }, { label: 'Projects', icon: Folder },
    { label: 'Templates', icon: LayoutGrid }, { label: 'Settings', icon: Settings },
    { label: 'About', icon: Info },
  ];

  return (
    <div className="dashboard-shell h-full overflow-y-auto bg-[#090b0e] text-white">
      <aside className="dashboard-sidebar">
        <div className="brand-mark"><Aperture size={25} strokeWidth={2.5} /></div>
        <nav className="dashboard-nav">
          {nav.map(({ label, icon: Icon }) => (
            <button key={label} onClick={() => setActivePage(label)}
              className={`dashboard-nav-item ${activePage === label ? 'active' : ''}`}>
              <Icon size={18} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="system-status"><span className="status-dot" /> <span>All Systems Online</span><Activity size={16} /></div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="flex items-center gap-2"><Aperture className="text-emerald-400" size={25}/><span className="font-semibold tracking-tight">PhotoEdit <span className="text-emerald-400">Studio</span></span></div>
          <div className="flex items-center gap-2"><button className="icon-action" aria-label="Settings" onClick={() => setActivePage('Settings')}><Settings size={19}/></button><button className="primary-button" onClick={onLaunch}><Play size={15} fill="currentColor"/> Open Editor</button></div>
        </header>

        <div className="dashboard-content">
          <section className="welcome-hero">
            <div className="hero-copy">
              <p className="eyebrow">WELCOME TO PHOTOEDIT STUDIO</p>
              <h1>Edit. Enhance. <span>Create.</span></h1>
              <p className="hero-description">A powerful, modern photo editor for creators,<br className="hidden sm:block"/> designed with simplicity in mind.</p>
              <div className="hero-actions"><button className="primary-button large" onClick={onLaunch}><Play size={16} fill="currentColor"/> Open Editor</button><button className="secondary-button" onClick={() => setActivePage('Projects')}>View Projects <ArrowRight size={16}/></button></div>
            </div>
            <div className="hero-landscape" aria-hidden="true">
              <svg viewBox="0 0 760 420" preserveAspectRatio="xMidYMid slice">
                <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#101a25"/><stop offset="1" stopColor="#26343b"/></linearGradient><linearGradient id="peak" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#65747b"/><stop offset=".5" stopColor="#202c32"/><stop offset="1" stopColor="#090d10"/></linearGradient></defs>
                <rect width="760" height="420" fill="url(#sky)"/><circle cx="560" cy="80" r="35" fill="#dce1dc" opacity=".48"/><path d="M0 310 160 185 245 258 390 95 530 260 630 165 760 295V420H0Z" fill="#1a282d"/><path d="m180 420 210-325 90 128 50-52 230 249Z" fill="url(#peak)"/><path d="m390 95 45 70-47-20-40 45Z" fill="#aeb8b6" opacity=".5"/><path d="M0 355 155 290 280 355 390 260 520 360 670 285 760 345V420H0Z" fill="#0b1114"/><path d="M0 390 220 350 340 390 500 330 760 390V420H0Z" fill="#070a0c"/>
              </svg>
              <div className="hero-image-shade"/>
            </div>
          </section>

          <section className="dashboard-widgets">
            <div className="quick-panel">
              <div className="panel-heading"><h2><Zap size={17} className="text-emerald-400" fill="currentColor"/> Quick Actions</h2></div>
              <div className="quick-actions">
                <button onClick={onLaunch}><Crop size={21}/><span>Crop<br/>Image</span></button>
                <button onClick={onLaunch}><Sparkles size={21}/><span>Apply<br/>Filters</span></button>
                <button onClick={onLaunch}><SlidersHorizontal size={21}/><span>Adjust<br/>Colors</span></button>
                <button onClick={onLaunch}><Download size={21}/><span>Export<br/>Image</span></button>
              </div>
              <div className="recent-heading"><h3><Clock3 size={16}/> Recent Projects</h3><button onClick={() => setActivePage('Projects')}>View All <ArrowRight size={14}/></button></div>
              <div className="mini-projects">{PROJECTS.slice(0,4).map(p => <button key={p.name} title={p.name} onClick={onLaunch} className={`project-thumb ${p.style}`}/>)}</div>
            </div>
            <div className="pro-panel">
              <div className="pro-art"><Crown size={39} strokeWidth={1.3}/></div>
              <h2>Pro Features</h2><p>Unlock advanced tools and premium filters.</p>
              <button onClick={() => setActivePage('About')}>Explore <ArrowRight size={15}/></button>
            </div>
          </section>

          <section className="project-library">
            <div className="library-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h2>{activePage === 'Home' ? 'Recent Projects' : activePage}</h2></div><button onClick={onLaunch} className="new-project"><Plus size={16}/> New Project</button></div>
            <div className="project-grid">{PROJECTS.map(p => <button key={p.name} onClick={onLaunch} className="library-project"><div className={`library-project-image ${p.style}`}><span><ImageIcon size={18}/></span></div><div><strong>{p.name}</strong><small>{p.meta}</small></div></button>)}</div>
          </section>
          <footer className="dashboard-footer"><span>© {new Date().getFullYear()} PhotoEdit Studio</span><a href="https://github.com/abhyudayasingh127-ctrl/PhotoEditor" target="_blank" rel="noreferrer"><Github size={14}/> Open source</a><span>Made for creators <span className="text-emerald-400">●</span></span></footer>
        </div>
      </main>
    </div>
  );
}
