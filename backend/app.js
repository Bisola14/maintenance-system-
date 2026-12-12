const express = require('express');
const cors = require('cors');
const publicDemo = process.env.RENDER === 'true';
const ready = publicDemo ? Promise.resolve() : require('./db/db').ready;
const repairRoutes = publicDemo ? null : require('./routes/repair');
const { intake, completion, serialize } = require('./validation');
const app = express();
const port = Number(process.env.PORT || 5000);
const allowed = (process.env.CORS_ORIGINS || 'http://localhost:3000').split(',').map(s => s.trim());
app.use(cors({ origin: publicDemo ? '*' : allowed, methods: publicDemo ? ['GET', 'HEAD'] : ['GET', 'POST', 'PATCH'] }));
app.use(express.json({limit: '32kb'}));
app.get('/health', (req, res) => ready.then(() => res.json({ status: 'ok' })).catch(() => res.status(503).json({status: 'unavailable'})));
if (publicDemo) {
  // The public portfolio demo never opens the private SQLite database.
  const example = intake({ product: 'Bicycle', model: 'City', faultDescription: 'Brake noise',
    customer: { name: 'Fictional Customer', phone: '555-0100', email: 'demo@example.com' },
    serviceDate: '2026-12-12', warrantyValid: true });
  const finished = completion({ executionDate: '2026-12-13', performedProcedures: 'Adjusted brakes',
    serviceAmount: 10, spareParts: 20, work: 5 }, example.serviceReceptionDate);
  const demoRepairs = [serialize({ ...example, ...finished, id: 1 }),
    serialize({ ...example, id: 2, model: 'Trail', faultDescription: 'Gear adjustment' })];
  app.get('/', (req, res) => res.json({ service: 'Maintenance & Repair Management API',
    mode: 'read-only portfolio demo', endpoints: ['/health', '/api/repairs'],
    note: 'Fictional sample records only. Run locally for the full repair workflow.' }));
  app.get('/api/repairs', (req, res) => res.json(demoRepairs));
  app.use('/api/repairs', (req, res) => res.status(405).json({
    error: 'Public demo is read-only. Run locally to create or complete repairs.'
  }));
} else {
  app.use('/api/repairs', repairRoutes);
}
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status === 400 ? 400 : err.status === 413 ? 413 : 500).json({ error: err.status === 400 ? 'Invalid JSON.' : err.status === 413 ? 'Request too large.' : 'Unable to process request.' });
});
if (require.main === module) ready.then(() => {
  const host = publicDemo ? '0.0.0.0' : (process.env.HOST || '127.0.0.1');
  app.listen(port, host, () => console.log('Maintenance API listening on ' + host + ':' + port));
}).catch(err => { console.error('Database startup failed:', err.message); process.exitCode = 1; });
module.exports = app;
