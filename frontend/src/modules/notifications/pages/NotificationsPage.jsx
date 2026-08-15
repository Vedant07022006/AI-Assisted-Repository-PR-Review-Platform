import React, { useState, useEffect } from 'react';
import { Bell, Check, CheckCheck, Trash2, GitPullRequestDraft, MessageSquare, Users } from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Avatar from '../../../components/ui/Avatar';
import EmptyState from '../../../components/ui/EmptyState';
import { SkeletonList } from '../../../components/ui/Skeleton';
import { notificationService } from '../../../services/notificationService';
import useNotificationStore from '../../../store/notificationStore';
import toast from 'react-hot-toast';
import './notifications.css';

const TYPE_ICONS = { pr_created: GitPullRequestDraft, pr_accepted: Check, pr_rejected: Bell, comment_added: MessageSquare, contributor_added: Users, contributor_removed: Users };

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { fetchUnreadCount } = useNotificationStore();

  const fetch = async () => {
    try { const { data } = await notificationService.getAll(); setNotifications(data.data?.notifications || []); } catch {}
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const handleMarkRead = async (id) => {
    try { await notificationService.markAsRead(id); fetch(); fetchUnreadCount(); } catch {}
  };

  const handleMarkAllRead = async () => {
    try { await notificationService.markAllAsRead(); fetch(); fetchUnreadCount(); toast.success('All marked as read'); } catch {}
  };

  const handleDelete = async (id) => {
    try { await notificationService.delete(id); fetch(); fetchUnreadCount(); } catch {}
  };

  const handleDeleteAll = async () => {
    try { await notificationService.deleteAll(); fetch(); fetchUnreadCount(); toast.success('All notifications deleted'); } catch {}
  };

  return (
    <div className="notifications-page animate-fade-in-up">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div><h1 className="page-title">Notifications</h1><p className="page-subtitle">{notifications.filter(n => !n.isRead).length} unread</p></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" size="sm" icon={CheckCheck} onClick={handleMarkAllRead}>Mark All Read</Button>
          <Button variant="ghost" size="sm" icon={Trash2} onClick={handleDeleteAll}>Clear All</Button>
        </div>
      </div>

      {loading ? <SkeletonList rows={6} /> : notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" description="You're all caught up!" />
      ) : (
        <div className="notif-list">
          {notifications.map(n => {
            const Icon = TYPE_ICONS[n.type] || Bell;
            return (
              <div key={n._id} className={`notif-item ${!n.isRead ? 'notif-unread' : ''}`}>
                <div className="notif-icon-wrap"><Icon size={18} /></div>
                <div className="notif-body">
                  <p className="notif-message">{n.message}</p>
                  <p className="notif-meta">{n.repository?.name && <span>{n.repository.name}</span>} • {new Date(n.createdAt).toLocaleString()}</p>
                </div>
                <div className="notif-actions">
                  {!n.isRead && <button title="Mark read" onClick={() => handleMarkRead(n._id)}><Check size={16} /></button>}
                  <button title="Delete" onClick={() => handleDelete(n._id)}><Trash2 size={16} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
