import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, FolderGit2, Lock, Globe, Users, GitPullRequestDraft } from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { SkeletonCard } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import Avatar from '../../../components/ui/Avatar';
import { repoService } from '../../../services/repoService';
import './repositories.css';

export default function RepositoryListPage() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRepos = async () => {
      try {
        const { data } = await repoService.getAll();
        setRepos(data.data || []);
      } catch {}
      setLoading(false);
    };
    fetchRepos();
  }, []);

  const filtered = repos.filter(r => r.name.toLowerCase().includes(search.toLowerCase()) || r.description?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="repos-page animate-fade-in-up">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div><h1 className="page-title">Repositories</h1><p className="page-subtitle">{repos.length} repositories</p></div>
        <Button icon={Plus} onClick={() => navigate('/repositories/new')}>New Repository</Button>
      </div>

      <div className="repos-search">
        <Search size={18} className="repos-search-icon" />
        <input className="repos-search-input" placeholder="Search repositories..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="repos-grid">{[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={FolderGit2} title="No repositories found" description={search ? 'Try a different search term' : 'Create your first repository to get started'} action={!search && <Button icon={Plus} onClick={() => navigate('/repositories/new')}>Create Repository</Button>} />
      ) : (
        <div className="repos-grid">
          {filtered.map(repo => (
            <Card key={repo._id} hover padding className="repo-card" onClick={() => navigate(`/repositories/${repo._id}`)}>
              <div className="repo-card-header">
                <div className="repo-card-icon"><FolderGit2 size={18} /></div>
                <div className="repo-card-name-group">
                  <h3 className="repo-card-name">{repo.name}</h3>
                  <Badge variant={repo.visibility === 'public' ? 'info' : 'default'} size="sm">
                    {repo.visibility === 'public' ? <Globe size={10} /> : <Lock size={10} />}
                    {repo.visibility}
                  </Badge>
                </div>
              </div>
              {repo.description && <p className="repo-card-desc">{repo.description}</p>}
              <div className="repo-card-meta">
                <span className="repo-card-meta-item"><Users size={14} /> {repo.contributors?.length || 0}</span>
                <span className="repo-card-meta-item"><GitPullRequestDraft size={14} /> PRs</span>
              </div>
              <div className="repo-card-footer">
                <div className="repo-card-owner">
                  <Avatar name={repo.owner?.username || ''} size={20} />
                  <span>{repo.owner?.username}</span>
                </div>
                <span className="repo-card-date">{new Date(repo.createdAt).toLocaleDateString()}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
