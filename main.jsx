import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import flagsmith from '@flagsmith/flagsmith';
import {
  ArrowDownRight, ArrowRight, Bookmark, Check, ChevronDown, CircleHelp,
  Clock3, Code2, ExternalLink, Filter, Github, Leaf, Menu, Search, Sparkles,
  WandSparkles, X
} from 'lucide-react';
import './styles.css';

const FLAG = 'first_contribution_onboarding';
const EVENT = 'issue_shortlisted';
const realMode = import.meta.env.VITE_EXPERIMENT_MODE === '1' && Boolean(import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_KEY);

const topics = [
  { id: 'react', label: 'React', color: 'blue', icon: '⚛' },
  { id: 'python', label: 'Python', color: 'gold', icon: '⌘' },
  { id: 'docs', label: 'Docs & writing', color: 'rose', icon: '✳' },
];

const starterIssues = [
  { repo: 'vercel / next.js', title: 'Browse open “good first issue” tasks', label: 'good first issue', topic: 'react', color: '#e9e4fa', icon: '▲', link: 'https://github.com/vercel/next.js/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22' },
  { repo: 'pallets / flask', title: 'Browse open “good first issue” tasks', label: 'good first issue', topic: 'python', color: '#e2efe1', icon: '◈', link: 'https://github.com/pallets/flask/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22' },
  { repo: 'freeCodeCamp / curriculum', title: 'Browse open beginner-friendly tasks', label: 'good first issue', topic: 'docs', color: '#f7e8d8', icon: '◉', link: 'https://github.com/freeCodeCamp/freeCodeCamp/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22' },
  { repo: 'storybookjs / storybook', title: 'Browse open “good first issue” tasks', label: 'good first issue', topic: 'react', color: '#f4e1eb', icon: '✿', link: 'https://github.com/storybookjs/storybook/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22' },
  { repo: 'psf / requests', title: 'Browse open “good first issue” tasks', label: 'good first issue', topic: 'python', color: '#e1edf2', icon: '↗', link: 'https://github.com/psf/requests/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22' },
  { repo: 'public-apis / public-apis', title: 'Browse open beginner-friendly tasks', label: 'good first issue', topic: 'docs', color: '#f4eddc', icon: '✳', link: 'https://github.com/public-apis/public-apis/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22' },
];
const reposByTopic = { react: 'vercel/next.js', python: 'pallets/flask', docs: 'freeCodeCamp/freeCodeCamp' };

function makeIdentity() {
  let id = localStorage.getItem('first-issue-id');
  if (!id) {
    id = `visitor-${crypto.randomUUID()}`;
    localStorage.setItem('first-issue-id', id);
  }
  return id;
}

