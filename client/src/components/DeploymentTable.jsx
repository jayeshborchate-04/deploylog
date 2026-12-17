const fmt = (d) => new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

export default function DeploymentTable({ items, loading, onEdit, onDelete }) {
  if (loading) return <p className="center-note">Loading deployments…</p>;
  if (!items.length) {
    return <p className="center-note">No deployments match. Log your first one with “Log deployment”.</p>;
  }
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Service</th><th>Version</th><th>Environment</th><th>Status</th><th>Deployed</th><th>Notes</th><th></th></tr>
        </thead>
        <tbody>
          {items.map((d) => (
            <tr key={d._id}>
              <td>{d.service}</td>
              <td className="mono">{d.version}</td>
              <td>{d.environment}</td>
              <td><span className={`badge ${d.status}`}>{d.status}</span></td>
              <td>{fmt(d.deployedAt)}</td>
              <td className="notes">{d.notes}</td>
              <td className="actions">
                <button className="link" onClick={() => onEdit(d)}>Edit</button>
                <button className="link danger" onClick={() => onDelete(d)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
