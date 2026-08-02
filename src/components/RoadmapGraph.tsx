import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock3,
  Download,
  ExternalLink,
  GitFork,
  Layers3,
  LockKeyhole,
  Map as MapIcon,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { RoadmapNode } from '../data/roadmap';
import type { GraphBand, GraphCategory, GraphEdge, GraphPosition } from '../data/graph';

const STORAGE_KEY = 'homelab-roadmap-progress-v1';
const CELL_WIDTH = 210;
const CELL_HEIGHT = 112;
const COL_GAP = 34;
const ROW_GAP = 22;
const CANVAS_PADDING_X = 112;
const CANVAS_PADDING_Y = 86;
const COLUMN_COUNT = 5;

const categoryColors: Record<GraphCategory, { fill: string; border: string; ink: string }> = {
  plan: { fill: '#f2f6ff', border: '#8eb8f0', ink: '#174e8f' },
  platform: { fill: '#f7f1ff', border: '#b89be5', ink: '#67418d' },
  network: { fill: '#eaf8fb', border: '#76bdca', ink: '#166576' },
  storage: { fill: '#fff5df', border: '#e4b75b', ink: '#805c13' },
  delivery: { fill: '#eef8ee', border: '#7ebc82', ink: '#286c31' },
  security: { fill: '#fff0ed', border: '#df9082', ink: '#923e33' },
  reliability: { fill: '#fff8cc', border: '#d8b72f', ink: '#6f5b00' },
  operations: { fill: '#edf2f7', border: '#91a6bc', ink: '#40566d' },
  advanced: { fill: '#f2f2f4', border: '#aaaab1', ink: '#55555b' },
};

const typeLabels: Record<RoadmapNode['type'], string> = {
  core: 'Core', choice: 'Choice', project: 'Project', validation: 'Checkpoint', warning: 'Safety', advanced: 'Advanced',
};
const typeIcons = { core: Circle, choice: GitFork, project: Layers3, validation: ShieldCheck, warning: AlertTriangle, advanced: LockKeyhole };

interface Props {
  nodes: RoadmapNode[];
  positions: GraphPosition[];
  edges: GraphEdge[];
  bands: GraphBand[];
  categoryLabels: Record<GraphCategory, string>;
  basePath?: string;
}

function readStoredProgress() {
  if (typeof window === 'undefined') return new Set<string>();
  try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'); return new Set<string>(Array.isArray(data) ? data : []); }
  catch { return new Set<string>(); }
}

function nodeFromLocation(nodes: RoadmapNode[]) {
  if (typeof window === 'undefined') return null;
  const id = new URLSearchParams(location.search).get('node');
  return nodes.find((node) => node.id === id) ?? null;
}

function getBox(position: GraphPosition) {
  const x = CANVAS_PADDING_X + (position.col - 1) * (CELL_WIDTH + COL_GAP);
  const y = CANVAS_PADDING_Y + (position.row - 1) * (CELL_HEIGHT + ROW_GAP);
  return { x, y, width: position.span ? CELL_WIDTH * position.span + COL_GAP * (position.span - 1) : CELL_WIDTH, height: CELL_HEIGHT };
}

function edgePath(from: GraphPosition, to: GraphPosition) {
  const a = getBox(from); const b = getBox(to);
  const x1 = a.x + a.width / 2; const y1 = a.y + a.height;
  const x2 = b.x + b.width / 2; const y2 = b.y;
  if (Math.abs(x1 - x2) < 3) return `M ${x1} ${y1} L ${x2} ${y2}`;
  const mid = y1 + (y2 - y1) / 2;
  return `M ${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}`;
}

