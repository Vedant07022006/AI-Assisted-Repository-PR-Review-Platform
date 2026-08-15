import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, FolderGit2, GitPullRequestDraft, Bell, Settings } from 'lucide-react';
import './layout.css';

const MOBILE_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Home' },
  { to: '/repositories', icon: FolderGit2, label: 'Repos' },
  { to: '/pull-requests', icon: GitPullRequestDraft, label: 'PRs' },
  { to: '/notifications', icon: Bell, label: 'Alerts' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function MobileNav() {
  const location = useLocation();

  return (
    <nav className="mobile-nav">
      {MOBILE_ITEMS.map((item) => {
        const isActive = item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);
        return (
          <NavLink key={item.to} to={item.to} className={`mobile-nav-item ${isActive ? 'mobile-nav-active' : ''}`}>
            <item.icon size={20} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
