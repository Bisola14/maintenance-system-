const { test } = require('node:test');
const assert = require('node:assert/strict');
process.env.DB_PATH = ':memory:';
const app = require('../app');
const { db, ready } = require('../db/db');

test('repair API supports intake, persistence, completion and duplicate protection', async () => {
  await ready;
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const json = (path, method, data) => fetch(base + path, { method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) });
  try {
    assert.equal((await fetch(base + '/health')).status, 200);
    const path = '/api/repairs';
    assert.equal((await json(path,'POST',{})).status,400);
    const response = await json(path,'POST',{product:'Bike',model:'City',faultDescription:'Brake noise',customer:{name:'Demo',phone:'555-0100',email:'demo@example.com'},serviceDate:'2026-12-12'});
    assert.equal(response.status,201);
    const created = await response.json();
    assert.equal(created.status,'open');
    assert.equal((await (await fetch(base+path)).json())[0].id, created.id);
    const done = {executionDate:'2026-12-13',performedProcedures:'Fixed brakes',serviceAmount:10,spareParts:20,work:5};
    const completed = await json(path+'/'+created.id+'/complete','PATCH',done);
    assert.equal(completed.status,200);
    assert.equal((await completed.json()).totalAmount,35);
    assert.equal((await json(path+'/'+created.id+'/complete','PATCH',done)).status,409);
    assert.equal((await (await fetch(base+path)).json())[0].status,'completed');
  } finally {
    await new Promise(resolve=>server.close(resolve));
    await new Promise((resolve,reject)=>db.close(err=>err?reject(err):resolve()));
  }
});
