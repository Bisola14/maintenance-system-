import React, { useState, useEffect, useCallback } from 'react';
import RepairForm from './components/RepairForm';
import RepairList from './components/RepairList';
import RepairCompletion from './components/RepairCompletion';
import { request } from './api';
import './App.css';

function App() {
    const [repairs, setRepairs] = useState([]);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('all');
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const refresh = useCallback(async () => {
        setLoading(true); setError('');
        try { setRepairs(await request()); }
        catch (err) { setError('Could not load repairs. Check that the API is running.'); }
        finally { setLoading(false); }
    }, []);
    useEffect(() => { refresh(); }, [refresh]);

    async function save(path, method, body) {
        setSaving(true); setError('');
        try {
            const record = await request(path, { method, body: JSON.stringify(body) });
            setRepairs(old => [record, ...old.filter(r => r.id !== record.id)]);
            return true;
        } catch (err) { setError(err.message); return false; }
        finally { setSaving(false); }
    }
    const complete = async (data) => {
        const success = await save('/' + selected.id + '/complete', 'PATCH', data);
        if (success) setSelected(null);
        return success;
    };
    const open = repairs.filter(r => r.status === 'open').length;
    const filtered = repairs.filter(r => (status === 'all' || r.status === status) &&
        [r.id, r.product, r.model, r.faultDescription, r.customer?.name].some(x =>
            String(x || '').toLowerCase().includes(search.trim().toLowerCase())));

    return (
        <main className="app-container">
            <header className="page-header"><div><p className="eyebrow">AIMlearning · Portfolio project</p>
                <h1>Maintenance &amp; Repair System</h1>
                <p>Record service requests, manage repairs and track completion costs.</p></div>
                <button className="print-button secondary" onClick={() => window.print()}>Print repair list</button>
            </header>
            <div className="summary">
                <div><span>Total repairs</span><strong>{loading ? '—' : repairs.length}</strong></div>
                <div><span>Open repairs</span><strong>{loading ? '—' : open}</strong></div>
                <div><span>Completed</span><strong>{loading ? '—' : repairs.length - open}</strong></div>
            </div>
            <p className="demo-note">Portfolio demo — use fictional customer information only.</p>
            {error && <div role="alert" className="error">{error} <button className="secondary" onClick={refresh} disabled={saving}>Reload list</button></div>}
            <div className="workspace">
                <div className="form-panel">
                    <RepairForm addRepair={data => save('', 'POST', data)} saving={saving || loading} />
                    {selected && <RepairCompletion key={selected.id} repair={selected} addCompletion={complete} saving={saving} cancel={() => setSelected(null)} />}
                </div>
                <section className="list-panel">
                    <h2>Repair records</h2>
                    <div className="filters">
                        <label>Search <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ID, product, model, customer…" /></label>
                        <label>Status <select value={status} onChange={e => setStatus(e.target.value)}>
                            <option value="all">All repairs</option><option value="open">Open</option><option value="completed">Completed</option>
                        </select></label>
                    </div>
                    {loading ? <p role="status">Loading records…</p> : <RepairList repairs={filtered} onComplete={setSelected} saving={saving || loading} />}
                </section>
            </div>
        </main>
    );
}
export default App;
