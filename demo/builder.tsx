// The Raffle Builder on its own page (Miguel, 2026-10-20: "can we get a standalone preview of it"), full width, without the rest
// of the design-system demo. Two versions (Miguel, 2026-11-17): Builder 1.5, the live builder as it is today (layout="v1.5"),
// and Builder 2.0, the redesign (layout="v2"). The page remembers the last one viewed.
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/fonts-dev.css';
import '../styles/tokens.css';
import '../styles/components.css';
import './demo.css';
import { WizardDemo } from './WizardDemo';
import { Builder15Demo } from './Builder15Demo';

type Version = '1.5' | '2.0';
const read = (): Version => { try { return (localStorage.getItem('rnc-builder-version') as Version) || '1.5'; } catch { return '1.5'; } };

function BuilderPage() {
  const [version, setVersion] = useState<Version>(read);
  const pick = (v: Version) => { setVersion(v); try { localStorage.setItem('rnc-builder-version', v); } catch { /* private mode */ } };
  return (
    <main className={`demo-builder-page ${version === '1.5' ? 'is-b15' : ''}`}>
      <div className="rnc-row demo-builder-versions" role="group" aria-label="Builder version">
        {(['1.5', '2.0'] as const).map((v) => (
          <button key={v} type="button" className="rnc-btn rnc-btn-primary rnc-btn-sm" aria-pressed={version === v} onClick={() => pick(v)}>Builder {v}</button>
        ))}
      </div>
      {version === '1.5' ? <Builder15Demo /> : <WizardDemo />}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><BuilderPage /></StrictMode>);
