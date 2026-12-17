export default function StatsBar({ stats }) {
  if (!stats) return null;
  const s = stats.byStatus || {};
  return (
    <section className="stats" aria-label="Deployment summary">
      <div><strong>{stats.total}</strong><span>deployments logged</span></div>
      <div><strong>{stats.successRate}%</strong><span>of finished deploys succeeded</span></div>
      <div><strong>{s.failed || 0}</strong><span>failed</span></div>
      <div><strong>{s['rolled-back'] || 0}</strong><span>rolled back</span></div>
      <div><strong>{stats.byEnvironment?.production || 0}</strong><span>to production</span></div>
    </section>
  );
}
