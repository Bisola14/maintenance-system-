const express = require('express');
const cors = require('cors');
const { ready } = require('./db/db');
const repairRoutes = require('./routes/repair');
const app = express();
const port = Number(process.env.PORT || 5000);
const allowed = (process.env.CORS_ORIGINS || 'http://localhost:3000').split(',').map(s => s.trim());
app.use(cors({ origin: allowed, methods: ['GET', 'POST', 'PATCH'] }));
app.use(express.json({limit: '32kb'}));
app.get('/health', (req, res) => ready.then(() => res.json({ status: 'ok' })).catch(() => res.status(503).json({status: 'unavailable'})));
app.use('/api/repairs', repairRoutes);
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status === 400 ? 400 : err.status === 413 ? 413 : 500).json({ error: err.status === 400 ? 'Invalid JSON.' : err.status === 413 ? 'Request too large.' : 'Unable to process request.' });
});
if (require.main === module) ready.then(() => {
  app.listen(port, process.env.HOST || '127.0.0.1', () => console.log('Maintenance API listening on port ' + port));
}).catch(err => { console.error('Database startup failed:', err.message); process.exitCode = 1; });
module.exports = app;
