import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArchiveRestore,
  Boxes,
  Check,
  Circle,
  Cpu,
  Database,
  ExternalLink,
  Flag,
  Focus,
  Gauge,
  Goal,
  Layers3,
  Minus,
  Network,
  Plus,
  Power,
  Route,
  ShieldCheck,
  Shuffle,
  Workflow,
  X,
} from 'lucide-react';
import type { CommunityPath, CommunityPathStep, MilestoneKind } from '../data/communityPaths';

const CANVAS_WIDTH = 2480;
const CANVAS_HEIGHT = 1240;
const NODE_WIDTH = 250;
const NODE_HEIGHT = 168;
const MIN_SCALE = 0.12;
const MAX_SCALE = 1.2;

const milestoneIcons = {
  goal: Goal,
  'budget-power': Power,
  hardware: Cpu,
  network: Network,
  platform: Layers3,
  storage: Database,
  services: Boxes,
  'access-security': ShieldCheck,
  'backup-recovery': ArchiveRestore,
  operations: Activity,
  automation: Workflow,
  next: Flag,
} satisfies Record<MilestoneKind, typeof Goal>;

interface Transform {
  x: number;
  y: number;
  scale: number;
}

interface Props {
  paths: CommunityPath[];
  requiredMilestones: MilestoneKind[];
  milestoneLabels: Record<MilestoneKind, string>;
  basePath?: string;
}

function progressKey(slug: string) {
  return `homelab-community-path-progress:${slug}`;
}

function readProgress(slug: string) {
  if (typeof window === 'undefined') return new Set<string>();
  try {
    const value = JSON.parse(localStorage.getItem(progressKey(slug)) ?? '[]');
    return new Set<string>(Array.isArray(value) ? value : []);
  } catch {
    return new Set<string>();
  }
}

function connectorPath(from: CommunityPathStep, to: CommunityPathStep) {
  const fromCenterX = from.x + NODE_WIDTH / 2;
  const fromCenterY = from.y + NODE_HEIGHT / 2;
  const toCenterX = to.x + NODE_WIDTH / 2;
  const toCenterY = to.y + NODE_HEIGHT / 2;

  if (Math.abs(from.y - to.y) < 4) {
    const movingRight = to.x > from.x;
    const x1 = movingRight ? from.x + NODE_WIDTH : from.x;
    const x2 = movingRight ? to.x : to.x + NODE_WIDTH;
    return `M ${x1} ${fromCenterY} L ${x2} ${toCenterY}`;
  }

  if (Math.abs(from.x - to.x) < 4) {
    return `M ${fromCenterX} ${from.y + NODE_HEIGHT} L ${toCenterX} ${to.y}`;
  }

  const midY = fromCenterY + (toCenterY - fromCenterY) / 2;
  return `M ${fromCenterX} ${from.y + NODE_HEIGHT} C ${fromCenterX} ${midY}, ${toCenterX} ${midY}, ${toCenterX} ${to.y}`;
}