export default function RoadmapGraph({ nodes, positions, edges, bands, categoryLabels, basePath = '' }: Props) {
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<RoadmapNode | null>(null);
  const [storageReady, setStorageReady] = useState(false);
  const [scale, setScale] = useState(1);
  const fileInput = useRef<HTMLInputElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const nodeIndex = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);
  const positionIndex = useMemo(() => new Map(positions.map((position) => [position.id, position])), [positions]);
  const maxRow = Math.max(...positions.map((position) => position.row));
  const canvasWidth = CANVAS_PADDING_X * 2 + COLUMN_COUNT * CELL_WIDTH + (COLUMN_COUNT - 1) * COL_GAP;
  const canvasHeight = CANVAS_PADDING_Y * 2 + maxRow * CELL_HEIGHT + (maxRow - 1) * ROW_GAP;
  const progress = Math.round((completed.size / nodes.length) * 100);

  useEffect(() => { setCompleted(readStoredProgress()); setSelected(nodeFromLocation(nodes)); setStorageReady(true); }, [nodes]);
  useEffect(() => { if (storageReady) localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed])); }, [completed, storageReady]);
  useEffect(() => { const listener = () => setSelected(nodeFromLocation(nodes)); addEventListener('popstate', listener); return () => removeEventListener('popstate', listener); }, [nodes]);
  useEffect(() => { document.body.style.overflow = selected ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [selected]);

  function openNode(node: RoadmapNode) { setSelected(node); const url = new URL(location.href); url.searchParams.set('node', node.id); history.pushState({}, '', url); }
  function closeNode() { setSelected(null); const url = new URL(location.href); url.searchParams.delete('node'); history.pushState({}, '', url); }
  function toggleComplete(id: string) { setCompleted((current) => { const next = new Set(current); next.has(id) ? next.delete(id) : next.add(id); return next; }); }
  function exportProgress() { const blob = new Blob([JSON.stringify({ format: 'homelab-roadmap-progress', version: 1, exportedAt: new Date().toISOString(), completed: [...completed] }, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'homelab-roadmap-progress.json'; anchor.click(); URL.revokeObjectURL(url); }
  async function importProgress(event: React.ChangeEvent<HTMLInputElement>) { const file = event.target.files?.[0]; if (!file) return; try { const data = JSON.parse(await file.text()); setCompleted(new Set((Array.isArray(data.completed) ? data.completed : []).filter((id: unknown) => typeof id === 'string' && nodeIndex.has(id)))); } catch { alert('This progress file is not valid.'); } event.target.value = ''; }
  function focusStart() { viewport.current?.scrollTo({ left: Math.max(0, (canvasWidth * scale - viewport.current.clientWidth) / 2), top: 0, behavior: 'smooth' }); }

  return <div className="graph-app">
    <section className="graph-toolbar" aria-label="Roadmap controls">
      <div className="toolbar-copy"><strong>{progress}% complete</strong><span>{completed.size} of {nodes.length} verified</span></div>
      <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
      <div className="toolbar-controls">
        <button type="button" onClick={() => setScale((value) => Math.max(.7, +(value - .1).toFixed(1)))} aria-label="Zoom out"><ZoomOut size={17}/></button>
        <span className="zoom-value">{Math.round(scale * 100)}%</span>
        <button type="button" onClick={() => setScale((value) => Math.min(1.2, +(value + .1).toFixed(1)))} aria-label="Zoom in"><ZoomIn size={17}/></button>
        <button type="button" onClick={focusStart}><MapIcon size={17}/><span>Center</span></button>
        <button type="button" onClick={exportProgress}><Download size={17}/><span>Export</span></button>
        <button type="button" onClick={() => fileInput.current?.click()}><Upload size={17}/><span>Import</span></button>
        <input ref={fileInput} className="visually-hidden" type="file" accept="application/json" onChange={importProgress}/>
        {completed.size > 0 && <button className="danger-control" type="button" onClick={() => setCompleted(new Set())}><RotateCcw size={17}/><span>Reset</span></button>}
      </div>
    </section>

    <section className="legend-strip">
      <div className="legend-inner">{(Object.keys(categoryLabels) as GraphCategory[]).map((key) => <span key={key}><i style={{ background: categoryColors[key].fill, borderColor: categoryColors[key].border }}/>{categoryLabels[key]}</span>)}</div>
    </section>

    <div className="graph-viewport" ref={viewport}>
      <div className="graph-stage" style={{ width: canvasWidth * scale, height: canvasHeight * scale }}>
        <div className="graph-canvas" style={{ width: canvasWidth, height: canvasHeight, transform: `scale(${scale})` }}>
          <div className="canvas-grid" />
          {bands.map((band) => {
            const y = CANVAS_PADDING_Y + (band.row - 1) * (CELL_HEIGHT + ROW_GAP) - 48;
            return <div className="phase-marker" key={band.phase} style={{ top: y }}><span>{band.label}</span><strong>{band.title}</strong></div>;
          })}
          <svg className="connectors" width={canvasWidth} height={canvasHeight} aria-hidden="true">
            <defs><marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" /></marker></defs>
            {edges.map((edge) => { const from = positionIndex.get(edge.from); const to = positionIndex.get(edge.to); if (!from || !to) return null; return <path key={`${edge.from}-${edge.to}`} d={edgePath(from, to)} className={edge.dashed ? 'edge dashed' : 'edge'} markerEnd="url(#arrow)"/>; })}
          </svg>
          {positions.map((position) => {
            const node = nodeIndex.get(position.id); if (!node) return null;
            const box = getBox(position); const colors = categoryColors[position.category]; const Icon = typeIcons[node.type]; const done = completed.has(node.id);
            const available = !node.prerequisites?.length || node.prerequisites.every((id) => completed.has(id));
            return <article className={`graph-node ${done ? 'is-complete' : ''} ${available ? '' : 'is-pending'} node-${node.type}`} key={node.id} style={{ left: box.x, top: box.y, width: box.width, height: box.height, '--node-fill': colors.fill, '--node-border': colors.border, '--node-ink': colors.ink } as React.CSSProperties}>
              <button className="node-open" type="button" onClick={() => openNode(node)}>
                <span className="node-type"><Icon size={14}/>{typeLabels[node.type]}</span>
                <strong>{node.title}</strong>
                <span className="node-time"><Clock3 size={12}/>{node.time}</span>
                <ChevronRight className="open-arrow" size={17}/>
              </button>
              <button className="node-check" type="button" onClick={() => toggleComplete(node.id)} aria-label={done ? `Mark ${node.title} incomplete` : `Mark ${node.title} complete`} aria-pressed={done}>{done ? <Check size={15}/> : <Circle size={15}/>}</button>
            </article>;
          })}
        </div>
      </div>
    </div>

    <div className="mobile-roadmap">
      {bands.map((band) => <section key={band.phase}><header><span>{band.label}</span><h2>{band.title}</h2></header><div>{positions.filter((position) => nodeIndex.get(position.id)?.phase === band.phase).sort((a,b) => a.row-b.row || a.col-b.col).map((position) => { const node = nodeIndex.get(position.id)!; const colors = categoryColors[position.category]; const done = completed.has(node.id); const Icon = typeIcons[node.type]; return <article className="mobile-node" key={node.id} style={{ '--node-fill': colors.fill, '--node-border': colors.border, '--node-ink': colors.ink } as React.CSSProperties}><button type="button" onClick={() => openNode(node)}><span><Icon size={15}/>{typeLabels[node.type]}</span><strong>{node.title}</strong><small>{node.summary}</small></button><button type="button" className="mobile-check" onClick={() => toggleComplete(node.id)}>{done ? <Check size={16}/> : <Circle size={16}/>}</button></article>; })}</div></section>)}
    </div>

    {selected && <div className="drawer-layer" onMouseDown={(event) => { if (event.currentTarget === event.target) closeNode(); }}><aside className="node-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <header className="drawer-header"><span className={`drawer-type node-${selected.type}`}>{typeLabels[selected.type]}</span><button className="close-button" type="button" onClick={closeNode} aria-label="Close details"><X size={21}/></button></header>
      <div className="drawer-body"><h2 id="drawer-title">{selected.title}</h2><p className="drawer-summary">{selected.summary}</p><div className="drawer-facts"><span><Clock3 size={16}/>{selected.time}</span><span>{completed.has(selected.id) ? <CheckCircle2 size={16}/> : <Circle size={16}/>} {completed.has(selected.id) ? 'Completed' : 'Not complete'}</span></div>
        {selected.warning && <div className="warning-box"><AlertTriangle size={20}/><p>{selected.warning}</p></div>}
        {selected.prerequisites?.length ? <section className="drawer-section"><h3>Before this</h3><div className="prerequisite-list">{selected.prerequisites.map((id) => { const item=nodeIndex.get(id); return item ? <button type="button" key={id} onClick={() => openNode(item)}>{completed.has(id)?<CheckCircle2 size={16}/>:<Circle size={16}/>} {item.title}</button>:null; })}</div></section>:null}
        <section className="drawer-section"><h3>What you will have</h3><ul>{selected.outcomes.map((outcome)=><li key={outcome}>{outcome}</li>)}</ul></section>
        {selected.alternatives?.length ? <section className="drawer-section"><h3>Valid choices</h3><div className="choice-list">{selected.alternatives.map((item)=><span key={item}>{item}</span>)}</div></section>:null}
        <section className="drawer-section definition"><h3>Definition of done</h3><ul>{selected.done.map((item)=><li key={item}><Check size={16}/><span>{item}</span></li>)}</ul></section>
        {selected.resources?.length ? <section className="drawer-section"><h3>Selected resources</h3><div className="resource-list">{selected.resources.map((resource)=><a href={resource.url} target="_blank" rel="ugc noopener noreferrer" key={resource.url}>{resource.label}<ExternalLink size={15}/></a>)}</div></section>:null}
      </div>
      <footer className="drawer-footer"><button className={completed.has(selected.id)?'button button-pearl':'button button-primary'} type="button" onClick={()=>toggleComplete(selected.id)}>{completed.has(selected.id)?'Mark incomplete':'Mark as complete'}</button><a className="suggest-link" href={`${basePath}/contribute?topic=${selected.id}`}>Suggest an edit <ExternalLink size={14}/></a></footer>
    </aside></div>}

    <style>{`
      .graph-app{background:#fff}.graph-toolbar{position:sticky;top:52px;z-index:32;min-height:64px;display:grid;grid-template-columns:auto minmax(140px,1fr) auto;align-items:center;gap:22px;padding:10px max(24px,calc((100vw - 1280px)/2));border-bottom:1px solid #d8d8dc;background:rgba(255,255,255,.92);backdrop-filter:blur(18px)}.toolbar-copy{display:flex;flex-direction:column;white-space:nowrap}.toolbar-copy strong{font-size:14px}.toolbar-copy span{color:#6e6e73;font-size:12px}.progress-track{height:4px;overflow:hidden;border-radius:99px;background:#e8e8ed}.progress-track span{display:block;height:100%;background:#0066cc}.toolbar-controls{display:flex;align-items:center;gap:4px}.toolbar-controls button{min-height:34px;display:inline-flex;align-items:center;gap:5px;padding:6px 9px;border:0;border-radius:7px;color:#3a3a3c;background:transparent;cursor:pointer;font-size:12px}.toolbar-controls button:hover{background:#f2f2f4}.toolbar-controls .danger-control{color:#b42318}.zoom-value{min-width:42px;text-align:center;font-size:12px;font-variant-numeric:tabular-nums}.visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
      .legend-strip{border-bottom:1px solid #e5e5e7;background:#fafafc}.legend-inner{width:min(calc(100% - 40px),1280px);min-height:44px;margin:auto;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 18px;color:#5a5a5f;font-size:11px}.legend-inner span{display:inline-flex;align-items:center;gap:6px}.legend-inner i{width:11px;height:11px;border:1px solid;border-radius:3px}
      .graph-viewport{height:min(78vh,930px);min-height:680px;overflow:auto;overscroll-behavior:contain;background:#fbfbfd}.graph-stage{position:relative;margin:0 auto}.graph-canvas{position:absolute;left:0;top:0;transform-origin:top left}.canvas-grid{position:absolute;inset:0;background-image:radial-gradient(#d8d8dc .7px,transparent .7px);background-size:18px 18px;opacity:.55}.phase-marker{position:absolute;left:20px;width:78px;display:flex;flex-direction:column;gap:3px;color:#6e6e73}.phase-marker span{font-size:11px;font-weight:700;color:#0066cc}.phase-marker strong{font-size:12px;line-height:1.2}.connectors{position:absolute;inset:0;overflow:visible}.edge{fill:none;stroke:#5795d2;stroke-width:2;vector-effect:non-scaling-stroke}.edge.dashed{stroke:#9a9aa1;stroke-dasharray:7 6}.connectors marker path{fill:#5795d2}
      .graph-node{position:absolute;z-index:2;border:1px solid var(--node-border);border-radius:9px;color:#1d1d1f;background:var(--node-fill);transition:transform 140ms ease,opacity 140ms ease}.graph-node:hover{z-index:4;transform:translateY(-2px)}.graph-node.is-pending{opacity:.72}.graph-node.is-complete{box-shadow:inset 0 0 0 2px #248a3d}.node-open{width:100%;height:100%;display:flex;flex-direction:column;align-items:flex-start;padding:14px 36px 13px 15px;border:0;border-radius:9px;color:inherit;background:transparent;text-align:left;cursor:pointer}.node-type{display:inline-flex;align-items:center;gap:5px;color:var(--node-ink);font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.035em}.node-open strong{max-width:100%;margin:auto 0;font-size:15px;line-height:1.16;letter-spacing:-.02em}.node-time{display:inline-flex;align-items:center;gap:4px;color:#68686d;font-size:10px}.open-arrow{position:absolute;right:12px;top:calc(50% - 8px);color:var(--node-ink)}.node-check{position:absolute;z-index:3;right:-9px;top:-9px;width:28px;height:28px;display:grid;place-items:center;border:1px solid var(--node-border);border-radius:50%;color:var(--node-ink);background:#fff;cursor:pointer}.is-complete .node-check{border-color:#248a3d;color:#fff;background:#248a3d}.node-project,.node-validation{border-width:2px}.node-validation{border-radius:22px}.node-validation .node-open{border-radius:20px;align-items:center;text-align:center}.node-validation .open-arrow{display:none}.node-warning{border-style:dashed}
      .mobile-roadmap{display:none}.drawer-layer{position:fixed;z-index:100;inset:0;display:flex;justify-content:flex-end;background:rgba(0,0,0,.38)}.node-drawer{width:min(100%,560px);height:100%;display:flex;flex-direction:column;color:#1d1d1f;background:#fff;animation:drawer-in 220ms ease-out}@keyframes drawer-in{from{transform:translateX(32px);opacity:.5}}.drawer-header{min-height:70px;display:flex;align-items:center;justify-content:space-between;padding:16px 24px;border-bottom:1px solid #e5e5e7}.drawer-type{padding:6px 10px;border-radius:999px;color:#0066cc;background:#eef6ff;font-size:12px;font-weight:600}.drawer-type.node-warning{color:#8a3c00;background:#fff3e8}.drawer-type.node-project{color:#19692d;background:#edf8ef}.close-button{width:44px;height:44px;display:grid;place-items:center;border:0;border-radius:50%;background:#e8e8ed;cursor:pointer}.drawer-body{flex:1;overflow:auto;padding:38px 32px 48px}.drawer-body h2{margin:0;font-family:"SF Pro Display",system-ui,sans-serif;font-size:clamp(34px,7vw,48px);line-height:1.04;letter-spacing:-.04em}.drawer-summary{margin:18px 0 0;color:#6e6e73;font-size:19px;line-height:1.45}.drawer-facts{display:flex;gap:18px;margin-top:24px;color:#555;font-size:14px}.drawer-facts span{display:inline-flex;align-items:center;gap:6px}.warning-box{display:flex;gap:12px;margin-top:30px;padding:18px;border-radius:11px;color:#6f3100;background:#fff3e8}.warning-box p{margin:0}.drawer-section{margin-top:38px}.drawer-section h3{margin:0 0 12px;font-size:17px}.drawer-section ul{margin:0;padding-left:22px}.drawer-section li+li{margin-top:8px}.definition{padding:22px;border-radius:18px;background:#f5f5f7}.definition ul{padding:0;list-style:none}.definition li{display:flex;gap:9px}.definition svg{flex:0 0 auto;margin-top:4px;color:#248a3d}.choice-list{display:flex;flex-wrap:wrap;gap:8px}.choice-list span{padding:9px 13px;border:1px solid #d2d2d7;border-radius:999px;font-size:14px}.prerequisite-list,.resource-list{display:grid;gap:8px}.prerequisite-list button,.resource-list a{min-height:44px;display:flex;align-items:center;gap:10px;padding:9px 13px;border:1px solid #d2d2d7;border-radius:11px;color:#1d1d1f;background:#fff;text-align:left}.resource-list a{justify-content:space-between}.drawer-footer{padding:16px 24px 20px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-top:1px solid #e5e5e7}.suggest-link{display:inline-flex;align-items:center;gap:5px;font-size:14px}
      @media(max-width:900px){.graph-toolbar{grid-template-columns:auto 1fr}.progress-track{display:none}.toolbar-controls button span,.zoom-value{display:none}.legend-strip,.graph-viewport{display:none}.mobile-roadmap{display:block;padding:52px 16px 80px;background:#fbfbfd}.mobile-roadmap section+section{margin-top:58px}.mobile-roadmap section>header{display:flex;align-items:baseline;gap:11px;margin:0 auto 20px;max-width:680px}.mobile-roadmap header span{color:#0066cc;font-size:12px;font-weight:700}.mobile-roadmap h2{margin:0;font-family:"SF Pro Display",system-ui,sans-serif;font-size:25px;letter-spacing:-.035em}.mobile-roadmap section>div{max-width:680px;margin:auto;display:grid;gap:10px}.mobile-node{display:grid;grid-template-columns:1fr 48px;border:1px solid var(--node-border);border-radius:10px;background:var(--node-fill)}.mobile-node>button:first-child{min-width:0;display:flex;flex-direction:column;align-items:flex-start;padding:15px;border:0;background:transparent;text-align:left}.mobile-node button>span{display:flex;align-items:center;gap:5px;color:var(--node-ink);font-size:10px;font-weight:700;text-transform:uppercase}.mobile-node strong{margin-top:7px;font-size:17px}.mobile-node small{margin-top:5px;color:#626267;line-height:1.35}.mobile-check{display:grid;place-items:center;border:0;border-left:1px solid var(--node-border);color:var(--node-ink);background:transparent}.drawer-footer{align-items:stretch;flex-direction:column}.drawer-footer .button{width:100%}.suggest-link{justify-content:center}}
      @media(max-width:560px){.graph-toolbar{top:52px;padding-inline:16px}.toolbar-copy span{display:none}.toolbar-controls button{width:34px;justify-content:center}.drawer-body{padding:30px 22px 40px}}
    `}</style>
  </div>;
}
