import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, LogOut, User, Settings, ChevronDown } from 'lucide-react';
import useAuthStore from '../../../store/authStore';
import useNotificationStore from '../../../store/notificationStore';
import Avatar from '../../../components/ui/Avatar';
import CommandPalette from './CommandPalette';
import './layout.css';

export default function TopBar() {
  const { user, logout } = useAuthStore();
  const { unreadCount, fetchUnreadCount } = useNotificationStore();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <header className="topbar">
        <button className="topbar-search" onClick={() => setShowCommandPalette(true)}>
          <Search size={16} />
          <span>Search...</span>
          <kbd className="topbar-kbd">⌘K</kbd>
        </button>

        <div className="topbar-actions">
          <button className="topbar-icon-btn" onClick={() => navigate('/notifications')}>
            <Bell size={20} />
            {unreadCount > 0 && <span className="topbar-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
          </button>

          <div className="topbar-user" ref={menuRef}>
            <button className="topbar-user-btn" onClick={() => setShowUserMenu(!showUserMenu)}>
              <Avatar name={user?.fullName || user?.username || ''} size={32} />
              <div className="topbar-user-info">
                <span className="topbar-user-name">{user?.fullName}</span>
                <span className="topbar-user-email">@{user?.username}</span>
              </div>
              <ChevronDown size={16} className={showUserMenu ? 'topbar-chevron-up' : ''} />
            </button>

            {showUserMenu && (
              <div className="topbar-menu animate-fade-in">
                <button className="topbar-menu-item" onClick={() => { navigate('/settings'); setShowUserMenu(false); }}>
                  <User size={16} /> Profile
                </button>
                <button className="topbar-menu-item" onClick={() => { navigate('/settings'); setShowUserMenu(false); }}>
                  <Settings size={16} /> Settings
                </button>
                <div className="topbar-menu-divider" />
                <button className="topbar-menu-item topbar-menu-danger" onClick={handleLogout}>
                  <LogOut size={16} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <CommandPalette isOpen={showCommandPalette} onClose={() => setShowCommandPalette(false)} />
    </>
  );
}
