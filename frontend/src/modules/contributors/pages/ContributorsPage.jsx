import React, { useState, useEffect } from 'react';
import { Users, Search } from 'lucide-react';
import Avatar from '../../../components/ui/Avatar';
import Badge from '../../../components/ui/Badge';
import EmptyState from '../../../components/ui/EmptyState';
import { SkeletonList } from '../../../components/ui/Skeleton';
import { repoService } from '../../../services/repoService';
import { contributorService } from '../../../services/contributorService';

export default function ContributorsPage() {
  const [repos, setRepos] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState('');
  const [contribs, setContribs] = useState({ owner: null, contributors: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    repoService.getAll().then(r => { const all = r.data.data || []; setRepos(all); if (all.length > 0) setSelectedRepo(all[0]._id); }).catch(() => {});
  }, []);

  useEffect(() => { if (selectedRepo) fetchContribs(); }, [selectedRepo]);

  const fetchContribs = async () => {
    setLoading(true);
    try { const { data } = await contributorService.getAll(selectedRepo); setContribs(data.data || {}); } catch {}
    setLoading(false);
  };

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <div className="page-header"><h1 className="page-title">Contributors</h1><p className="page-subtitle">View collaborators across repositories</p></div>

      <div style={{ maxWidth: 300 }}>
        <label className="input-label" style={{ marginBottom: 6, display: 'block' }}>Select Repository</label>
        <select className="input-field" value={selectedRepo} onChange={e => setSelectedRepo(e.target.value)} style={{ padding: '10px 14px', background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', width: '100%' }}>
          {repos.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
        </select>
      </div>

      {loading ? <SkeletonList rows={4} /> : (
        <div className="contributors-list">
          {contribs.owner && (
            <div className="contributor-item" style={{ padding: 16, background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-xl)' }}>
              <Avatar name={contribs.owner.username} size={40} />
              <div style={{ flex: 1 }}><p className="contributor-name">{contribs.owner.username}</p><p className="contributor-meta">{contribs.owner.email}</p></div>
              <Badge variant="primary" size="sm">Owner</Badge>
            </div>
          )}
          {contribs.contributors?.length > 0 ? contribs.contributors.map(c => (
            <div key={c._id} className="contributor-item" style={{ padding: 16, background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-xl)' }}>
              <Avatar name={c.username} size={40} />
              <div style={{ flex: 1 }}><p className="contributor-name">{c.username}</p><p className="contributor-meta">{c.email}</p></div>
              <Badge size="sm">Contributor</Badge>
            </div>
          )) : (
            <EmptyState icon={Users} title="No contributors" description="Invite contributors from the repository settings" />
          )}
        </div>
      )}
    </div>
  );
}
