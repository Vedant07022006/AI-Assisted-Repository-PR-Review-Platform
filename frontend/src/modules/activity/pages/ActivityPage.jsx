import React, { useState, useEffect } from 'react';
import { Activity as ActivityIcon } from 'lucide-react';
import EmptyState from '../../../components/ui/EmptyState';
import { SkeletonList } from '../../../components/ui/Skeleton';
import Avatar from '../../../components/ui/Avatar';
import Button from '../../../components/ui/Button';
import { activityService } from '../../../services/activityService';

const TYPE_COLORS = { repo_created: '#6366F1', file_created: '#22D3EE', file_updated: '#10B981', file_deleted: '#EF4444', pr_created: '#F59E0B', pr_accepted: '#10B981', pr_rejected: '#EF4444', contributor_added: '#8B5CF6', contributor_removed: '#EC4899', comment_added: '#6366F1', rule_updated: '#F59E0B' };

export default function ActivityPage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchActivity = async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await activityService.getMyActivity(p, 20);
      setActivities(p === 1 ? data.data.activities : [...activities, ...data.data.activities]);
      setTotalPages(data.data.totalPages);
      setPage(p);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchActivity(); }, []);

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <div className="page-header"><h1 className="page-title">Activity</h1><p className="page-subtitle">Your recent actions across repositories</p></div>

      {loading && page === 1 ? <SkeletonList rows={8} /> : activities.length === 0 ? (
        <EmptyState icon={ActivityIcon} title="No activity yet" description="Your actions will appear here" />
      ) : (
        <div className="activity-list">
          {activities.map(a => (
            <div key={a._id} className="activity-item">
              <div className="activity-dot" style={{ background: TYPE_COLORS[a.type] || 'var(--color-primary)' }} />
              <div style={{ flex: 1 }}>
                <p className="activity-message">{a.message}</p>
                <p className="activity-time">
                  {a.repository?.name && <span style={{ fontWeight: 500 }}>{a.repository.name} • </span>}
                  {new Date(a.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
          {page < totalPages && (
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <Button variant="secondary" size="sm" onClick={() => fetchActivity(page + 1)} loading={loading}>Load More</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
