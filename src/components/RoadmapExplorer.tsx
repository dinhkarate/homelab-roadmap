import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock3,
  Download,
  ExternalLink,
  GitFork,
  Layers3,
  LockKeyhole,
  Network,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type { RoadmapNode, RoadmapPhase } from '../data/roadmap';

const STORAGE_KEY = 'homelab-roadmap-progress-v1';

const typeLabels: Record<RoadmapNode['type'], string> = {
  core: 'Core',
  choice: 'Choose',
  project: 'Project',
  validation: 'Check',
  warning: 'Safety',
  advanced: 'Advanced',
};

const typeIcons = {
  core: Circle,
  choice: GitFork,
  project: Layers3,
  validation: ShieldCheck,
  warning: AlertTriangle,
  advanced: LockKeyhole,
};

interface Props {
  phases: RoadmapPhase[];
  nodes: RoadmapNode[];
  basePath?: string;
}

function readStoredProgress() {
  if (typeof window === 'undefined') return new Set<string>();
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return new Set<string>(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set<string>();
  }
}

function nodeFromLocation(nodes: RoadmapNode[]) {
  if (typeof window === 'undefined') return null;
  const id = new URLSearchParams(window.location.search).get('node');
  return nodes.find((node) => node.id === id) ?? null;
}

