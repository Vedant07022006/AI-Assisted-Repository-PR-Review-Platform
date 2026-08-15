import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import { authService } from '../../../services/authService';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [provider, setProvider] = useState('email');
  const [form, setForm] = useState({ fullName: '', username: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { fullName: form.fullName, username: form.username, password: form.password };
      if (provider === 'email') payload.email = form.email;
      else payload.phone = form.phone;
      await authService.register(payload);
      toast.success('OTP sent! Please verify your account.');
      navigate('/verify-otp', { state: { email: form.email, phone: form.phone, provider } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <AuthLayout title="Create an account" subtitle="Join LUMINA to start reviewing code with AI">
      <div className="auth-provider-tabs">
        <button className={`auth-provider-tab ${provider === 'email' ? 'active' : ''}`} onClick={() => setProvider('email')}>Email</button>
        <button className={`auth-provider-tab ${provider === 'phone' ? 'active' : ''}`} onClick={() => setProvider('phone')}>Phone</button>
      </div>
      <form className="auth-form" onSubmit={handleSubmit}>
        <Input label="Full Name" icon={User} placeholder="John Doe" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
        <Input label="Username" icon={User} placeholder="johndoe" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
        {provider === 'email' ? (
          <Input label="Email" type="email" icon={Mail} placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        ) : (
          <Input label="Phone" type="tel" icon={Phone} placeholder="+1234567890" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
        )}
        <Input label="Password" type="password" icon={Lock} placeholder="Create a strong password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <Button type="submit" fullWidth loading={loading}>Create Account</Button>
      </form>
      <p className="auth-footer">Already have an account? <Link to="/login">Sign In</Link></p>
    </AuthLayout>
  );
}
