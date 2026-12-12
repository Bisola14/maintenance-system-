const express = require('express');
const router = express.Router();
const { ready, run, all } = require('../db/db');
const { intake, completion, serialize } = require('../validation');

const handle = fn => (req, res, next) => Promise.resolve().then(() => ready).then(() => fn(req, res)).catch(next);
router.get('/', handle(async (req, res) => {
  res.json((await all('SELECT * FROM repairs ORDER BY id DESC')).map(serialize));
}));
const create = handle(async (req, res) => {
  let record;
  try { record = intake(req.body); } catch (err) { return res.status(400).json({ error: err.message }); }
  const columns = Object.keys(record);
  const result = await run(`INSERT INTO repairs (${columns.join(', ')}) VALUES (${columns.map(()=>'?').join(',')})`, Object.values(record));
  res.status(201).json(serialize((await all('SELECT * FROM repairs WHERE id = ?', [result.id]))[0]));
});
router.post('/', create);
router.post('/add', create);
router.patch('/:id/complete', handle(async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ error: 'Invalid repair ID.' });
  const [current] = await all('SELECT * FROM repairs WHERE id = ?', [req.params.id]);
  if (!current) return res.status(404).json({ error: 'Repair not found.' });
  if (current.serviceExecutionDate) return res.status(409).json({ error: 'Repair is already completed.' });
  let record;
  try { record = completion(req.body, current.serviceReceptionDate); } catch(err) { return res.status(400).json({ error: err.message }); }
  const result = await run(`UPDATE repairs SET ${Object.keys(record).map(k => k + ' = ?').join(', ')} WHERE id = ? AND (serviceExecutionDate IS NULL OR serviceExecutionDate = '')`, [...Object.values(record), req.params.id]);
  if (!result.changes) return res.status(409).json({ error: 'Repair is already completed.' });
  res.json(serialize((await all('SELECT * FROM repairs WHERE id = ?', [req.params.id]))[0]));
}));
module.exports = router;