function App() {
  const [variant, setVariant] = useState('guided');
  const [flagReady, setFlagReady] = useState(!realMode);
  const [flagError, setFlagError] = useState(false);
  const [topic, setTopic] = useState('react');
  const [contribution, setContribution] = useState('Improve documentation');
  const [timeBudget, setTimeBudget] = useState('About an hour');
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('first-issue-saved') || '[]'));
  const [savedItems, setSavedItems] = useState(() => JSON.parse(localStorage.getItem('first-issue-saved-items') || '[]'));
  const [showSaved, setShowSaved] = useState(false);
  const [search, setSearch] = useState('');
  const [guideStep, setGuideStep] = useState(0);
  const [showExperiment, setShowExperiment] = useState(false);
  const [liveIssues, setLiveIssues] = useState([]);
  const [liveIssueState, setLiveIssueState] = useState('loading');

  useEffect(() => {
    if (!realMode) return;
    let mounted = true;
    (async () => {
      try {
        await flagsmith.init({
          environmentID: import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_KEY,
          enableEvents: true,
          cacheFlags: true,
          defaultFlags: { [FLAG]: { enabled: true, value: 'guided' } },
        });
        const identity = makeIdentity();
        await flagsmith.identify(identity);
        const assignment = flagsmith.getExperimentFlag(FLAG);
        if (mounted) {
          setVariant(assignment?.value === 'browse' ? 'browse' : 'guided');
          setFlagReady(true);
        }
      } catch (error) {
        console.error('Flagsmith experiment could not start:', error);
        if (mounted) { setFlagError(true); setFlagReady(true); }
      }
    })();
    const flush = () => { flagsmith.flushEvents().catch(() => {}); };
    window.addEventListener('pagehide', flush);
    return () => { mounted = false; window.removeEventListener('pagehide', flush); flush(); };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const repo = reposByTopic[topic];
    const query = `is:issue is:open label:"good first issue" repo:${repo}`;
    fetch(`https://api.github.com/search/issues?q=${encodeURIComponent(query)}&sort=updated&order=desc&per_page=12`, { headers: { Accept: 'application/vnd.github+json' } })
      .then(response => { if (!response.ok) throw new Error(`GitHub returned ${response.status}`); return response.json(); })
      .then(data => {
        if (cancelled) return;
        const items = (data.items || []).map((item, index) => {
          const path = new URL(item.repository_url).pathname.split('/').slice(-2).join(' / ');
          const logo = starterIssues.find(sample => sample.repo.toLowerCase() === path.toLowerCase());
          return { repo: path, title: item.title, label: item.labels?.find(label => label.name.toLowerCase().includes('good first'))?.name || 'good first issue', topic, color: logo?.color || ['#e5e9f2', '#e8eddc', '#f1e6e8'][index % 3], icon: logo?.icon || '✳', link: item.html_url, comments: item.comments, number: item.number, isLive: true };
        });
        setLiveIssues(items);
        setLiveIssueState(items.length ? 'live' : 'empty');
      }).catch(() => { if (!cancelled) { setLiveIssues([]); setLiveIssueState('sample'); } });
    return () => { cancelled = true; };
  }, [topic]);

  const filtered = useMemo(() => {
    const source = liveIssueState === 'live' ? liveIssues : starterIssues.filter(issue => issue.topic === topic);
    return source.filter(issue => `${issue.title} ${issue.repo} ${issue.label}`.toLowerCase().includes(search.toLowerCase()));
  }, [liveIssueState, liveIssues, topic, search]);

  function saveIssue(issue) {
    if (saved.includes(issue.repo + issue.title)) return;
    const key = issue.repo + issue.title;
    const next = [...saved, key];
    const nextItems = [...savedItems, { key, repo: issue.repo, title: issue.title, link: issue.link }];
    setSaved(next);
    setSavedItems(nextItems);
    localStorage.setItem('first-issue-saved', JSON.stringify(next));
    localStorage.setItem('first-issue-saved-items', JSON.stringify(nextItems));
    if (realMode && !flagError) flagsmith.trackEvent(EVENT);
  }

  function choosePreview(next) {
    if (!realMode) setVariant(next);
    setShowExperiment(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const heading = variant === 'guided' ? 'A good first issue is closer than you think' : 'Find an issue that fits you';

  return (
    <div className="page-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="First Issue home"><span className="brand-mark"><span></span><span></span><span></span><span></span></span><span>first<span className="brand-light">issue</span></span></a>
        <nav className="topnav"><a href="#how-it-works">How it works</a><a href="#issues">Explore issues</a><button className="experiment-link" onClick={() => setShowExperiment(true)}><span className="live-dot"></span> The experiment <ArrowDownRight size={14}/></button></nav>
        <div className="top-actions"><button className="saved-button" onClick={() => setShowSaved(true)}><Bookmark size={15}/><span>Shortlist</span><b>{saved.length}</b></button><a className="github-top" href="https://github.com/yadavsidd/first-issue-flagsmith" target="_blank" rel="noreferrer"><Github size={15}/><span>GitHub repo</span></a><button className="mobile-menu" aria-label="Open menu"><Menu size={20}/></button></div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line"></span> A FRIENDLIER WAY INTO OPEN SOURCE</div>
            <h1>{heading}<span className="period">.</span></h1>
            <p className="hero-lede">You don’t need a perfect portfolio. You need a first step that feels like <em>yours.</em></p>
            <div className="hero-ctas"><a className="button-primary" href="#issues">Find my first issue <ArrowRight size={16}/></a><button className="button-quiet" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}><span className="play-icon">▶</span> See how it works</button></div>
            <div className="hero-note"><span className="note-icon"><Leaf size={14}/></span><span>Curated starting points.<br/><b>Real projects. A gentler first step.</b></span><span className="note-divider"/><span className="avatar-stack"><i>Y</i><i>A</i><i>M</i></span><span className="note-small">Built for the<br/>next contributor</span></div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div>
            <div className="art-sticker sticker-top"><Sparkles size={14}/> good things start small</div>
            <div className="art-paper"><div className="paper-top"><span>FIELD NOTES / 001</span><span>OPEN SOURCE</span></div><div className="paper-scribble"><span>start</span><span>somewhere.</span></div><div className="paper-path"><span className="path-dot"></span><span className="path-dash"></span><span className="path-dot"></span><span className="path-dash"></span><span className="path-dot"></span><ArrowRight size={16}/></div><div className="paper-footer"><span>curiosity → contribution</span><span>✳</span></div><div className="paper-tape"></div></div>
            <div className="art-sticker sticker-bottom"><span className="sticker-star">✳</span> your first PR<br/>is closer than it feels</div>
            <span className="art-spark spark-a">✳</span><span className="art-spark spark-b">✦</span><span className="art-spark spark-c">✳</span>
          </div>
        </section>

        <section className="trust-strip"><div><span className="strip-number">01</span><span>Choose a language<br/><b>you already know</b></span></div><span className="strip-arrow">→</span><div><span className="strip-number">02</span><span>Find a real issue<br/><b>with room to grow</b></span></div><span className="strip-arrow">→</span><div><span className="strip-number">03</span><span>Make your first<br/><b>meaningful contribution</b></span></div><div className="strip-side"><span className="strip-spark">✳</span> Small steps count.</div></section>

        <section className="discovery-section" id="issues">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"></span> YOUR NEXT OPEN SOURCE STORY</div><h2>{variant === 'guided' ? 'Let’s find your starting point.' : 'Pick a path that feels right.'}</h2><p>Thoughtful starter searches across communities you already know.</p></div><button className="text-link" onClick={() => setShowExperiment(true)}>Why these two experiences? <ArrowRight size={14}/></button></div>
          {!flagReady && <div className="assignment-wait"><span className="spinner"/> Finding your experience…</div>}
          <div className={`discovery-layout ${variant === 'browse' ? 'browse-layout' : ''}`}>
            {variant === 'guided' ? (
              <aside className="guide-card" id="how-it-works">
                <div className="guide-header"><span className="guide-kicker"><WandSparkles size={14}/> YOUR STARTER PATH</span><span className="step-count">0{guideStep + 1} <i>/ 03</i></span></div>
                <h3>{guideStep === 0 ? 'What have you been curious to try?' : guideStep === 1 ? 'Choose what you’d enjoy contributing to.' : 'Start small. Go at your pace.'}</h3>
                <p className="guide-help">{guideStep === 0 ? 'Pick a familiar corner of the internet.' : guideStep === 1 ? 'Every contribution type is a real contribution.' : 'A small win can open the door to a bigger one.'}</p>
                {guideStep === 0 ? <div className="topic-options">{topics.map(t => <button key={t.id} onClick={() => setTopic(t.id)} className={`topic-option ${topic === t.id ? 'selected' : ''}`}><span className={`topic-icon ${t.color}`}>{t.icon}</span><span>{t.label}</span>{topic === t.id && <Check size={15} className="topic-check"/>}</button>)}</div> : <div className="choice-cards">{(guideStep === 1 ? ['Fix a small bug', 'Improve documentation', 'Add a helpful example'] : ['Under 30 minutes', 'About an hour', 'I have a free afternoon']).map((label, i) => { const selected = guideStep === 1 ? contribution === label : timeBudget === label; return <button className={`choice-card ${selected ? 'choice-selected' : ''}`} key={label} onClick={() => guideStep === 1 ? setContribution(label) : setTimeBudget(label)}><span className="choice-radio">{selected && <i/>}</span>{label}<ArrowRight size={13}/></button>; })}</div>}
                <div className="guide-bottom"><div className="step-dots"><i className={guideStep >= 0 ? 'active' : ''}/><i className={guideStep >= 1 ? 'active' : ''}/><i className={guideStep >= 2 ? 'active' : ''}/></div><button className="guide-next" onClick={() => guideStep < 2 ? setGuideStep(guideStep + 1) : (document.getElementById('issue-results')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), setGuideStep(0))}>{guideStep === 0 ? 'Continue' : guideStep === 1 ? 'One more step' : 'Browse matching issues'} <ArrowRight size={15}/></button></div>
                <div className="guide-note"><CircleHelp size={14}/> No wrong answers. You can change this anytime.</div>
              </aside>
            ) : (
              <aside className="filter-card" id="how-it-works"><div className="filter-head"><span><Filter size={14}/> FIND YOUR FIT</span><span className="filter-count">03 FILTERS</span></div><label className="search-label" htmlFor="issue-search">Search issues</label><div className="search-box"><Search size={15}/><input id="issue-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Try ‘documentation’"/><kbd>⌘ K</kbd></div><label className="search-label">Language or interest</label><div className="topic-options compact">{topics.map(t => <button key={t.id} onClick={() => setTopic(t.id)} className={`topic-option ${topic === t.id ? 'selected' : ''}`}><span className={`topic-icon ${t.color}`}>{t.icon}</span><span>{t.label}</span>{topic === t.id && <Check size={15} className="topic-check"/>}</button>)}</div><div className="filter-foot"><span><span className="live-dot"></span> Updated starter searches</span><button onClick={() => setSearch('')}>Clear filters</button></div></aside>
            )}
            <div className="issue-area">
              <div className="issue-toolbar"><div><span className="results-count">{liveIssueState === 'live' ? 'LIVE OPEN ISSUES' : liveIssueState === 'loading' ? 'FINDING LIVE ISSUES' : 'STARTER SEARCHES'} <b>· {liveIssueState === 'loading' ? '…' : String(filtered.length).padStart(2, '0')}</b></span><span className="results-sub">{liveIssueState === 'live' ? 'Open issues pulled from GitHub right now' : 'An easy way into a real project'}</span></div><span className="sort-button">Updated recently <ChevronDown size={14}/></span></div>
              <div className="issue-list" id="issue-results">{filtered.length ? filtered.map((issue, i) => <IssueCard key={`${issue.repo}-${issue.title}`} issue={issue} saved={saved.includes(issue.repo + issue.title)} onSave={saveIssue} index={i}/>) : <div className="empty-state">No matches for that search. Try another word, or clear your filters.</div>}</div>
              <div className="issue-footer"><span><span className="curated-dot"></span>{liveIssueState === 'live' ? 'Live from GitHub · always confirm issue fit before starting' : 'Search shortcuts shown · live issue lookup unavailable'}</span><a href="https://github.com/topics/good-first-issue" target="_blank" rel="noreferrer">Explore all communities <ArrowRight size={13}/></a></div>
            </div>
          </div>
        </section>

        <section className="closing-note"><span className="closing-star">✳</span><div><span className="eyebrow">A LITTLE REMINDER</span><p>You don’t have to know everything to <em>begin.</em></p></div><span className="closing-doodle">— onward, one small step at a time</span></section>
      </main>
      <footer className="footer"><a className="brand footer-brand" href="#top"><span className="brand-mark"><span></span><span></span><span></span><span></span></span><span>first<span className="brand-light">issue</span></span></a><span>Made for the next person who almost didn’t start.</span><span className="footer-right">A Flagsmith experiment <span className="live-dot"></span></span></footer>

      {showExperiment && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowExperiment(false)}><section className="experiment-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={() => setShowExperiment(false)} aria-label="Close"><X size={18}/></button><div className="modal-kicker"><span className="live-dot"></span> THE QUESTION WE’RE TESTING</div><h2 id="modal-title">What makes the first step feel possible?</h2><p>We’re comparing two ways to find a first contribution. Does a short, guided path help more new contributors shortlist an issue, or does a search-first browse experience work better?</p><div className="experiment-hypothesis"><span>HYPOTHESIS</span><b>A guided route will increase first issue shortlists.</b></div><div className="experiment-measure"><div><span>PRIMARY METRIC</span><b><Bookmark size={14}/> Issue shortlisted</b></div><div><span>WHAT CHANGES</span><b><Code2 size={14}/> Onboarding layout only</b></div></div><div className="modal-foot"><span>{realMode ? flagError ? 'Flagsmith unavailable · showing default experience' : 'Serving your assigned experience with Flagsmith' : 'Local preview · no Flagsmith events are being sent'}</span>{!realMode && <div className="preview-switch"><button onClick={() => choosePreview('guided')} className={variant === 'guided' ? 'active' : ''}>Guided</button><button onClick={() => choosePreview('browse')} className={variant === 'browse' ? 'active' : ''}>Browse</button></div>}</div></section></div>}
      {showSaved && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowSaved(false)}><section className="saved-modal" role="dialog" aria-modal="true"><button className="modal-close" onClick={() => setShowSaved(false)} aria-label="Close"><X size={18}/></button><div className="modal-kicker"><Bookmark size={14}/> YOUR FIRST ISSUE SHORTLIST</div><h2>Keep the spark.</h2><p>Your shortlist stays on this device. Choose an issue to reopen it on GitHub.</p>{savedItems.length ? <div className="saved-items">{savedItems.map(issue => <a key={issue.key} href={issue.link} target="_blank" rel="noreferrer"><span>{issue.repo}</span>{issue.title}<ExternalLink size={14}/></a>)}</div> : <div className="saved-empty"><span>✳</span><b>A first contribution starts with a possibility.</b><span>Save an issue to keep it close.</span></div>}<button className="button-primary saved-done" onClick={() => setShowSaved(false)}>Back to exploring <ArrowRight size={15}/></button></section></div>}
      <div className="mode-chip" title={realMode ? 'Flagsmith Experimentation enabled' : 'Local preview mode'}><span className={realMode && !flagError ? 'live-dot' : 'preview-dot'}></span>{realMode && !flagError ? `FLAGSMITH · ${variant === 'guided' ? 'GUIDED' : 'BROWSE'}` : 'PREVIEW MODE'}</div>
    </div>
  );
}

function IssueCard({ issue, saved, onSave, index }) {
  return <article className="issue-card" style={{ '--delay': `${index * 70}ms` }}><div className="repo-mark" style={{ background: issue.color }}>{issue.icon}</div><div className="issue-copy"><div className="repo-name"><span>{issue.repo}</span><span className="repo-sep">·</span>{issue.isLive && <span className="repo-stars">#{issue.number} · {issue.comments} comments</span>}<span className="issue-tag">{issue.label}</span></div><a className="issue-title" href={issue.link} target="_blank" rel="noreferrer">{issue.title}<ExternalLink size={13}/></a><div className="issue-meta"><span><Clock3 size={12}/>{issue.isLive ? 'Open on GitHub' : 'Live search'}</span><span className="fit-pill"><span></span> beginner label</span></div></div><button className={`save-issue ${saved ? 'is-saved' : ''}`} onClick={() => onSave(issue)} aria-label={saved ? 'Issue saved' : 'Shortlist this issue'} title={saved ? 'Shortlisted' : 'Shortlist this issue'}>{saved ? <Check size={16}/> : <Bookmark size={16}/>}<span>{saved ? 'Saved' : 'Save'}</span></button></article>;
}

createRoot(document.getElementById('root')).render(<App/>);
