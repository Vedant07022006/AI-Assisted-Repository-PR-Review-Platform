import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Search } from 'lucide-react';
import Card from '../../../components/ui/Card';
import Toggle from '../../../components/ui/Toggle';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import EmptyState from '../../../components/ui/EmptyState';
import { repoService } from '../../../services/repoService';
import toast from 'react-hot-toast';
import useAuthStore from '../../../store/authStore';

const RULE_DESCRIPTIONS = {
  minCommitMessageLength: 'Minimum number of characters required in commit messages',
  disallowTodo: 'Prevent code containing TODO comments from being committed',
  disallowConsoleLog: 'Disallow console.log statements in code',
  disallowVar: 'Enforce let/const instead of var keyword',
  disallowDebugger: 'Prevent debugger statements in code',
  requireIssueLink: 'Require commit messages to reference an issue (e.g. #123)',
  maxFileLines: 'Maximum number of lines allowed per file',
};

export default function RulesPage() {
  const { user } = useAuthStore();
  const [repos, setRepos] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState('');
  const [rules, setRules] = useState({ allowedRules: {}, activeRules: {} });
  const [loading, setLoading] = useState(false);

  useEffect(() => { repoService.getAll().then(r => { const owned = (r.data.data || []).filter(repo => repo.owner?._id === user?._id); setRepos(owned); if (owned.length > 0) setSelectedRepo(owned[0]._id); }).catch(() => {}); }, []);

  useEffect(() => { if (selectedRepo) fetchRules(); }, [selectedRepo]);

  const fetchRules = async () => {
    setLoading(true);
    try { const { data } = await repoService.getRules(selectedRepo); setRules(data.data || {}); } catch {}
    setLoading(false);
  };

  const handleToggle = async (rule, isActive) => {
    try {
      const config = rules.allowedRules[rule];
      if (isActive) { await repoService.update(selectedRepo, { rulesToDelete: [rule] }); }
      else { await repoService.update(selectedRepo, { rulesToAdd: [{ rule, value: config?.default ?? true }] }); }
      toast.success('Rule updated'); fetchRules();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <div className="page-header"><h1 className="page-title">Rules & Policies</h1><p className="page-subtitle">Configure code quality rules for your repositories</p></div>

      <div style={{ maxWidth: 300 }}>
        <label className="input-label" style={{ marginBottom: 6, display: 'block' }}>Select Repository</label>
        <select className="input-field" value={selectedRepo} onChange={e => setSelectedRepo(e.target.value)} style={{ padding: '10px 14px', background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', width: '100%' }}>
          {repos.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
        </select>
      </div>

      {repos.length === 0 ? <EmptyState icon={ShieldCheck} title="No owned repositories" description="Create a repository to configure rules" /> : (
        <div className="rules-grid">
          {Object.entries(rules.allowedRules).map(([rule, config]) => {
            const isActive = rules.activeRules[rule] !== undefined;
            return (
              <Card key={rule} padding className="rule-card">
                <Toggle label={rule.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())} description={RULE_DESCRIPTIONS[rule] || `Type: ${config.type}`} checked={isActive} onChange={() => handleToggle(rule, isActive)} />
                {isActive && <div className="rule-value">Value: <strong>{String(rules.activeRules[rule])}</strong></div>}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