export default function RoadmapExplorer({ phases, nodes, basePath = '' }: Props) {
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<RoadmapNode | null>(null);
  const [compactView, setCompactView] = useState(false);
  const [storageReady, setStorageReady] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const nodeIndex = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);
  const progress = Math.round((completed.size / nodes.length) * 100);

  useEffect(() => {
    setCompleted(readStoredProgress());
    setSelected(nodeFromLocation(nodes));
    setStorageReady(true);
  }, [nodes]);

  useEffect(() => {
    if (storageReady) window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
  }, [completed, storageReady]);

  useEffect(() => {
    const onPopState = () => setSelected(nodeFromLocation(nodes));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [nodes]);

  useEffect(() => {
    document.body.style.overflow = selected ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [selected]);

  function openNode(node: RoadmapNode) {
    setSelected(node);
    const url = new URL(window.location.href);
    url.searchParams.set('node', node.id);
    window.history.pushState({}, '', url);
  }

  function closeNode() {
    setSelected(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('node');
    window.history.pushState({}, '', url);
  }

  function toggleComplete(id: string) {
    setCompleted((current) => {
      const next = new Set(current);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function exportProgress() {
    const payload = {
      format: 'homelab-roadmap-progress',
      version: 1,
      exportedAt: new Date().toISOString(),
      completed: [...completed],
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'homelab-roadmap-progress.json';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importProgress(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const ids = Array.isArray(data.completed) ? data.completed.filter((id: unknown) => typeof id === 'string' && nodeIndex.has(id)) : [];
      setCompleted(new Set(ids));
    } catch {
      window.alert('This progress file is not valid.');
    } finally {
      event.target.value = '';
    }
  }

  return (
    <div className="roadmap-app">
      <section className="roadmap-toolbar" aria-label="Roadmap progress and tools">
        <div className="toolbar-inner">
          <div className="progress-copy">
            <span className="progress-number">{progress}%</span>
            <div>
              <strong>{completed.size} of {nodes.length} steps</strong>
              <span>Your progress stays on this device.</span>
            </div>
          </div>
          <div className="progress-track" aria-label={`${progress}% complete`}>
            <span style={{ width: `${progress}%` }} />
          </div>
          <div className="toolbar-actions">
            <button className="utility-button view-toggle" type="button" onClick={() => setCompactView((value) => !value)}>
              <Network size={16} aria-hidden="true" /> {compactView ? 'Full view' : 'Focus view'}
            </button>
            <button className="utility-button" type="button" onClick={exportProgress}><Download size={16} aria-hidden="true" /> Export</button>
            <button className="utility-button" type="button" onClick={() => fileInput.current?.click()}><Upload size={16} aria-hidden="true" /> Import</button>
            <input ref={fileInput} className="visually-hidden" type="file" accept="application/json" onChange={importProgress} />
            {completed.size > 0 && <button className="utility-button reset-button" type="button" onClick={() => setCompleted(new Set())}><RotateCcw size={16} aria-hidden="true" /> Reset</button>}
          </div>
        </div>
      </section>

      <div className={compactView ? 'phases compact' : 'phases'}>
        {phases.map((phase, phaseIndex) => {
          const phaseNodes = nodes.filter((node) => node.phase === phase.id);
          return (
            <section className={`roadmap-phase ${phase.tone === 'dark' ? 'phase-dark' : 'phase-light'}`} key={phase.id} id={phase.id}>
              <div className="phase-heading">
                <p className="phase-eyebrow">{phase.eyebrow}</p>
                <h2>{phase.title}</h2>
                <p>{phase.summary}</p>
              </div>
              <div className="path" role="list">
                {phaseNodes.map((node, index) => {
                  const Icon = typeIcons[node.type];
                  const done = completed.has(node.id);
                  const prerequisitesDone = (node.prerequisites ?? []).every((id) => completed.has(id));
                  const available = !node.prerequisites?.length || prerequisitesDone;
                  return (
                    <article className={`roadmap-node node-${node.type} ${done ? 'is-complete' : ''} ${available ? '' : 'is-locked'}`} role="listitem" key={node.id}>
                      {(index > 0 || phaseIndex > 0) && <span className="path-line" aria-hidden="true" />}
                      <button className="node-main" type="button" onClick={() => openNode(node)} aria-label={`Open ${node.title}`}>
                        <span className="node-icon"><Icon size={18} strokeWidth={1.8} aria-hidden="true" /></span>
                        <span className="node-copy">
                          <span className="node-meta"><span>{typeLabels[node.type]}</span><span><Clock3 size={13} aria-hidden="true" /> {node.time}</span></span>
                          <strong>{node.title}</strong>
                          {!compactView && <span className="node-summary">{node.summary}</span>}
                        </span>
                        <ChevronDown className="node-chevron" size={18} aria-hidden="true" />
                      </button>
                      <button className="complete-toggle" type="button" aria-label={done ? `Mark ${node.title} incomplete` : `Mark ${node.title} complete`} aria-pressed={done} onClick={() => toggleComplete(node.id)}>
                        {done ? <Check size={17} strokeWidth={2.4} aria-hidden="true" /> : <Circle size={17} strokeWidth={1.6} aria-hidden="true" />}
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {selected && (
        <div className="drawer-layer" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) closeNode(); }}>
          <aside className="node-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
            <header className="drawer-header">
              <span className={`drawer-type node-${selected.type}`}>{typeLabels[selected.type]}</span>
              <button className="close-button" type="button" onClick={closeNode} aria-label="Close details"><X size={21} aria-hidden="true" /></button>
            </header>
            <div className="drawer-body">
              <h2 id="drawer-title">{selected.title}</h2>
              <p className="drawer-summary">{selected.summary}</p>
              <div className="drawer-facts">
                <span><Clock3 size={16} aria-hidden="true" /> {selected.time}</span>
                <span>{completed.has(selected.id) ? <CheckCircle2 size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />} {completed.has(selected.id) ? 'Completed' : 'Not complete'}</span>
              </div>

              {selected.warning && <div className="warning-box"><AlertTriangle size={20} aria-hidden="true" /><p>{selected.warning}</p></div>}

              {selected.prerequisites?.length ? <section className="drawer-section">
                <h3>Before this</h3>
                <div className="prerequisite-list">{selected.prerequisites.map((id) => { const item = nodeIndex.get(id); return item ? <button type="button" key={id} onClick={() => openNode(item)}>{completed.has(id) ? <CheckCircle2 size={16} /> : <Circle size={16} />}{item.title}</button> : null; })}</div>
              </section> : null}

              <section className="drawer-section">
                <h3>What you will have</h3>
                <ul>{selected.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul>
              </section>

              {selected.alternatives?.length ? <section className="drawer-section">
                <h3>Valid choices</h3>
                <div className="choice-list">{selected.alternatives.map((alternative) => <span key={alternative}>{alternative}</span>)}</div>
              </section> : null}

              <section className="drawer-section definition">
                <h3>Definition of done</h3>
                <ul>{selected.done.map((item) => <li key={item}><Check size={16} aria-hidden="true" /> <span>{item}</span></li>)}</ul>
              </section>

              {selected.resources?.length ? <section className="drawer-section">
                <h3>Selected resources</h3>
                <div className="resource-list">{selected.resources.map((resource) => <a href={resource.url} target="_blank" rel="ugc noopener noreferrer" key={resource.url}>{resource.label}<ExternalLink size={15} aria-hidden="true" /></a>)}</div>
              </section> : null}
            </div>
            <footer className="drawer-footer">
              <button className={completed.has(selected.id) ? 'button button-pearl' : 'button button-primary'} type="button" onClick={() => toggleComplete(selected.id)}>
                {completed.has(selected.id) ? 'Mark incomplete' : 'Mark as complete'}
              </button>
              <a className="suggest-link" href={`${basePath}/contribute?topic=${selected.id}`}>Suggest an edit <ExternalLink size={14} aria-hidden="true" /></a>
            </footer>
          </aside>
        </div>
      )}

      <style>{`
        .roadmap-app { background: #fff; }
        .roadmap-toolbar { position: sticky; top: 52px; z-index: 30; background: rgba(255,255,255,.9); backdrop-filter: saturate(180%) blur(20px); border-bottom: 1px solid rgba(0,0,0,.08); }
        .toolbar-inner { width: min(calc(100% - 40px), 1180px); min-height: 76px; margin: auto; display: grid; grid-template-columns: auto minmax(160px, 1fr) auto; align-items: center; gap: 28px; }
        .progress-copy { display: flex; align-items: center; gap: 12px; white-space: nowrap; }
        .progress-copy div { display: flex; flex-direction: column; }
        .progress-copy strong { font-size: 14px; line-height: 1.2; }
        .progress-copy span:not(.progress-number) { color: #6e6e73; font-size: 12px; }
        .progress-number { min-width: 50px; font-size: 24px; font-weight: 600; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
        .progress-track { height: 5px; overflow: hidden; border-radius: 999px; background: #e8e8ed; }
        .progress-track span { display: block; height: 100%; border-radius: inherit; background: #0066cc; transition: width 240ms ease; }
        .toolbar-actions { display: flex; gap: 6px; }
        .utility-button { min-height: 36px; display: inline-flex; align-items: center; gap: 6px; padding: 7px 11px; border: 0; border-radius: 8px; color: #333; background: transparent; cursor: pointer; font-size: 13px; }
        .utility-button:hover { background: #f5f5f7; }
        .reset-button { color: #b42318; }
        .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
        .roadmap-phase { padding: 96px 20px 112px; }
        .phase-light { color: #1d1d1f; background: #fff; }
        .phase-light:nth-child(odd) { background: #f5f5f7; }
        .phase-dark { color: #fff; background: #272729; }
        .phase-dark:nth-child(4n) { background: #2a2a2c; }
        .phase-heading { width: min(100%, 780px); margin: 0 auto 68px; text-align: center; }
        .phase-eyebrow { margin: 0 0 12px; color: #6e6e73; font-size: 14px; font-weight: 600; }
        .phase-dark .phase-eyebrow { color: #ccc; }
        .phase-heading h2 { margin: 0; font-family: "SF Pro Display", system-ui, sans-serif; font-size: clamp(34px, 4vw, 52px); line-height: 1.06; letter-spacing: -.04em; }
        .phase-heading > p:last-child { max-width: 680px; margin: 18px auto 0; color: #6e6e73; font-size: 21px; line-height: 1.35; }
        .phase-dark .phase-heading > p:last-child { color: #ccc; }
        .path { width: min(100%, 680px); margin: auto; display: grid; gap: 18px; }
        .roadmap-node { position: relative; display: grid; grid-template-columns: minmax(0,1fr) 52px; border: 1px solid rgba(0,0,0,.11); border-radius: 18px; background: #fff; color: #1d1d1f; }
        .phase-dark .roadmap-node { border-color: rgba(255,255,255,.14); background: #fff; }
        .roadmap-node.is-locked:not(.node-warning) { opacity: .74; }
        .path-line { position: absolute; z-index: 0; top: -19px; left: 36px; width: 1px; height: 19px; background: #b7b7bd; }
        .node-main { position: relative; z-index: 1; min-width: 0; display: grid; grid-template-columns: 44px minmax(0,1fr) 24px; gap: 14px; align-items: center; padding: 20px 16px 20px 20px; border: 0; border-radius: 18px 0 0 18px; color: inherit; background: transparent; text-align: left; cursor: pointer; }
        .node-main:hover { background: #fafafc; }
        .node-icon { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; color: #0066cc; background: #eef6ff; }
        .node-project .node-icon { color: #248a3d; background: #edf8ef; }
        .node-validation .node-icon { color: #0066cc; background: #eaf3ff; }
        .node-warning .node-icon { color: #b25000; background: #fff3e8; }
        .node-advanced .node-icon { color: #6e6e73; background: #f0f0f2; }
        .node-copy { min-width: 0; display: flex; flex-direction: column; }
        .node-copy strong { font-size: 19px; line-height: 1.2; letter-spacing: -.025em; }
        .node-meta { display: flex; align-items: center; gap: 10px; margin-bottom: 5px; color: #6e6e73; font-size: 12px; line-height: 1.2; }
        .node-meta span { display: inline-flex; align-items: center; gap: 4px; }
        .node-summary { margin-top: 7px; color: #6e6e73; font-size: 14px; line-height: 1.4; }
        .node-chevron { transform: rotate(-90deg); color: #86868b; }
        .complete-toggle { position: relative; z-index: 2; display: grid; place-items: center; border: 0; border-left: 1px solid rgba(0,0,0,.08); border-radius: 0 18px 18px 0; color: #86868b; background: transparent; cursor: pointer; }
        .complete-toggle:hover { color: #0066cc; background: #fafafc; }
        .is-complete { border-color: rgba(36,138,61,.35); }
        .is-complete .complete-toggle { color: #fff; background: #248a3d; }
        .is-complete .node-icon { color: #248a3d; background: #edf8ef; }
        .compact .roadmap-phase { padding-block: 64px; }
        .compact .phase-heading { margin-bottom: 36px; }
        .compact .path { gap: 10px; }
        .compact .node-main { padding-block: 12px; }
        .compact .node-icon { width: 38px; height: 38px; }
        .compact .roadmap-node { grid-template-columns: minmax(0,1fr) 46px; }
        .drawer-layer { position: fixed; z-index: 100; inset: 0; display: flex; justify-content: flex-end; background: rgba(0,0,0,.38); }
        .node-drawer { width: min(100%, 560px); height: 100%; display: flex; flex-direction: column; color: #1d1d1f; background: #fff; animation: drawer-in 220ms ease-out; }
        @keyframes drawer-in { from { transform: translateX(32px); opacity: .5; } }
        .drawer-header { min-height: 70px; display: flex; align-items: center; justify-content: space-between; padding: 16px 24px; border-bottom: 1px solid #e5e5e7; }
        .drawer-type { padding: 6px 10px; border-radius: 999px; color: #0066cc; background: #eef6ff; font-size: 12px; font-weight: 600; }
        .drawer-type.node-warning { color: #8a3c00; background: #fff3e8; }
        .drawer-type.node-project { color: #19692d; background: #edf8ef; }
        .close-button { width: 44px; height: 44px; display: grid; place-items: center; border: 0; border-radius: 50%; color: #333; background: rgba(210,210,215,.64); cursor: pointer; }
        .drawer-body { flex: 1; overflow: auto; padding: 38px 32px 48px; }
        .drawer-body h2 { margin: 0; font-family: "SF Pro Display", system-ui, sans-serif; font-size: clamp(34px, 7vw, 48px); line-height: 1.04; letter-spacing: -.04em; }
        .drawer-summary { margin: 18px 0 0; color: #6e6e73; font-size: 19px; line-height: 1.45; }
        .drawer-facts { display: flex; flex-wrap: wrap; gap: 18px; margin-top: 24px; color: #555; font-size: 14px; }
        .drawer-facts span { display: inline-flex; align-items: center; gap: 6px; }
        .warning-box { display: flex; gap: 12px; margin-top: 30px; padding: 18px; border-radius: 11px; color: #6f3100; background: #fff3e8; }
        .warning-box svg { flex: 0 0 auto; margin-top: 2px; }
        .warning-box p { margin: 0; }
        .drawer-section { margin-top: 38px; }
        .drawer-section h3 { margin: 0 0 12px; font-size: 17px; }
        .drawer-section ul { margin: 0; padding-left: 22px; }
        .drawer-section li + li { margin-top: 8px; }
        .definition { padding: 22px; border-radius: 18px; background: #f5f5f7; }
        .definition ul { padding: 0; list-style: none; }
        .definition li { display: flex; gap: 9px; }
        .definition li svg { flex: 0 0 auto; margin-top: 4px; color: #248a3d; }
        .choice-list { display: flex; flex-wrap: wrap; gap: 8px; }
        .choice-list span { padding: 9px 13px; border: 1px solid #d2d2d7; border-radius: 999px; font-size: 14px; }
        .prerequisite-list, .resource-list { display: grid; gap: 8px; }
        .prerequisite-list button, .resource-list a { min-height: 44px; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 13px; border: 1px solid #d2d2d7; border-radius: 11px; color: #1d1d1f; background: #fff; text-align: left; cursor: pointer; }
        .prerequisite-list button { justify-content: flex-start; }
        .resource-list a:hover { text-decoration: none; border-color: #0066cc; }
        .drawer-footer { padding: 16px 24px 20px; display: flex; align-items: center; justify-content: space-between; gap: 16px; border-top: 1px solid #e5e5e7; background: rgba(255,255,255,.92); backdrop-filter: blur(20px); }
        .suggest-link { display: inline-flex; align-items: center; gap: 5px; font-size: 14px; }
        @media (max-width: 960px) {
          .toolbar-inner { grid-template-columns: auto 1fr; padding-block: 12px; }
          .progress-track { order: 3; grid-column: 1 / -1; }
          .toolbar-actions { justify-self: end; }
          .view-toggle, .reset-button { display: none; }
        }
        @media (max-width: 640px) {
          .roadmap-toolbar { top: 52px; }
          .toolbar-inner { width: calc(100% - 32px); min-height: 70px; gap: 12px; }
          .progress-copy span:not(.progress-number) { display: none; }
          .utility-button { width: 38px; padding: 0; justify-content: center; font-size: 0; }
          .roadmap-phase { padding: 68px 16px 80px; }
          .phase-heading { margin-bottom: 42px; text-align: left; }
          .phase-heading > p:last-child { font-size: 18px; }
          .path { gap: 12px; }
          .roadmap-node { grid-template-columns: minmax(0,1fr) 48px; border-radius: 14px; }
          .node-main { grid-template-columns: 38px minmax(0,1fr); padding: 15px 12px; border-radius: 14px 0 0 14px; }
          .node-icon { width: 38px; height: 38px; }
          .node-chevron, .node-summary { display: none; }
          .node-copy strong { font-size: 17px; }
          .complete-toggle { border-radius: 0 14px 14px 0; }
          .node-drawer { width: 100%; }
          .drawer-body { padding: 30px 22px 40px; }
          .drawer-footer { align-items: stretch; flex-direction: column; }
          .drawer-footer .button { width: 100%; }
          .suggest-link { justify-content: center; min-height: 36px; }
        }
      `}</style>
    </div>
  );
}