export default function CommunityPathCanvas({ paths, requiredMilestones, milestoneLabels, basePath = '' }: Props) {
  const initialPath = paths[0];
  const [activeSlug, setActiveSlug] = useState(initialPath.slug);
  const [selected, setSelected] = useState<CommunityPathStep | null>(null);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [storageReady, setStorageReady] = useState(false);
  const [transform, setTransform] = useState<Transform>({ x: 0, y: 0, scale: 0.55 });
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);

  const activePath = useMemo(
    () => paths.find((path) => path.slug === activeSlug) ?? initialPath,
    [activeSlug, initialPath, paths],
  );
  const requiredCount = activePath.steps.filter((step) => requiredMilestones.includes(step.kind)).length;
  const requiredDone = activePath.steps.filter((step) => requiredMilestones.includes(step.kind) && completed.has(step.id)).length;

  function fitPath(behavior: ScrollBehavior = 'smooth') {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const isMobile = viewport.clientWidth < 700;
    const padding = isMobile ? 22 : 72;
    const nextScale = isMobile
      ? Math.max(0.42, Math.min(0.58, (viewport.clientWidth - padding * 2) / 760))
      : Math.max(
          MIN_SCALE,
          Math.min(0.82, (viewport.clientWidth - padding * 2) / CANVAS_WIDTH, (viewport.clientHeight - padding * 2) / CANVAS_HEIGHT),
        );
    const x = isMobile ? padding - 260 * nextScale : (viewport.clientWidth - CANVAS_WIDTH * nextScale) / 2;
    const y = isMobile ? padding - 42 * nextScale : (viewport.clientHeight - CANVAS_HEIGHT * nextScale) / 2;
    if (behavior === 'smooth') {
      viewport.classList.add('is-focusing');
      window.setTimeout(() => viewport.classList.remove('is-focusing'), 460);
    }
    setTransform({ x, y, scale: nextScale });
  }

  function updateUrl(pathSlug: string, stepId?: string) {
    const url = new URL(window.location.href);
    url.searchParams.set('path', pathSlug);
    if (stepId) url.searchParams.set('step', stepId);
    else url.searchParams.delete('step');
    window.history.pushState({}, '', url);
  }

  function selectPath(slug: string) {
    setActiveSlug(slug);
    setSelected(null);
    setCompleted(readProgress(slug));
    updateUrl(slug);
    window.requestAnimationFrame(() => fitPath());
  }

  function randomPath() {
    const choices = paths.filter((path) => path.slug !== activePath.slug);
    const next = choices[Math.floor(Math.random() * choices.length)] ?? activePath;
    selectPath(next.slug);
  }

  function openStep(step: CommunityPathStep) {
    setSelected(step);
    updateUrl(activePath.slug, step.id);
  }

  function closeStep() {
    setSelected(null);
    updateUrl(activePath.slug);
  }

  function toggleComplete(stepId: string) {
    setCompleted((current) => {
      const next = new Set(current);
      next.has(stepId) ? next.delete(stepId) : next.add(stepId);
      return next;
    });
  }

  function zoom(delta: number) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, +(transform.scale + delta).toFixed(2)));
    const centerX = viewport.clientWidth / 2;
    const centerY = viewport.clientHeight / 2;
    const ratio = nextScale / transform.scale;
    setTransform({
      scale: nextScale,
      x: centerX - (centerX - transform.x) * ratio,
      y: centerY - (centerY - transform.y) * ratio,
    });
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest('button, a')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: transform.x,
      originY: transform.y,
    };
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setTransform((current) => ({
      ...current,
      x: drag.originX + event.clientX - drag.startX,
      y: drag.originY + event.clientY - drag.startY,
    }));
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedPath = paths.find((path) => path.slug === params.get('path')) ?? initialPath;
    const requestedStep = requestedPath.steps.find((step) => step.id === params.get('step')) ?? null;
    setActiveSlug(requestedPath.slug);
    setCompleted(readProgress(requestedPath.slug));
    setSelected(requestedStep);
    setStorageReady(true);
    window.requestAnimationFrame(() => fitPath('auto'));
  }, [initialPath, paths]);

  useEffect(() => {
    if (storageReady) localStorage.setItem(progressKey(activePath.slug), JSON.stringify([...completed]));
  }, [activePath.slug, completed, storageReady]);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const path = paths.find((item) => item.slug === params.get('path')) ?? initialPath;
      setActiveSlug(path.slug);
      setCompleted(readProgress(path.slug));
      setSelected(path.steps.find((step) => step.id === params.get('step')) ?? null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [initialPath, paths]);

  useEffect(() => {
    document.body.style.overflow = selected ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [selected]);

  return <div className="path-explorer">
    <section className="path-commandbar">
      <div className="path-progress">
        <div><strong>{requiredDone}/{requiredCount}</strong><span>shared milestones verified</span></div>
        <span className="progress-line"><i style={{ width: `${requiredCount ? (requiredDone / requiredCount) * 100 : 0}%`, background: activePath.accent }} /></span>
      </div>
      <div className="path-actions">
        <button type="button" className="focus-button" onClick={() => fitPath()}><Focus size={17}/>Focus path</button>
        <button type="button" onClick={randomPath}><Shuffle size={17}/>Random path</button>
        <span className="zoom-group">
          <button type="button" onClick={() => zoom(-0.1)} aria-label="Zoom out"><Minus size={16}/></button>
          <span>{Math.round(transform.scale * 100)}%</span>
          <button type="button" onClick={() => zoom(0.1)} aria-label="Zoom in"><Plus size={16}/></button>
        </span>
      </div>
    </section>

    <aside className="path-switcher" aria-label="Choose a community path">
      <div className="sidebar-heading">
        <span className="sidebar-avatar" style={{ background: activePath.accent }}>{activePath.avatar}</span>
        <div><p>{activePath.status} path</p><h1>{activePath.name}</h1><a href={activePath.authorUrl.startsWith('/') ? `${basePath}${activePath.authorUrl}` : activePath.authorUrl} rel="ugc noopener noreferrer">by {activePath.author}</a></div>
      </div>
      <div className="sidebar-section">
        <p className="sidebar-label">Community paths</p>
        <div className="switcher-scroll">
          {paths.map((path) => <button type="button" key={path.slug} className={path.slug === activePath.slug ? 'is-active' : ''} onClick={() => selectPath(path.slug)}>
            <span style={{ background: path.accent }}>{path.avatar}</span>
            <div><strong>{path.author}</strong><small>{path.tags.slice(0, 2).join(' · ')}</small></div>
          </button>)}
        </div>
      </div>
      <div className="sidebar-section shared-section">
        <p className="sidebar-label">Shared milestones</p>
        <div className="sidebar-milestones">{requiredMilestones.map((kind) => { const Icon = milestoneIcons[kind]; const step = activePath.steps.find((item) => item.kind === kind); const done = step ? completed.has(step.id) : false; return <span key={kind} className={done ? 'is-done' : ''}>{done ? <Check size={14}/> : <Icon size={14}/>} {milestoneLabels[kind]}</span>; })}</div>
      </div>
      <a className="sidebar-create" href={`${basePath}/contribute?type=journey`}>Create a community path <ExternalLink size={13}/></a>
    </aside>

    <section className="canvas-shell">
      <div
        className="path-viewport"
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="canvas-hint"><Route size={15}/>Drag to explore · Focus path to reset</div>
        <div
          className="path-canvas"
          style={{
            width: CANVAS_WIDTH,
            height: CANVAS_HEIGHT,
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
            '--path-accent': activePath.accent,
          } as React.CSSProperties}
        >
          <div className="canvas-grid" />
          <header className="canvas-title">
            <span className="canvas-avatar" style={{ background: activePath.accent }}>{activePath.avatar}</span>
            <div><p>Community path by <a href={activePath.authorUrl.startsWith('/') ? `${basePath}${activePath.authorUrl}` : activePath.authorUrl} rel="ugc noopener noreferrer">{activePath.author}</a></p><h2>{activePath.name}</h2><span>{activePath.description}</span></div>
          </header>

          <svg className="path-connectors" width={CANVAS_WIDTH} height={CANVAS_HEIGHT} aria-hidden="true">
            <defs>
              <marker id={`arrow-${activePath.slug}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" /></marker>
            </defs>
            {activePath.steps.slice(0, -1).map((step, index) => <path key={step.id} d={connectorPath(step, activePath.steps[index + 1])} markerEnd={`url(#arrow-${activePath.slug})`} />)}
          </svg>

          {activePath.steps.map((step, index) => {
            const Icon = milestoneIcons[step.kind];
            const done = completed.has(step.id);
            const isShared = requiredMilestones.includes(step.kind);
            return <article className={`path-node ${done ? 'is-complete' : ''} ${step.optional ? 'is-optional' : ''}`} key={step.id} style={{ left: step.x, top: step.y }}>
              <button type="button" className="node-content" onClick={() => openStep(step)}>
                <span className="node-order">{String(index + 1).padStart(2, '0')}</span>
                <span className="node-kind"><Icon size={15}/>{milestoneLabels[step.kind]}</span>
                <strong>{step.title}</strong>
                <span className="node-choice">{step.choice}</span>
                <ChevronDot />
              </button>
              <button type="button" className="node-complete" onClick={() => toggleComplete(step.id)} aria-label={done ? `Mark ${step.title} incomplete` : `Mark ${step.title} complete`} aria-pressed={done}>{done ? <Check size={16}/> : <Circle size={16}/>}</button>
              {isShared && <span className="shared-label">Shared milestone</span>}
            </article>;
          })}
        </div>
      </div>
    </section>

    {selected && <div className="drawer-layer" onMouseDown={(event) => { if (event.currentTarget === event.target) closeStep(); }}>
      <aside className="step-drawer" role="dialog" aria-modal="true" aria-labelledby="step-title">
        <header className="drawer-header">
          <span className="drawer-milestone"><span style={{ background: activePath.accent }}><MilestoneIcon kind={selected.kind}/></span>{milestoneLabels[selected.kind]}</span>
          <button type="button" onClick={closeStep} aria-label="Close details"><X size={20}/></button>
        </header>
        <div className="drawer-body">
          <p className="drawer-path">{activePath.author}’s choice</p>
          <h2 id="step-title">{selected.title}</h2>
          <p className="drawer-choice">{selected.choice}</p>
          <p className="drawer-detail">{selected.detail}</p>
          <section><h3>Evidence to publish</h3><div className="proof-box"><Gauge size={20}/><p>{selected.proof}</p></div></section>
          <section><h3>Why every path needs this milestone</h3><p>{milestoneExplanation[selected.kind]}</p></section>
          <section className="path-context"><h3>Path context</h3><p>{activePath.description}</p><div>{activePath.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></section>
        </div>
        <footer className="drawer-footer">
          <button type="button" className={completed.has(selected.id) ? 'button button-pearl' : 'button button-primary'} onClick={() => toggleComplete(selected.id)}>{completed.has(selected.id) ? 'Mark unverified' : 'Mark as verified'}</button>
          <a href={`${basePath}/contribute?type=journey`}>Create your path <ExternalLink size={14}/></a>
        </footer>
      </aside>
    </div>}

    <style>{`
      .path-explorer{height:100%;display:grid;grid-template-columns:280px minmax(0,1fr);grid-template-rows:58px minmax(0,1fr);overflow:hidden;background:#f5f5f7}.path-commandbar{grid-column:2;grid-row:1;z-index:35;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:24px;padding:10px 14px;border-bottom:1px solid #d8d8dc;background:rgba(255,255,255,.94);backdrop-filter:blur(18px)}.path-avatar,.canvas-avatar{flex:0 0 auto;width:40px;height:40px;display:grid;place-items:center;border-radius:50%;color:#fff;font-size:12px;font-weight:700}.path-progress{min-width:220px;max-width:460px;flex:1;display:flex;align-items:center;gap:13px}.path-progress>div{display:flex;flex-direction:column;white-space:nowrap}.path-progress strong{font-size:14px}.path-progress div span{color:#6e6e73;font-size:11px}.progress-line{width:100%;height:4px;overflow:hidden;border-radius:99px;background:#e8e8ed}.progress-line i{display:block;height:100%;border-radius:inherit}.path-actions{display:flex;align-items:center;gap:6px}.path-actions>button,.zoom-group button{min-height:36px;display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border:0;border-radius:8px;color:#333;background:#f2f2f4;cursor:pointer;font-size:12px}.path-actions .focus-button{color:#fff;background:#1d1d1f}.zoom-group{display:flex;align-items:center;border-radius:8px;background:#f2f2f4}.zoom-group button{padding-inline:8px}.zoom-group>span{min-width:38px;text-align:center;font-size:11px;font-variant-numeric:tabular-nums}
      .path-switcher{grid-column:1;grid-row:1 / 3;min-height:0;display:flex;flex-direction:column;border-right:1px solid #d8d8dc;background:#fafafc;overflow:auto}.sidebar-heading{display:flex;gap:11px;padding:18px 16px 16px;border-bottom:1px solid #e5e5e7}.sidebar-avatar{flex:0 0 auto;width:38px;height:38px;display:grid;place-items:center;border-radius:50%;color:#fff;font-size:10px;font-weight:700}.sidebar-heading>div{min-width:0}.sidebar-heading p{margin:0;color:#6e6e73;font-size:10px}.sidebar-heading h1{margin:3px 0 2px;font-family:"SF Pro Display",system-ui,sans-serif;font-size:17px;line-height:1.15;letter-spacing:-.025em}.sidebar-heading a{font-size:11px}.sidebar-section{padding:15px 10px;border-bottom:1px solid #e5e5e7}.sidebar-label{margin:0 6px 8px;color:#6e6e73;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.06em}.switcher-scroll{display:grid;gap:4px}.switcher-scroll>button{width:100%;display:flex;align-items:center;gap:9px;padding:8px;border:1px solid transparent;border-radius:10px;color:#1d1d1f;background:transparent;text-align:left;cursor:pointer}.switcher-scroll>button:hover,.switcher-scroll>button.is-active{border-color:#d2d2d7;background:#fff}.switcher-scroll button>span{flex:0 0 auto;width:30px;height:30px;display:grid;place-items:center;border-radius:50%;color:#fff;font-size:9px;font-weight:700}.switcher-scroll button>div{min-width:0;display:flex;flex-direction:column}.switcher-scroll strong,.switcher-scroll small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.switcher-scroll strong{font-size:12px}.switcher-scroll small{color:#6e6e73;font-size:10px}.shared-section{flex:1}.sidebar-milestones{display:grid;gap:2px}.sidebar-milestones span{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:7px;color:#555;font-size:11px}.sidebar-milestones span.is-done{color:#248a3d;background:#edf8ef}.sidebar-create{display:flex;align-items:center;justify-content:center;gap:6px;margin:12px;padding:9px;border:1px solid #d2d2d7;border-radius:9px;color:#333;font-size:11px}.sidebar-create:hover{text-decoration:none;background:#fff}
      .canvas-shell{grid-column:2;grid-row:2;min-width:0;min-height:0;padding:0;background:#f5f5f7}.path-viewport{position:relative;width:100%;height:100%;overflow:hidden;background:#fff;cursor:grab;touch-action:none;user-select:none}.path-viewport:active{cursor:grabbing}.path-viewport.is-focusing .path-canvas{transition:transform 420ms cubic-bezier(.2,.8,.2,1)}.canvas-hint{position:absolute;z-index:5;left:18px;bottom:16px;display:flex;align-items:center;gap:6px;padding:7px 10px;border:1px solid #e0e0e0;border-radius:999px;color:#6e6e73;background:rgba(255,255,255,.9);font-size:11px;pointer-events:none}.path-canvas{position:absolute;left:0;top:0;transform-origin:0 0}.canvas-grid{position:absolute;inset:0;background-image:radial-gradient(#c8c8ce .8px,transparent .8px);background-size:24px 24px;opacity:.55}.canvas-title{position:absolute;left:260px;top:54px;width:820px;display:flex;align-items:center;gap:18px}.canvas-avatar{width:58px;height:58px;font-size:15px}.canvas-title p{margin:0;color:#6e6e73;font-size:13px}.canvas-title h2{margin:3px 0 2px;font-family:"SF Pro Display",system-ui,sans-serif;font-size:30px;letter-spacing:-.04em}.canvas-title>div>span{color:#6e6e73;font-size:15px}.path-connectors{position:absolute;inset:0;overflow:visible}.path-connectors path{fill:none;stroke:var(--path-accent);stroke-width:4;stroke-linecap:round;stroke-linejoin:round;opacity:.82;vector-effect:non-scaling-stroke}.path-connectors marker path{fill:var(--path-accent);stroke:none}.path-node{position:absolute;width:${NODE_WIDTH}px;height:${NODE_HEIGHT}px;border:1px solid #cfcfd4;border-radius:16px;background:#fff;box-shadow:0 1px 0 rgba(0,0,0,.03)}.path-node:hover{z-index:4;border-color:var(--path-accent)}.node-content{width:100%;height:100%;display:flex;flex-direction:column;align-items:flex-start;padding:18px 44px 18px 18px;border:0;border-radius:16px;color:#1d1d1f;background:transparent;text-align:left;cursor:pointer}.node-order{position:absolute;right:16px;top:14px;color:#a1a1a6;font-size:11px;font-variant-numeric:tabular-nums}.node-kind{display:flex;align-items:center;gap:6px;color:var(--path-accent);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.03em}.node-content strong{margin:18px 0 5px;font-size:18px;line-height:1.15;letter-spacing:-.025em}.node-choice{color:#6e6e73;font-size:13px;line-height:1.3}.node-chevron{position:absolute;right:14px;bottom:14px;color:var(--path-accent)}.node-complete{position:absolute;z-index:3;right:-12px;top:calc(50% - 17px);width:34px;height:34px;display:grid;place-items:center;border:1px solid #cfcfd4;border-radius:50%;color:#86868b;background:#fff;cursor:pointer}.path-node.is-complete{border-color:#248a3d;box-shadow:inset 0 0 0 1px #248a3d}.path-node.is-complete .node-complete{border-color:#248a3d;color:#fff;background:#248a3d}.shared-label{position:absolute;left:16px;bottom:-24px;color:#8a8a90;font-size:10px}.path-node.is-optional{border-style:dashed}
      .drawer-layer{position:fixed;z-index:100;inset:0;display:flex;justify-content:flex-end;background:rgba(0,0,0,.38)}.step-drawer{width:min(100%,560px);height:100%;display:flex;flex-direction:column;color:#1d1d1f;background:#fff;animation:drawer-in 220ms ease-out}@keyframes drawer-in{from{transform:translateX(32px);opacity:.5}}.drawer-header{min-height:70px;display:flex;align-items:center;justify-content:space-between;padding:15px 24px;border-bottom:1px solid #e5e5e7}.drawer-header>button{width:42px;height:42px;display:grid;place-items:center;border:0;border-radius:50%;background:#e8e8ed;cursor:pointer}.drawer-milestone{display:flex;align-items:center;gap:9px;font-size:13px;font-weight:600}.drawer-milestone>span{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;color:#fff}.drawer-body{flex:1;overflow:auto;padding:38px 32px 48px}.drawer-path{margin:0;color:#6e6e73;font-size:13px}.drawer-body h2{margin:8px 0 0;font-family:"SF Pro Display",system-ui,sans-serif;font-size:44px;line-height:1.04;letter-spacing:-.04em}.drawer-choice{margin:16px 0 0;color:var(--blue);font-size:18px;font-weight:600}.drawer-detail{margin:22px 0 0;color:#555;font-size:18px;line-height:1.55}.drawer-body section{margin-top:42px}.drawer-body h3{margin:0 0 12px;font-size:17px}.proof-box{display:flex;gap:12px;padding:20px;border-radius:14px;background:#f5f5f7}.proof-box svg{flex:0 0 auto;color:#248a3d}.proof-box p{margin:0}.path-context{padding-top:30px;border-top:1px solid #e5e5e7}.path-context>p{color:#6e6e73}.path-context>div{display:flex;flex-wrap:wrap;gap:7px}.path-context span{padding:7px 10px;border-radius:999px;background:#f2f2f4;font-size:12px}.drawer-footer{padding:16px 24px 20px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-top:1px solid #e5e5e7}.drawer-footer>a{display:inline-flex;align-items:center;gap:5px;font-size:14px}
      @media(max-width:980px){.path-explorer{grid-template-columns:230px minmax(0,1fr)}.path-progress{display:none}.path-actions>button{font-size:0}.path-actions>button svg{margin:0}.path-actions .focus-button{font-size:12px}}
      @media(max-width:700px){.path-explorer{grid-template-columns:1fr;grid-template-rows:52px 68px minmax(0,1fr)}.path-commandbar{grid-column:1;grid-row:1;padding-inline:10px}.path-actions{width:100%;justify-content:space-between}.path-actions .focus-button{font-size:0}.zoom-group{display:none}.path-switcher{grid-column:1;grid-row:2;display:block;overflow:hidden;border-right:0;border-bottom:1px solid #d8d8dc}.sidebar-heading,.shared-section,.sidebar-create{display:none}.path-switcher .sidebar-section{padding:7px 10px;border:0}.path-switcher .sidebar-label{display:none}.switcher-scroll{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.switcher-scroll::-webkit-scrollbar{display:none}.switcher-scroll>button{flex:0 0 auto;width:150px;padding:6px}.canvas-shell{grid-column:1;grid-row:3}.canvas-hint{left:12px;bottom:10px}.drawer-body{padding:30px 22px 40px}.drawer-body h2{font-size:36px}.drawer-footer{align-items:stretch;flex-direction:column}.drawer-footer .button{width:100%}.drawer-footer>a{justify-content:center}}
    `}</style>
  </div>;
}

function ChevronDot() {
  return <span className="node-chevron" aria-hidden="true">→</span>;
}

function MilestoneIcon({ kind }: { kind: MilestoneKind }) {
  const Icon = milestoneIcons[kind];
  return <Icon size={17}/>;
}

const milestoneExplanation: Record<MilestoneKind, string> = {
  goal: 'Without a concrete outcome, hardware and software choices become collecting rather than problem solving.',
  'budget-power': 'Purchase cost is only one constraint. Power, noise, space and maintenance determine whether a lab can stay online.',
  hardware: 'A useful path records the actual machine and its measured limits so another person can judge whether the design transfers.',
  network: 'Naming, addressing and exposure boundaries shape the security and usability of every later service.',
  platform: 'The operating and isolation model defines how workloads are installed, updated, separated and rebuilt.',
  storage: 'Every path must distinguish replaceable application state from irreplaceable data before services are added.',
  services: 'A homelab becomes useful when it produces a repeatable benefit for a real user, not when it has the longest application list.',
  'access-security': 'Readers need to know what is private, what is remote and how access can be revoked without losing the service.',
  'backup-recovery': 'Backups are claims until a restore demonstrates that data, configuration and secrets can return on clean infrastructure.',
  operations: 'The path should explain how failure, capacity pressure and upgrade problems become visible to the operator.',
  automation: 'Automation is valuable after a process repeats often enough to understand what should be encoded and what should remain manual.',
  next: 'A responsible path names the evidence required before adding another node, orchestrator or expensive device.',
};
