import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, GitPullRequestDraft, ShieldAlert } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Skeleton } from '../../../components/ui/Skeleton';
import { statsService } from '../../../services/statsService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366F1', '#22D3EE', '#10B981', '#F59E0B', '#EF4444'];

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try { const { data } = await statsService.getUserStats(); setStats(data.data); } catch {}
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}><Skeleton height="32px" width="40%" /><div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>{[1,2,3,4].map(i => <Skeleton key={i} height="300px" />)}</div></div>;

  const prs = stats?.pullRequests || {};
  const violations = stats?.myTopRuleViolations || [];
  const activeRepos = stats?.mostActiveIn || [];

  const prData = [
    { name: 'Pending', value: prs.pending || 0, fill: '#F59E0B' },
    { name: 'Accepted', value: prs.accepted || 0, fill: '#10B981' },
    { name: 'Rejected', value: prs.rejected || 0, fill: '#EF4444' },
  ];

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div className="page-header"><h1 className="page-title">Analytics</h1><p className="page-subtitle">Your performance insights</p></div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <Card padding><div className="stat-card"><div className="stat-icon stat-icon-primary"><GitPullRequestDraft size={22} /></div><div><p className="stat-label">Total PRs</p><p className="stat-value">{prs.total || 0}</p></div></div></Card>
        <Card padding><div className="stat-card"><div className="stat-icon stat-icon-success"><TrendingUp size={22} /></div><div><p className="stat-label">Acceptance Rate</p><p className="stat-value">{prs.acceptanceRate || '0%'}</p></div></div></Card>
        <Card padding><div className="stat-card"><div className="stat-icon stat-icon-warning"><ShieldAlert size={22} /></div><div><p className="stat-label">Comments</p><p className="stat-value">{stats?.overview?.totalComments || 0}</p></div></div></Card>
        <Card padding><div className="stat-card"><div className="stat-icon stat-icon-ai"><BarChart3 size={22} /></div><div><p className="stat-label">Repos</p><p className="stat-value">{stats?.overview?.totalRepos || 0}</p></div></div></Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 16 }}>
        <Card padding>
          <CardHeader><CardTitle>PR Status Distribution</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart><Pie data={prData.filter(d=>d.value>0)} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value">
                {prData.map(e => <Cell key={e.name} fill={e.fill} />)}
              </Pie><Tooltip contentStyle={{ background: '#fff', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 13 }} /></PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card padding>
          <CardHeader><CardTitle>Most Active Repositories</CardTitle></CardHeader>
          <CardContent>
            {activeRepos.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={activeRepos} layout="vertical"><XAxis type="number" /><YAxis dataKey="repoName" type="category" width={120} tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: '#fff', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 13 }} />
                  <Bar dataKey="prCount" fill="#6366F1" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p style={{ textAlign: 'center', color: 'var(--color-text-tertiary)', padding: 40 }}>No data yet</p>}
          </CardContent>
        </Card>
      </div>

      {violations.length > 0 && (
        <Card padding>
          <CardHeader><CardTitle>Your Top Rule Violations</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={violations}><XAxis dataKey="rule" tick={{ fontSize: 11 }} /><YAxis />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 13 }} />
                <Bar dataKey="violations" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
