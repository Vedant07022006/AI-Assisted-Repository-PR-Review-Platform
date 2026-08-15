import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bot, MessageSquare, CheckCircle2, XCircle, AlertTriangle, Lightbulb, FileText, Send, Trash2, Edit3 } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import StatusBadge from '../../../components/ui/StatusBadge';
import Badge from '../../../components/ui/Badge';
import Avatar from '../../../components/ui/Avatar';
import Tabs from '../../../components/ui/Tabs';
import { Skeleton } from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { prService } from '../../../services/prService';
import { fileService } from '../../../services/fileService';
import { repoService } from '../../../services/repoService';
import { commentService } from '../../../services/commentService';
import useAuthStore from '../../../store/authStore';
import toast from 'react-hot-toast';
import './pull-requests.css';

export default function PullRequestDetailPage() {
  const { repoId, prId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [pr, setPr] = useState(null);
  const [file, setFile] = useState(null);
  const [repo, setRepo] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [editingComment, setEditingComment] = useState(null);
  const [editText, setEditText] = useState('');
  const [deleteCommentId, setDeleteCommentId] = useState(null);

  useEffect(() => { fetchAll(); }, [prId, repoId]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [repoRes, prsRes] = await Promise.all([
        repoService.getById(repoId),
        prService.getByRepo(repoId),
      ]);
      setRepo(repoRes.data.data);
      const foundPR = (prsRes.data.data || []).find(p => p._id === prId);
      setPr(foundPR);
      if (foundPR) {
        const [fileRes, commRes] = await Promise.all([
          fileService.getById(foundPR.file?._id || foundPR.file),
          commentService.getByPR(prId),
        ]);
        setFile(fileRes.data.data);
        setComments(commRes.data.data?.comments || []);
      }
    } catch {}
    setLoading(false);
  };

  const handleReview = async (action) => {
    try { await prService.review(prId, { action }); toast.success(`PR ${action}ed`); fetchAll(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleAddComment = async (e) => {
    e.preventDefault(); if (!commentText.trim()) return;
    setCommentLoading(true);
    try { await commentService.add(prId, { content: commentText }); setCommentText(''); fetchAll(); toast.success('Comment added'); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setCommentLoading(false);
  };

  const handleEditComment = async (commentId) => {
    try { await commentService.edit(commentId, { content: editText }); setEditingComment(null); fetchAll(); toast.success('Updated'); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDeleteComment = async () => {
    try { await commentService.delete(deleteCommentId); setDeleteCommentId(null); fetchAll(); toast.success('Deleted'); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div><Skeleton height="32px" width="50%" /><div style={{ marginTop: 20 }}><Skeleton height="500px" /></div></div>;
  if (!pr) return <EmptyState title="Pull Request not found" />;

  const isOwner = repo?.owner?._id === user?._id;
  const ai = pr.aiResult || {};
  const ruleResult = pr.ruleResult || {};
  const criticalCount = (ai.issues || []).filter(i => i.type === 'critical').length;
  const warningCount = (ai.issues || []).filter(i => i.type === 'warning').length;
  const suggestionCount = (ai.issues || []).filter(i => i.type === 'suggestion').length;

  /* Diff computation */
  const oldLines = (file?.content || '').split('\n');
  const newLines = (pr.newContent || '').split('\n');
  const maxLines = Math.max(oldLines.length, newLines.length);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FileText, content: (
      <div className="pr-overview">
        <Card padding>
          <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
          <CardContent>
            <div className="pr-overview-grid">
              <div><span className="pr-overview-label">File</span><span className="pr-overview-value">{pr.file?.name || file?.name}</span></div>
              <div><span className="pr-overview-label">Author</span><span className="pr-overview-value">{pr.createdBy?.username}</span></div>
              <div><span className="pr-overview-label">Status</span><StatusBadge status={pr.status} /></div>
              <div><span className="pr-overview-label">AI Review</span><StatusBadge status={ai.status} /></div>
              <div><span className="pr-overview-label">Rules</span>{ruleResult.passed ? <Badge variant="success" size="sm">All Passed</Badge> : <Badge variant="danger" size="sm">{ruleResult.issues?.length} Violations</Badge>}</div>
              <div><span className="pr-overview-label">Created</span><span className="pr-overview-value">{new Date(pr.createdAt).toLocaleString()}</span></div>
            </div>
            {ruleResult.issues?.length > 0 && (
              <div className="rule-issues-list">
                <h4 style={{ marginBottom: 8, fontSize: 'var(--text-sm)' }}>Rule Violations</h4>
                {ruleResult.issues.map((issue, i) => (
                  <div key={i} className="rule-issue-item"><AlertTriangle size={14} /><span>{issue}</span></div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )},
    { id: 'diff', label: 'Files Changed', icon: FileText, content: (
      <div className="diff-container">
        <div className="diff-header">
          <FileText size={16} /><span className="diff-filename">{pr.file?.name || file?.name}</span>
          <span className="diff-stats"><span className="diff-added">+{newLines.length}</span> <span className="diff-removed">-{oldLines.length}</span></span>
        </div>
        <div className="diff-content">
          <table className="diff-table">
            <tbody>
              {Array.from({ length: maxLines }).map((_, i) => {
                const oldLine = oldLines[i] ?? '';
                const newLine = newLines[i] ?? '';
                const isAdded = i >= oldLines.length;
                const isRemoved = i >= newLines.length;
                const isChanged = !isAdded && !isRemoved && oldLine !== newLine;
                return (
                  <React.Fragment key={i}>
                    {(isRemoved || isChanged) && (
                      <tr className="diff-line diff-line-removed">
                        <td className="diff-line-num">{i + 1}</td>
                        <td className="diff-line-num"></td>
                        <td className="diff-line-indicator">-</td>
                        <td className="diff-line-content"><code>{oldLine}</code></td>
                      </tr>
                    )}
                    {(isAdded || isChanged) && (
                      <tr className="diff-line diff-line-added">
                        <td className="diff-line-num"></td>
                        <td className="diff-line-num">{i + 1}</td>
                        <td className="diff-line-indicator">+</td>
                        <td className="diff-line-content"><code>{newLine}</code></td>
                      </tr>
                    )}
                    {!isAdded && !isRemoved && !isChanged && (
                      <tr className="diff-line">
                        <td className="diff-line-num">{i + 1}</td>
                        <td className="diff-line-num">{i + 1}</td>
                        <td className="diff-line-indicator"></td>
                        <td className="diff-line-content"><code>{newLine}</code></td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    )},
    { id: 'ai-review', label: 'AI Review', icon: Bot, content: (
      <div className="ai-review-section">
        <div className="ai-review-header-card">
          <div className="ai-score-circle" data-status={ai.status}>
            <Bot size={28} />
            <span className="ai-score-label">{ai.status === 'good' ? 'Passed' : 'Issues Found'}</span>
          </div>
          <div className="ai-score-stats">
            <div className="ai-score-stat ai-stat-critical"><span className="ai-stat-count">{criticalCount}</span><span className="ai-stat-label">Critical</span></div>
            <div className="ai-score-stat ai-stat-warning"><span className="ai-stat-count">{warningCount}</span><span className="ai-stat-label">Warnings</span></div>
            <div className="ai-score-stat ai-stat-suggestion"><span className="ai-stat-count">{suggestionCount}</span><span className="ai-stat-label">Suggestions</span></div>
          </div>
        </div>

        {ai.summary && (
          <Card padding><CardHeader><CardTitle>Summary</CardTitle></CardHeader><CardContent><p>{ai.summary}</p></CardContent></Card>
        )}

        {ai.issues?.length > 0 && (
          <div className="ai-issues-list">
            <h3 style={{ fontSize: 'var(--text-md)', fontWeight: 600, marginBottom: 12 }}>Key Findings</h3>
            {ai.issues.map((issue, i) => (
              <Card key={i} padding className={`ai-issue-card ai-issue-${issue.type}`}>
                <div className="ai-issue-header">
                  <StatusBadge status={issue.type} />
                  <span className="ai-issue-title">{issue.issue}</span>
                </div>
                {issue.why && <div className="ai-issue-detail"><strong>Why:</strong> {issue.why}</div>}
                {issue.fix && <div className="ai-issue-detail ai-issue-fix"><strong>Fix:</strong> {issue.fix}</div>}
              </Card>
            ))}
          </div>
        )}

        {ai.improvements?.length > 0 && (
          <Card padding>
            <CardHeader><CardTitle>Improvements</CardTitle></CardHeader>
            <CardContent>
              <ul className="ai-improvements">{ai.improvements.map((imp, i) => <li key={i}><Lightbulb size={14} /><span>{imp}</span></li>)}</ul>
            </CardContent>
          </Card>
        )}

        {ai.commitMessageFeedback && (
          <Card padding>
            <CardHeader><CardTitle>Commit Message Feedback</CardTitle></CardHeader>
            <CardContent><div className="ai-commit-feedback"><CheckCircle2 size={16} /><span>{ai.commitMessageFeedback}</span></div></CardContent>
          </Card>
        )}
      </div>
    )},
    { id: 'comments', label: 'Comments', icon: MessageSquare, count: comments.length, content: (
      <div className="comments-section">
        {comments.length === 0 ? <EmptyState icon={MessageSquare} title="No comments yet" description="Be the first to comment on this PR" /> : (
          <div className="comments-list">
            {comments.map(c => (
              <div key={c._id} className="comment-item">
                <Avatar name={c.author?.username || ''} size={32} />
                <div className="comment-body">
                  <div className="comment-header">
                    <span className="comment-author">{c.author?.username}</span>
                    {c.isEdited && <Badge size="sm">edited</Badge>}
                    <span className="comment-time">{new Date(c.createdAt).toLocaleString()}</span>
                  </div>
                  {editingComment === c._id ? (
                    <div className="comment-edit">
                      <textarea className="input-field" rows={3} value={editText} onChange={e => setEditText(e.target.value)} />
                      <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                        <Button size="sm" onClick={() => handleEditComment(c._id)}>Save</Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingComment(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <p className="comment-content">{c.content}</p>
                  )}
                  {c.author?._id === user?._id && editingComment !== c._id && (
                    <div className="comment-actions">
                      <button onClick={() => { setEditingComment(c._id); setEditText(c.content); }}><Edit3 size={13} /></button>
                      <button onClick={() => setDeleteCommentId(c._id)}><Trash2 size={13} /></button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        <form className="comment-form" onSubmit={handleAddComment}>
          <Avatar name={user?.fullName || user?.username || ''} size={32} />
          <div className="comment-form-input">
            <textarea className="input-field" rows={2} placeholder="Write a comment..." value={commentText} onChange={e => setCommentText(e.target.value)} required />
            <Button type="submit" size="sm" icon={Send} loading={commentLoading} disabled={!commentText.trim()}>Comment</Button>
          </div>
        </form>
        <ConfirmDialog isOpen={!!deleteCommentId} onClose={() => setDeleteCommentId(null)} onConfirm={handleDeleteComment} title="Delete Comment" message="Are you sure you want to delete this comment?" />
      </div>
    )},
  ];

  return (
    <div className="pr-detail animate-fade-in-up">
      <button className="pr-back-btn" onClick={() => navigate(`/repositories/${repoId}`)}>
        <ArrowLeft size={18} /> Back to Repository
      </button>

      <div className="pr-detail-header">
        <div className="pr-detail-title">
          <h1 className="page-title">{pr.message}</h1>
          <div className="pr-detail-badges">
            <StatusBadge status={pr.status} />
            <StatusBadge status={ai.status} />
          </div>
        </div>
        <div className="pr-detail-meta">
          <Avatar name={pr.createdBy?.username || ''} size={24} />
          <span>{pr.createdBy?.username}</span>
          <span className="pr-detail-separator">•</span>
          <span>{pr.file?.name || file?.name}</span>
          <span className="pr-detail-separator">•</span>
          <span>{new Date(pr.createdAt).toLocaleDateString()}</span>
        </div>
        {isOwner && pr.status === 'pending' && (
          <div className="pr-detail-actions">
            <Button variant="success" icon={CheckCircle2} onClick={() => handleReview('accept')}>Accept PR</Button>
            <Button variant="danger" icon={XCircle} onClick={() => handleReview('reject')}>Reject PR</Button>
          </div>
        )}
      </div>

      <Tabs tabs={tabs} defaultTab="overview" />
    </div>
  );
}
