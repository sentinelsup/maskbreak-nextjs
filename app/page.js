'use client';

import { useState, useRef, useEffect } from 'react';

const samples = [
  ['normal', 'Home network', 'No known proxy or VPN', 'test_clean'],
  ['vpn', 'VPN', 'A shared VPN address', 'test_vpn'],
  ['proxy', 'Proxy', 'Traffic relayed by a proxy', 'test_proxy']
];
const actions = {
  allow: ['Allow', 'Your app could let this signup continue.'],
  review: ['Review', 'Ask for another check before issuing a trial. A VPN alone does not prove abuse.'],
  block: ['Block', 'Your app could hold this signup for an investigation.']
};

export default function Home() {
  const [choice, select] = useState('normal');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [answer, setAnswer] = useState(null);
  const resultPanel = useRef(null);
  useEffect(() => {
    if ((answer || error) && window.matchMedia('(max-width: 760px)').matches) {
      resultPanel.current?.scrollIntoView({block:'nearest'});
    }
  }, [answer, error]);
  const sample = samples.find(([id]) => id === choice);

  async function run(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setAnswer(null);
    setError('');
    try {
      const response = await fetch('/check', {
        method:'POST', credentials:'omit', redirect:'error',
        headers:{'X-Demo-Scenario':choice}, signal:AbortSignal.timeout(10000)
      });
      const result = await response.json();
      if (response.ok && result.test === true && result.sandbox === true && Object.hasOwn(actions,result.decision)) {
        setAnswer(result.decision);
      } else {
        setError(response.status === 429 ? 'The sandbox is busy. Try again in a minute.' : 'No sandbox result. Try again.');
      }
    } catch {
      setError('Could not reach the sandbox. Check your connection and retry.');
    } finally {
      setBusy(false);
    }
  }

  return <main>
    <header>
      <a className="brand" href="https://maskbreak.com/">Maskbreak</a>
      <a href="https://docs.maskbreak.com/api/evaluate">API reference</a>
    </header>
    <h1>Try a signup check</h1>
    <p>Try three sample visits. The sandbox returns a recommendation without checking your browser or creating an account.</p>
    <section aria-label="Sandbox">
      <form onSubmit={run}>
        <fieldset disabled={busy}>
          <legend>Sample visit</legend>
          {samples.map(([id,name,hint]) => <label key={id}>
            <input type="radio" name="visit" value={id} checked={choice === id}
              onChange={() => {select(id); setError(''); setAnswer(null);}} />
            <span><strong>{name}</strong>{hint}</span>
          </label>)}
        </fieldset>
        <button type="submit" disabled={busy}>{busy ? 'Checking…' : answer ? 'Run again' : 'Run sample check'}</button>
      </form>
      <div className="output">
        <h2>What the server sends</h2>
        <pre><code>POST /v1/evaluate{'\n'}{JSON.stringify({token:sample[3]},null,2)}</code></pre>
        <h2>Recommendation</h2>
        <div ref={resultPanel} role="status" aria-atomic="true">
          {busy ? 'Waiting for the sandbox…' : error ? <p className="error">{error}</p> :
            answer ? <><strong className={answer}>{actions[answer][0]}</strong><p>{actions[answer][1]}</p>
              <details><summary>View response</summary><pre>{JSON.stringify({decision:answer,test:true,sandbox:true},null,2)}</pre></details></> :
            'Run the sample check to see a recommendation here.'}
        </div>
      </div>
    </section>
    <footer><strong>Ready to try your own form?</strong>
      <a href="https://maskbreak.com/integrations?stack=nextjs&amp;flow=signup#guides">Set up Next.js in watch mode</a>
    </footer>
  </main>;
}
