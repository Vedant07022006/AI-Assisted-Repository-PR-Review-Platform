import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Phone } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import useAuthStore from '../../../store/authStore';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [provider, setProvider] = useState('email');
  const [form, setForm] = useState({ email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { password: form.password };
      if (provider === 'email') payload.email = form.email;
      else payload.phone = form.phone;
      await login(payload);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your LUMINA account">
      <div className="auth-provider-tabs">
        <button className={`auth-provider-tab ${provider === 'email' ? 'active' : ''}`} onClick={() => setProvider('email')}>Email</button>
        <button className={`auth-provider-tab ${provider === 'phone' ? 'active' : ''}`} onClick={() => setProvider('phone')}>Phone</button>
      </div>
      <form className="auth-form" onSubmit={handleSubmit}>
        {provider === 'email' ? (
          <Input label="Email" type="email" icon={Mail} placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        ) : (
          <Input label="Phone" type="tel" icon={Phone} placeholder="+1234567890" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
        )}
        <Input label="Password" type="password" icon={Lock} placeholder="Enter your password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <div style={{ textAlign: 'right' }}>
          <Link to="/forgot-password" style={{ fontSize: 'var(--text-sm)', color: 'var(--color-primary)' }}>Forgot password?</Link>
        </div>
        <Button type="submit" fullWidth loading={loading}>Sign In</Button>
      </form>
      <p className="auth-footer">Don't have an account? <Link to="/register">Sign Up</Link></p>
    </AuthLayout>
  );
}
