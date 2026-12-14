// A public sandbox credential accepts only example data. Never replace it with a workspace key.
const examples = new Map([['normal','test_clean'], ['vpn','test_vpn'], ['proxy','test_proxy']]);

function reply(body, status) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function evaluate(request, send = fetch) {
  const token = examples.get(request.headers.get('X-Demo-Scenario'));
  if (!token) return reply({error:'Choose a sample visit.'},400);
  // Do not read the body or forward any user-provided headers, identifiers or browser signals.
  try {
    const upstream = await send('https://maskbreak.com/v1/evaluate', {
      method:'POST',
      headers: { 'Content-Type':'application/json', Authorization:'Bearer sk_test_sandbox' },
      body: JSON.stringify({token}),
      redirect:'error',
      cache:'no-store',
      signal:AbortSignal.timeout(5000)
    });
    if (upstream.status === 429) {
      return reply({error:'The sandbox is busy. Try again in a minute.'},429);
    }
    if (upstream.ok) {
      const { decision, test, sandbox } = await upstream.json();
      if (test === true && sandbox === true && ['allow','review','block'].includes(decision)) {
        return reply({decision, test, sandbox},200);
      }
    }
  } catch { /* Return the same safe error for timeouts and unexpected responses. */ }
  return reply({error:'No sandbox answer arrived. Try the check again.'},502);
}
