import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderGit2, Lock, Globe } from 'lucide-react';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import { repoService } from '../../../services/repoService';
import toast from 'react-hot-toast';
import './repositories.css';

export default function CreateRepositoryPage() {
  const [form, setForm] = useState({ name: '', description: '', visibility: 'private' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await repoService.create(form);
      toast.success('Repository created!');
      navigate(`/repositories/${data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create repository');
    }
    setLoading(false);
  };

  return (
    <div className="create-repo-page animate-fade-in-up">
      <div className="page-header"><h1 className="page-title">Create Repository</h1><p className="page-subtitle">Set up a new repository for your project</p></div>
      <Card padding className="create-repo-card">
        <form className="create-repo-form" onSubmit={handleSubmit}>
          <Input label="Repository Name" icon={FolderGit2} placeholder="my-awesome-project" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          <div className="input-group">
            <label className="input-label">Description (optional)</label>
            <textarea className="input-field" rows={3} placeholder="A short description of your repository" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} />
          </div>
          <div className="input-group">
            <label className="input-label">Visibility</label>
            <div className="visibility-options">
              <button type="button" className={`visibility-option ${form.visibility === 'private' ? 'active' : ''}`} onClick={() => setForm({ ...form, visibility: 'private' })}>
                <Lock size={18} /><div><strong>Private</strong><p>Only you and collaborators can access</p></div>
              </button>
              <button type="button" className={`visibility-option ${form.visibility === 'public' ? 'active' : ''}`} onClick={() => setForm({ ...form, visibility: 'public' })}>
                <Globe size={18} /><div><strong>Public</strong><p>Anyone can view this repository</p></div>
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
            <Button variant="ghost" type="button" onClick={() => navigate('/repositories')}>Cancel</Button>
            <Button type="submit" loading={loading}>Create Repository</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
