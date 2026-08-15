import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FolderGit2, GitPullRequestDraft, User, FileText, ArrowRight } from 'lucide-react';
import { searchService } from '../../../services/searchService';
import { useDebounce } from '../../../hooks/useDebounce';
import './layout.css';

const TYPE_ICONS = {
  repositories: FolderGit2,
  users: User,
  files: FileText,
  pullRequests: GitPullRequestDraft,
};

export default function CommandPalette({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults(null);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!debouncedQuery.trim()) { setResults(null); return; }
    const fetchResults = async () => {
      setLoading(true);
      try {
        const { data } = await searchService.global(debouncedQuery);
        setResults(data.data);
      } catch { setResults(null); }
      setLoading(false);
    };
    fetchResults();
  }, [debouncedQuery]);

  const handleSelect = (type, item) => {
    onClose();
    if (type === 'repositories') navigate(`/repositories/${item._id}`);
    else if (type === 'pullRequests') navigate(`/repositories/${item.repository?._id}/pr/${item._id}`);
    else if (type === 'files') navigate(`/repositories/${item.repository?._id}`);
    else if (type === 'users') navigate(`/contributors`);
  };

  if (!isOpen) return null;

  return (
    <div className="command-overlay" onClick={onClose}>
      <div className="command-container animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="command-search">
          <Search size={20} className="command-search-icon" />
          <input
            ref={inputRef}
            className="command-input"
            placeholder="Search repositories, PRs, files, users..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd className="command-esc" onClick={onClose}>ESC</kbd>
        </div>

        <div className="command-results">
          {loading && <div className="command-loading">Searching...</div>}

          {results && !loading && Object.entries(results).filter(([key]) => key !== 'query').map(([type, data]) => {
            if (!data?.results?.length) return null;
            const Icon = TYPE_ICONS[type] || FileText;
            return (
              <div key={type} className="command-group">
                <div className="command-group-title">{type.replace(/([A-Z])/g, ' $1').trim()}</div>
                {data.results.map((item) => (
                  <button key={item._id} className="command-item" onClick={() => handleSelect(type, item)}>
                    <Icon size={16} />
                    <div className="command-item-info">
                      <span className="command-item-name">{item.name || item.message || item.username || item.fullName}</span>
                      {item.description && <span className="command-item-desc">{item.description}</span>}
                    </div>
                    <ArrowRight size={14} className="command-item-arrow" />
                  </button>
                ))}
              </div>
            );
          })}

          {results && !loading && Object.values(results).filter(v => v?.results).every(v => v.results.length === 0) && (
            <div className="command-empty">No results found for "{query}"</div>
          )}

          {!results && !loading && (
            <div className="command-empty">Start typing to search across LUMINA</div>
          )}
        </div>
      </div>
    </div>
  );
}
