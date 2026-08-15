import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import { authService } from '../../../services/authService';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword({ email });
      toast.success('Reset link sent!');
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset link');
    }
    setLoading(false);
  };

  return (
    <AuthLayout title="Forgot password?" subtitle="We'll send you a reset link to your email">
      {sent ? (
        <div className="auth-otp-group">
          <p className="auth-otp-info">Check your email for a password reset link. It will expire in 15 minutes.</p>
          <Button variant="secondary" fullWidth onClick={() => setSent(false)}>Send Again</Button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          <Input label="Email" type="email" icon={Mail} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Button type="submit" fullWidth loading={loading}>Send Reset Link</Button>
        </form>
      )}
      <p className="auth-footer">Remember your password? <Link to="/login">Sign In</Link></p>
    </AuthLayout>
  );
}
