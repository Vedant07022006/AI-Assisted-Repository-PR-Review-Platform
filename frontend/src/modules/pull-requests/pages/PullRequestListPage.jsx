import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GitPullRequestDraft, Search } from 'lucide-react';
import Card from '../../../components/ui/Card';
import StatusBadge from '../../../components/ui/StatusBadge';
import EmptyState from '../../../components/ui/EmptyState';
import { SkeletonList } from '../../../components/ui/Skeleton';
import Avatar from '../../../components/ui/Avatar';
import { repoService } from '../../../services/repoService';
import { prService } from '../../../services/prService';
import './pull-requests.css';

export default function PullRequestListPage() {
  const [allPrs, setAllPrs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const { data: repoData } = await repoService.getAll();
        const repos = repoData.data || [];
        const prPromises = repos.map(r => prService.getByRepo(r._id).then(res => (res.data.data || []).map(pr => ({ ...pr, repoName: r.name, repoId: r._id }))).catch(() => []));
        const results = await Promise.all(prPromises);
        setAllPrs(results.flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      } catch {}
      setLoading(false);
    };
    fetchAll();
  }, []);

  const filtered = allPrs
    .filter(pr => filter === 'all' || pr.status === filter)
    .filter(pr => !search || pr.message.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="pr-list-page animate-fade-in-up">
      <div className="page-header"><h1 className="page-title">Pull Requests</h1><p className="page-subtitle">{allPrs.length} total across all repositories</p></div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="repos-search" style={{ flex: 1, minWidth: 200 }}>
          <Search size={18} className="repos-search-icon" />
          <input className="repos-search-input" placeholder="Search PRs..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="pr-filters">
          {['all', 'pending', 'accepted', 'rejected'].map(s => (
            <button key={s} className={`pr-filter-btn ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? <SkeletonList rows={6} /> : filtered.length === 0 ? (
        <EmptyState icon={GitPullRequestDraft} title="No pull requests found" description={search || filter !== 'all' ? 'Try different filters' : 'Create a PR from a repository'} />
      ) : (
        <div className="pr-list">
          {filtered.map(pr => (
            <Card key={pr._id} hover padding className="pr-card" onClick={() => navigate(`/repositories/${pr.repoId}/pr/${pr._id}`)}>
              <div className="pr-card-top">
                <div className="pr-card-info">
                  <p className="pr-card-message">{pr.message}</p>
                  <p className="pr-card-meta">
                    <Avatar name={pr.createdBy?.username || ''} size={16} /> {pr.createdBy?.username} • {pr.repoName} / {pr.file?.name} • {new Date(pr.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="pr-card-badges">
                  <StatusBadge status={pr.status} size="sm" />
                  <StatusBadge status={pr.aiResult?.status} size="sm" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
