import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from './sandbox.mjs';

const request = name => new Request('https://example.org/check', {
  method: 'POST',
  headers: { 'X-Demo-Scenario': name, 'Cookie': 'example=discard', 'Authorization':'discard' }
});

test('only the chosen synthetic token reaches the sandbox', async () => {
  for (const [scenario, token, decision] of [
    ['normal','test_clean','allow'], ['vpn','test_vpn','review'], ['proxy','test_proxy','block']
  ]) {
    const response = await evaluate(request(scenario), async (url, options) => {
      assert.equal(url,'https://maskbreak.com/v1/evaluate');
      assert.deepEqual(Object.fromEntries(new Headers(options.headers)), {
        authorization: 'Bearer sk_test_sandbox', 'content-type':'application/json'
      });
      assert.equal(options.redirect,'error');
      assert.equal(options.cache,'no-store');
      assert.deepEqual(JSON.parse(options.body),{token});
      return Response.json({ decision, test:true, sandbox:true, visitor:{ id:'omit' } });
    });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('Cache-Control'), /no-store/);
    assert.deepEqual(await response.json(), {decision, test:true, sandbox:true});
  }
});

test('missing, inherited and unsupported scenarios never make a request',async () => {
  let called = false;
  for(const scenario of ['', 'constructor', 'toString', '__proto__', 'unknown', 'test_clean']) {
    const response = await evaluate(request(scenario), () => { called=true; });
    assert.equal(response.status,400);
  }
  assert.equal(called,false);
});

test('timeouts, malformed answers and live results never appear as a recommendation',async () => {
  for(const upstream of [
    () => { throw new Error('private response'); },
    () => new Response('private response'),
    () => Response.json({decision:'allow',test:true}),
    () => Response.json({decision:'allow',sandbox:true}),
    () => Response.json({decision:'nonsense',test:true,sandbox:true}),
    () => Response.json({decision:'review',test:true,sandbox:true},{status:503})
  ]) {
    const result = await evaluate(request('normal'),upstream);
    assert.equal(result.status,502);
    assert.doesNotMatch(await result.text(),/private|decision/);
  }
  const limited = await evaluate(request('vpn'),()=>new Response(null,{status:429}));
  assert.equal(limited.status,429);
  assert.match((await limited.json()).error,/minute/);
});
