import React from 'react';
import { Inbox } from 'lucide-react';
import './ui.css';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon"><Icon size={48} strokeWidth={1.2} /></div>
      <h3 className="empty-state-title">{title || 'Nothing here yet'}</h3>
      {description && <p className="empty-state-desc">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
