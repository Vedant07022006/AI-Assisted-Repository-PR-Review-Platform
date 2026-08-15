import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { XCircle, Loader2 } from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import { contributorService } from '../../../services/contributorService';

export default function DeclineInvitationPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const decline = async () => {
      try {
        const { data } = await contributorService.declineInvitation(token);
        setStatus('success'); setMessage(data.message || 'Invitation declined');
      } catch (err) {
        setStatus('error'); setMessage(err.response?.data?.message || 'Failed');
      }
    };
    decline();
  }, [token]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: 16 }}>
      <Card padding style={{ maxWidth: 480, textAlign: 'center' }}>
        {status === 'loading' && <><Loader2 size={40} className="animate-spin" style={{ color: 'var(--color-primary)', margin: '0 auto 16px' }} /><p>Processing...</p></>}
        {status === 'success' && <><XCircle size={48} style={{ color: 'var(--color-text-tertiary)', margin: '0 auto 16px' }} /><h2 style={{ marginBottom: 8 }}>Declined</h2><p style={{ color: 'var(--color-text-secondary)' }}>{message}</p><Button style={{ marginTop: 20 }} variant="secondary" onClick={() => navigate('/')}>Go to Dashboard</Button></>}
        {status === 'error' && <><p style={{ color: 'var(--color-danger)', marginBottom: 16 }}>{message}</p><Button variant="secondary" onClick={() => navigate('/')}>Go to Dashboard</Button></>}
      </Card>
    </div>
  );
}
