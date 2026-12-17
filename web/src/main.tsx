import { Component, lazy, type ReactNode, StrictMode, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '../design-tokens.css';
import './styles.css';
import { Layout } from './Layout';
import { Demo } from './Demo';
import { Approve } from './Approve';
import { Author } from './Author';
import { Proof } from './Proof';
import { AttackLab } from './AttackLab';
import { Ops } from './Ops';
import { Verify } from './Verify';
import { Challenge } from './Challenge';
import { Shop } from './Shop';

// Keep the grid library off the initial demo path.
const Ledger = lazy(async () => ({ default: (await import('./Ledger')).Ledger }));
const Mandate = lazy(async () => ({ default: (await import('./Mandate')).Mandate }));

class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section role="alert">
        <p>This page could not load. Reload to try again.</p>
        <button onClick={() => window.location.reload()}>Reload page</button>
      </section>
    );
  }
}

function App() {
  const [p, setP] = useState(window.location.pathname);
  const [mode, setMode] = useState<'SIMULATED' | 'LIVE'>('SIMULATED');

  useEffect(() => {
    const f = () => setP(window.location.pathname);
    window.addEventListener('popstate', f);
    return () => window.removeEventListener('popstate', f);
  }, []);

  useEffect(() => {
    fetch('/health')
      .then((r) => r.json())
      .then((j) => setMode(j.mode === 'live' ? 'LIVE' : 'SIMULATED'))
      .catch(() => setMode('SIMULATED'));
  }, []);

  let page;
  if (p.startsWith('/approve/')) page = <Approve actionId={p.split('/')[2] ?? ''} />;
  else if (p === '/ledger') page = <Ledger />;
  else if (p === '/mandate') page = <Mandate />;
  else if (p === '/author') page = <Author />;
  else if (p === '/proof') page = <Proof />;
  else if (p === '/verify') page = <Verify />;
  else if (p === '/challenge') page = <Challenge />;
  else if (p === '/shop') page = <Shop />;
  else if (p === '/attack-lab') page = <AttackLab />;
  else if (p === '/ops') page = <Ops />;
  else page = <Demo />;

  return (
    <Layout mode={mode} currentPath={p}>
      <PageBoundary key={p}>
        <Suspense fallback={<p role="status">Loading page…</p>}>{page}</Suspense>
      </PageBoundary>
    </Layout>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
