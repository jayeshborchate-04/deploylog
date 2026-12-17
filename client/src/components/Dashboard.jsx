import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import StatsBar from './StatsBar.jsx';
import DeploymentForm from './DeploymentForm.jsx';
import DeploymentTable from './DeploymentTable.jsx';
import { ENVIRONMENTS, STATUSES } from '../constants.js';


export default function Dashboard({ user, onLogout }) {
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ search: '', environment: '', status: '' });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {...} = edit
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({ page, limit: 8 });
      Object.entries(filters).forEach(([k, v]) => v && qs.set(k, v));
      const [list, s] = await Promise.all([api.list(qs.toString()), api.stats()]);
      setData(list);
      setStats(s);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { load(); }, [load]);

  const changeFilter = (k) => (e) => { setPage(1); setFilters({ ...filters, [k]: e.target.value }); };

  const save = async (payload) => {
    if (editing?._id) await api.update(editing._id, payload);
    else await api.create(payload);
    setEditing(null);
    load();
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete ${item.service} ${item.version}?`)) return;
    try {
      await api.remove(item._id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="shell">
      <header className="topbar">
        <h1 className="brand">DeployLog</h1>
        <div className="who">
          <span>{user.name}</span>
          <button className="link" onClick={onLogout}>Log out</button>
        </div>
      </header>

      <StatsBar stats={stats} />

      <section className="toolbar">
        <input placeholder="Search by service" value={filters.search} onChange={changeFilter('search')} aria-label="Search by service" />
        <select value={filters.environment} onChange={changeFilter('environment')} aria-label="Filter by environment">
          <option value="">All environments</option>
          {ENVIRONMENTS.map((e) => <option key={e}>{e}</option>)}
        </select>
        <select value={filters.status} onChange={changeFilter('status')} aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className="primary" onClick={() => setEditing({})}>Log deployment</button>
      </section>

      {error && <p className="error" role="alert">{error}</p>}

      <DeploymentTable items={data.items} loading={loading} onEdit={setEditing} onDelete={remove} />

      <nav className="pager" aria-label="Pagination">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {data.page} of {data.pages} ({data.total} total)</span>
        <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
      </nav>

      {editing && <DeploymentForm initial={editing} onSave={save} onCancel={() => setEditing(null)} />}
    </div>
  );
}
