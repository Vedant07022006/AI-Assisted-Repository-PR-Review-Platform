import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FileText, GitPullRequestDraft, Users, Activity, BarChart3, ShieldCheck, Settings, Trash2, FolderGit2, Plus } from 'lucide-react';
import Tabs from '../../../components/ui/Tabs';
import Card, { CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import StatusBadge from '../../../components/ui/StatusBadge';
import Avatar from '../../../components/ui/Avatar';
import EmptyState from '../../../components/ui/EmptyState';
import Modal from '../../../components/ui/Modal';
import Input from '../../../components/ui/Input';
import Toggle from '../../../components/ui/Toggle';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { Skeleton } from '../../../components/ui/Skeleton';
import { repoService } from '../../../services/repoService';
import { fileService } from '../../../services/fileService';
import { prService } from '../../../services/prService';
import { contributorService } from '../../../services/contributorService';
import { activityService } from '../../../services/activityService';
import { statsService } from '../../../services/statsService';
import useAuthStore from '../../../store/authStore';
import toast from 'react-hot-toast';
import './repositories.css';

export default function RepositoryDetailPage() {
  const { repoId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [repo, setRepo] = useState(null);
  const [files, setFiles] = useState([]);
  const [prs, setPrs] = useState([]);
  const [contributors, setContributors] = useState({ owner: null, contributors: [] });
  const [activities, setActivities] = useState([]);
  const [repoStats, setRepoStats] = useState(null);
  const [rules, setRules] = useState({ allowedRules: {}, activeRules: {} });
  const [loading, setLoading] = useState(true);
  const [showCreateFile, setShowCreateFile] = useState(false);
  const [showCreatePR, setShowCreatePR] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileForm, setFileForm] = useState({ name: '', content: '', message: '' });
  const [prForm, setPrForm] = useState({ content: '', message: '' });
  const [inviteUsername, setInviteUsername] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const isOwner = repo?.owner?._id === user?._id;

  useEffect(() => { fetchAll(); }, [repoId]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [repoRes, filesRes, prsRes, contribRes, actRes, rulesRes] = await Promise.allSettled([
        repoService.getById(repoId),
        fileService.getByRepo(repoId),
        prService.getByRepo(repoId),
        contributorService.getAll(repoId),
        activityService.getRepoActivity(repoId),
        repoService.getRules(repoId),
      ]);
      if (repoRes.status === 'fulfilled') setRepo(repoRes.value.data.data);
      if (filesRes.status === 'fulfilled') setFiles(filesRes.value.data.data || []);
      if (prsRes.status === 'fulfilled') setPrs(prsRes.value.data.data || []);
      if (contribRes.status === 'fulfilled') setContributors(contribRes.value.data.data || { owner: null, contributors: [] });
      if (actRes.status === 'fulfilled') setActivities(actRes.value.data.data?.activities || []);
      if (rulesRes.status === 'fulfilled') setRules(rulesRes.value.data.data || { allowedRules: {}, activeRules: {} });
      try { const s = await statsService.getRepoStats(repoId); setRepoStats(s.data.data); } catch {}
    } catch {}
    setLoading(false);
  };

  const handleCreateFile = async (e) => {
    e.preventDefault(); setActionLoading(true);
    try {
      await fileService.create(repoId, fileForm);
      toast.success('File created!'); setShowCreateFile(false); setFileForm({ name: '', content: '', message: '' }); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setActionLoading(false);
  };

  const handleCreatePR = async (e) => {
    e.preventDefault(); if (!selectedFile) return; setActionLoading(true);
    try {
      await prService.create(selectedFile._id, prForm);
      toast.success('PR created with AI review!'); setShowCreatePR(false); setPrForm({ content: '', message: '' }); setSelectedFile(null); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setActionLoading(false);
  };

  const handleInvite = async (e) => {
    e.preventDefault(); setActionLoading(true);
    try {
      await contributorService.invite(repoId, { username: inviteUsername });
      toast.success('Invitation sent!'); setShowInvite(false); setInviteUsername(''); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setActionLoading(false);
  };

  const handleDeleteRepo = async () => {
    setActionLoading(true);
    try { await repoService.delete(repoId); toast.success('Repository deleted'); navigate('/repositories'); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setActionLoading(false);
  };

  const handleToggleRule = async (rule, currentlyActive) => {
    try {
      const ruleConfig = rules.allowedRules[rule];
      if (currentlyActive) {
        await repoService.update(repoId, { rulesToDelete: [rule] });
      } else {
        await repoService.update(repoId, { rulesToAdd: [{ rule, value: ruleConfig?.default ?? (ruleConfig?.type === 'boolean' ? true : 5) }] });
      }
      toast.success('Rule updated'); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleReviewPR = async (prId, action) => {
    try {
      await prService.review(prId, { action });
      toast.success(`PR ${action}ed`); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="repos-page"><Skeleton height="32px" width="40%" /><div style={{ marginTop: 16 }}><Skeleton height="400px" /></div></div>;
  if (!repo) return <EmptyState title="Repository not found" />;

  const tabs = [
    { id: 'files', label: 'Files', icon: FileText, count: files.length, content: (
      <div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
          <Button size="sm" icon={Plus} onClick={() => setShowCreateFile(true)}>Add File</Button>
        </div>
        {files.length === 0 ? <EmptyState icon={FileText} title="No files yet" description="Add your first file to this repository" /> : (
          <div className="files-list">
            {files.map(f => (
              <div key={f._id} className="file-item">
                <FileText size={18} className="file-item-icon" />
                <div className="file-item-info">
                  <p className="file-item-name">{f.name}</p>
                  <p className="file-item-meta">{f.versionsCount} versions • {(f.size / 1024).toFixed(1)} KB</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => { setSelectedFile(f); setShowCreatePR(true); setPrForm({ content: f.content || '', message: '' }); }}>
                  <GitPullRequestDraft size={14} /> Create PR
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    )},
    { id: 'prs', label: 'Pull Requests', icon: GitPullRequestDraft, count: prs.length, content: (
      <div>
        {prs.length === 0 ? <EmptyState icon={GitPullRequestDraft} title="No pull requests" /> : (
          <div className="pr-list">
            {prs.map(pr => (
              <Card key={pr._id} hover padding className="pr-card" onClick={() => navigate(`/repositories/${repoId}/pr/${pr._id}`)}>
                <div className="pr-card-top">
                  <div className="pr-card-info">
                    <p className="pr-card-message">{pr.message}</p>
                    <p className="pr-card-meta">by {pr.createdBy?.username} on {pr.file?.name} • {new Date(pr.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="pr-card-badges">
                    <StatusBadge status={pr.status} size="sm" />
                    <StatusBadge status={pr.aiResult?.status} size="sm" />
                  </div>
                </div>
                {isOwner && pr.status === 'pending' && (
                  <div className="pr-card-actions" onClick={e => e.stopPropagation()}>
                    <Button size="sm" variant="success" onClick={() => handleReviewPR(pr._id, 'accept')}>Accept</Button>
                    <Button size="sm" variant="danger" onClick={() => handleReviewPR(pr._id, 'reject')}>Reject</Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    )},
    { id: 'rules', label: 'Rules', icon: ShieldCheck, content: (
      <div className="rules-grid">
        {Object.entries(rules.allowedRules).map(([rule, config]) => {
          const isActive = rules.activeRules[rule] !== undefined;
          return (
            <Card key={rule} padding className="rule-card">
              <Toggle label={rule.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} description={`Type: ${config.type} | Default: ${config.default}`} checked={isActive} onChange={() => handleToggleRule(rule, isActive)} disabled={!isOwner} />
              {isActive && <div className="rule-value">Active value: <strong>{String(rules.activeRules[rule])}</strong></div>}
            </Card>
          );
        })}
      </div>
    )},
    { id: 'contributors', label: 'Contributors', icon: Users, count: (contributors.contributors?.length || 0) + 1, content: (
      <div>
        {isOwner && <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}><Button size="sm" icon={Plus} onClick={() => setShowInvite(true)}>Invite</Button></div>}
        <div className="contributors-list">
          {contributors.owner && (
            <div className="contributor-item">
              <Avatar name={contributors.owner.username} size={36} />
              <div><p className="contributor-name">{contributors.owner.username}</p><p className="contributor-meta">{contributors.owner.email}</p></div>
              <Badge variant="primary" size="sm">Owner</Badge>
            </div>
          )}
          {contributors.contributors?.map(c => (
            <div key={c._id} className="contributor-item">
              <Avatar name={c.username} size={36} />
              <div><p className="contributor-name">{c.username}</p><p className="contributor-meta">{c.email}</p></div>
              <Badge size="sm">Contributor</Badge>
            </div>
          ))}
        </div>
      </div>
    )},
    { id: 'activity', label: 'Activity', icon: Activity, content: (
      <div className="activity-list">
        {activities.length === 0 ? <EmptyState icon={Activity} title="No activity yet" /> : activities.map(a => (
          <div key={a._id} className="activity-item">
            <div className="activity-dot" />
            <div><p className="activity-message">{a.message}</p><p className="activity-time">{new Date(a.createdAt).toLocaleString()}</p></div>
          </div>
        ))}
      </div>
    )},
  ];

  return (
    <div className="repo-detail animate-fade-in-up">
      <div className="repo-detail-header">
        <div className="repo-detail-title-row">
          <FolderGit2 size={24} />
          <h1 className="page-title">{repo.name}</h1>
          <Badge variant={repo.visibility === 'public' ? 'info' : 'default'} size="sm">{repo.visibility}</Badge>
        </div>
        {repo.description && <p className="page-subtitle">{repo.description}</p>}
        {isOwner && <div style={{ marginTop: 12 }}><Button variant="danger" size="sm" icon={Trash2} onClick={() => setShowDelete(true)}>Delete</Button></div>}
      </div>

      <Tabs tabs={tabs} defaultTab="files" />

      {/* Create File Modal */}
      <Modal isOpen={showCreateFile} onClose={() => setShowCreateFile(false)} title="Create File" size="lg">
        <form onSubmit={handleCreateFile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="File Name" placeholder="index.js" value={fileForm.name} onChange={e => setFileForm({ ...fileForm, name: e.target.value })} required />
          <div className="input-group"><label className="input-label">Content</label><textarea className="input-field code-textarea" rows={10} placeholder="// Write your code here..." value={fileForm.content} onChange={e => setFileForm({ ...fileForm, content: e.target.value })} required /></div>
          <Input label="Commit Message" placeholder="Initial commit" value={fileForm.message} onChange={e => setFileForm({ ...fileForm, message: e.target.value })} required />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}><Button variant="ghost" type="button" onClick={() => setShowCreateFile(false)}>Cancel</Button><Button type="submit" loading={actionLoading}>Create File</Button></div>
        </form>
      </Modal>

      {/* Create PR Modal */}
      <Modal isOpen={showCreatePR} onClose={() => { setShowCreatePR(false); setSelectedFile(null); }} title={`Create PR — ${selectedFile?.name || ''}`} size="lg">
        <form onSubmit={handleCreatePR} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="input-group"><label className="input-label">New Content</label><textarea className="input-field code-textarea" rows={12} value={prForm.content} onChange={e => setPrForm({ ...prForm, content: e.target.value })} required /></div>
          <Input label="Commit Message" placeholder="Fix: resolve edge case" value={prForm.message} onChange={e => setPrForm({ ...prForm, message: e.target.value })} required />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}><Button variant="ghost" type="button" onClick={() => setShowCreatePR(false)}>Cancel</Button><Button variant="ai" type="submit" loading={actionLoading}>Create PR with AI Review</Button></div>
        </form>
      </Modal>

      {/* Invite Modal */}
      <Modal isOpen={showInvite} onClose={() => setShowInvite(false)} title="Invite Contributor">
        <form onSubmit={handleInvite} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="Username" placeholder="Enter username to invite" value={inviteUsername} onChange={e => setInviteUsername(e.target.value)} required />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}><Button variant="ghost" type="button" onClick={() => setShowInvite(false)}>Cancel</Button><Button type="submit" loading={actionLoading}>Send Invitation</Button></div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={showDelete} onClose={() => setShowDelete(false)} onConfirm={handleDeleteRepo} title="Delete Repository" message={`Are you sure you want to delete "${repo.name}"? All files and pull requests will be permanently removed.`} loading={actionLoading} />
    </div>
  );
}
