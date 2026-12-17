import { useState } from 'react';
import { ENVIRONMENTS, STATUSES } from '../constants.js';

// datetime-local needs "YYYY-MM-DDTHH:mm" in local time
const toLocalInput = (d) => {
  const date = d ? new Date(d) : new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function DeploymentForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    service: initial.service || '',
    environment: initial.environment || 'staging',
    version: initial.version || '',
    status: initial.status || 'in-progress',
    notes: initial.notes || '',
    deployedAt: toLocalInput(initial.deployedAt),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.service.trim() || !form.version.trim()) {
      setError('Service and version are required.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSave({ ...form, deployedAt: new Date(form.deployedAt).toISOString() });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Deployment form">
      <form className="card modal" onSubmit={submit} noValidate>
        <h2>{initial._id ? 'Edit deployment' : 'Log deployment'}</h2>
        <label>Service
          <input value={form.service} onChange={set('service')} placeholder="payments-api" maxLength={80} />
        </label>
        <div className="row">
          <label>Version
            <input value={form.version} onChange={set('version')} placeholder="v1.4.0" maxLength={40} />
          </label>
          <label>Environment
            <select value={form.environment} onChange={set('environment')}>
              {ENVIRONMENTS.map((e) => <option key={e}>{e}</option>)}
            </select>
          </label>
        </div>
        <div className="row">
          <label>Status
            <select value={form.status} onChange={set('status')}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>Deployed at
            <input type="datetime-local" value={form.deployedAt} onChange={set('deployedAt')} />
          </label>
        </div>
        <label>Notes
          <textarea rows={3} value={form.notes} onChange={set('notes')} maxLength={500} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row end">
          <button type="button" onClick={onCancel}>Cancel</button>
          <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save deployment'}</button>
        </div>
      </form>
    </div>
  );
}
