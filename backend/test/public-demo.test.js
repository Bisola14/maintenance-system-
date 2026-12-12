const { test } = require('node:test');
const assert = require('node:assert/strict');
process.env.RENDER = 'true';
const app = require('../app');

test('public demo serves fictional data only and rejects mutations', async () => {
  assert.equal(require.cache[require.resolve('../db/db')], undefined);
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    assert.equal((await fetch(base + '/health')).status, 200);
    const info = await (await fetch(base)).json();
    assert.equal(info.mode, 'read-only portfolio demo');
    const response = await fetch(base + '/api/repairs');
    assert.equal(response.status, 200);
    const records = await response.json();
    assert.equal(records.length, 2);
    assert.ok(records.every(record => record.customer.name === 'Fictional Customer'));
    for (const [path, method] of [['/api/repairs', 'POST'], ['/api/repairs/add', 'POST'], ['/api/repairs/1/complete', 'PATCH']]) {
      assert.equal((await fetch(base + path, { method })).status, 405);
    }
    assert.deepEqual(await (await fetch(base + '/api/repairs')).json(), records);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
