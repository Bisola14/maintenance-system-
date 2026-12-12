const { test } = require('node:test');
const assert = require('node:assert/strict');
const { intake, completion, serialize } = require('../validation');
const sample = { product: 'Bike', model: 'City', faultDescription: 'Brake noise', customer: { name:'Demo', phone:'555-0100', email:'demo@example.com' }, serviceDate:'2026-12-12', warrantyValid:true };
test('normalizes intake and preserves customer details', () => {
 const r = intake(sample); assert.equal(r.warranty, 'Yes'); assert.equal(JSON.parse(r.customerDetails).name,'Demo');
});
test('rejects invalid required fields', () => assert.throws(()=>intake({...sample, model:' '})));
test('rejects invalid date', () => assert.throws(()=>intake({...sample, serviceDate:'2026-02-30'})));
test('rejects purchase date after reception', () => assert.throws(()=>intake({...sample, purchaseDate:'2026-12-13'})));
const done={executionDate:'2026-12-13',performedProcedures:'Adjusted brakes',serviceAmount:'10.10',spareParts:'20.20',work:'5.05'};
test('calculates total using integer cents',()=>assert.equal(completion({...done,totalAmount:0},sample.serviceDate).totalAmount,35.35));
test('rejects negative amounts',()=>assert.throws(()=>completion({...done,work:-2},sample.serviceDate)));
test('rejects completion before reception',()=>assert.throws(()=>completion({...done,executionDate:'2026-12-11'},sample.serviceDate)));
test('serializes open and completed status',()=>{assert.equal(serialize({...intake(sample)}).status,'open'); assert.equal(serialize({...intake(sample),...completion(done,sample.serviceDate)}).status,'completed');});
