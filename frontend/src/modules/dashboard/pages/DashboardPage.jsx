import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderGit2, GitPullRequestDraft, Bot, ShieldAlert, TrendingUp, ArrowRight } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import StatusBadge from '../../../components/ui/StatusBadge';
import Avatar from '../../../components/ui/Avatar';
import { Skeleton } from '../../../components/ui/Skeleton';
import { statsService } from '../../../services/statsService';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import './dashboard.css';

const COLORS = { accepted: '#10B981', rejected: '#EF4444', pending: '#F59E0B' };
const AI_COLORS = { good: '#10B981', bad: '#EF4444' };

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await statsService.getUserStats();
        setStats(data.data);
      } catch { /* ignore */ }
      setLoading(false);
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="dashboard">
        <h1 className="page-title">Dashboard</h1>
        <div className="stat-grid">
          {[1,2,3,4].map(i => <Card key={i}><div className="stat-card"><Skeleton height="48px" width="48px" /><div style={{flex:1}}><Skeleton height="14px" width="60%" /><Skeleton height="28px" width="40%" /></div></div></Card>)}
        </div>
      </div>
    );
  }

  const overview = stats?.overview || {};
  const prs = stats?.pullRequests || {};
  const violations = stats?.myTopRuleViolations || [];
  const activeRepos = stats?.mostActiveIn || [];
  const recentPRs = stats?.recentActivity || [];

  const prChartData = [
    { name: 'Accepted', value: prs.accepted || 0 },
    { name: 'Rejected', value: prs.rejected || 0 },
    { name: 'Pending', value: prs.pending || 0 },
  ].filter(d => d.value > 0);

  return (
    <div className="dashboard animate-fade-in-up">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back — here's your overview</p>
      </div>

      <div className="stat-grid">
        <Card className="stat-card-container">
          <div className="stat-card">
            <div className="stat-icon stat-icon-primary"><FolderGit2 size={22} /></div>
            <div><p className="stat-label">Total Repositories</p><p className="stat-value">{overview.totalRepos || 0}</p></div>
          </div>
        </Card>
        <Card className="stat-card-container">
          <div className="stat-card">
            <div className="stat-icon stat-icon-warning"><GitPullRequestDraft size={22} /></div>
            <div><p className="stat-label">Open PRs</p><p className="stat-value">{prs.pending || 0}</p></div>
          </div>
        </Card>
        <Card className="stat-card-container">
          <div className="stat-card">
            <div className="stat-icon stat-icon-ai"><Bot size={22} /></div>
            <div><p className="stat-label">Total PRs</p><p className="stat-value">{prs.total || 0}</p></div>
          </div>
        </Card>
        <Card className="stat-card-container">
          <div className="stat-card">
            <div className="stat-icon stat-icon-success"><TrendingUp size={22} /></div>
            <div><p className="stat-label">Acceptance Rate</p><p className="stat-value">{prs.acceptanceRate || '0%'}</p></div>
          </div>
        </Card>
      </div>

      <div className="dashboard-grid">
        <Card padding>
          <CardHeader><CardTitle>PR Distribution</CardTitle></CardHeader>
          <CardContent>
            {prChartData.length > 0 ? (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={prChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                      {prChartData.map((entry) => (<Cell key={entry.name} fill={COLORS[entry.name.toLowerCase()]} />))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#fff', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 13 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="chart-legend">
                  {prChartData.map(d => (<div key={d.name} className="chart-legend-item"><span className="chart-legend-dot" style={{ background: COLORS[d.name.toLowerCase()] }} />{d.name}: {d.value}</div>))}
                </div>
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--color-text-tertiary)', padding: '40px 0' }}>No PR data yet</p>
            )}
          </CardContent>
        </Card>

        <Card padding>
          <CardHeader><CardTitle>Recent Pull Requests</CardTitle></CardHeader>
          <CardContent>
            {recentPRs.length > 0 ? (
              <div className="recent-list">
                {recentPRs.map(pr => (
                  <div key={pr._id} className="recent-item" onClick={() => navigate(`/repositories/${pr.repository?._id}`)}>
                    <div className="recent-item-info">
                      <p className="recent-item-title">{pr.message}</p>
                      <p className="recent-item-meta">{pr.file?.name} • {pr.repository?.name}</p>
                    </div>
                    <StatusBadge status={pr.status} size="sm" />
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--color-text-tertiary)', padding: '40px 0' }}>No recent PRs</p>
            )}
          </CardContent>
        </Card>

        <Card padding>
          <CardHeader><CardTitle>Top Rule Violations</CardTitle></CardHeader>
          <CardContent>
            {violations.length > 0 ? (
              <div className="violations-list">
                {violations.map((v, i) => (
                  <div key={i} className="violation-item">
                    <ShieldAlert size={16} className="violation-icon" />
                    <div className="violation-info">
                      <p className="violation-rule">{v.rule}</p>
                      <p className="violation-count">{v.violations} violations</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--color-text-tertiary)', padding: '40px 0' }}>No violations — great work!</p>
            )}
          </CardContent>
        </Card>

        <Card padding>
          <CardHeader><CardTitle>Most Active In</CardTitle></CardHeader>
          <CardContent>
            {activeRepos.length > 0 ? (
              <div className="recent-list">
                {activeRepos.map(r => (
                  <div key={r._id} className="recent-item">
                    <div className="recent-item-info">
                      <p className="recent-item-title">{r.repoName}</p>
                      <p className="recent-item-meta">{r.prCount} pull requests</p>
                    </div>
                    <ArrowRight size={16} style={{ color: 'var(--color-text-tertiary)' }} />
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--color-text-tertiary)', padding: '40px 0' }}>Start contributing to see stats</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
