import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, FolderGit2, GitPullRequestDraft, Bot, ShieldCheck,
  Users, Activity, BarChart3, Bell, Settings, ChevronLeft, Sparkles,
} from 'lucide-react';
import './layout.css';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/repositories', icon: FolderGit2, label: 'Repositories' },
  { to: '/pull-requests', icon: GitPullRequestDraft, label: 'Pull Requests' },
  { to: '/rules', icon: ShieldCheck, label: 'Rules & Policies' },
  { to: '/contributors', icon: Users, label: 'Contributors' },
  { to: '/activity', icon: Activity, label: 'Activity' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon"><Sparkles size={20} /></div>
          {!collapsed && <span className="sidebar-logo-text">LUMINA</span>}
        </div>
        <button className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)}>
          <ChevronLeft size={18} className={collapsed ? 'sidebar-toggle-rotated' : ''} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const isActive = item.to === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(item.to);
          return (
            <NavLink key={item.to} to={item.to} className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''}`} title={item.label}>
              <item.icon size={20} />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        {!collapsed && (
          <div className="sidebar-ai-card">
            <Bot size={18} />
            <div>
              <p className="sidebar-ai-title">AI Reviews</p>
              <p className="sidebar-ai-desc">Powered by Gemini</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
