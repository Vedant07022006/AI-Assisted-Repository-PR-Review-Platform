import React from 'react';
import { CheckCircle2, Clock, XCircle, GitPullRequest, Bot, AlertTriangle, ShieldCheck, ShieldAlert } from 'lucide-react';
import './ui.css';

const STATUS_MAP = {
  pending: { label: 'Pending', icon: Clock, className: 'status-pending' },
  accepted: { label: 'Accepted', icon: CheckCircle2, className: 'status-accepted' },
  rejected: { label: 'Rejected', icon: XCircle, className: 'status-rejected' },
  open: { label: 'Open', icon: GitPullRequest, className: 'status-pending' },
  merged: { label: 'Merged', icon: CheckCircle2, className: 'status-accepted' },
  closed: { label: 'Closed', icon: XCircle, className: 'status-rejected' },
  good: { label: 'Passed', icon: ShieldCheck, className: 'status-accepted' },
  bad: { label: 'Issues Found', icon: ShieldAlert, className: 'status-rejected' },
  critical: { label: 'Critical', icon: AlertTriangle, className: 'status-critical' },
  warning: { label: 'Warning', icon: AlertTriangle, className: 'status-warning' },
  suggestion: { label: 'Suggestion', icon: Bot, className: 'status-suggestion' },
};

export default function StatusBadge({ status, showIcon = true, size = 'md' }) {
  const config = STATUS_MAP[status] || { label: status, icon: Clock, className: 'status-default' };
  const Icon = config.icon;
  return (
    <span className={`status-badge ${config.className} status-${size}`}>
      {showIcon && <Icon size={size === 'sm' ? 12 : 14} />}
      <span>{config.label}</span>
    </span>
  );
}
