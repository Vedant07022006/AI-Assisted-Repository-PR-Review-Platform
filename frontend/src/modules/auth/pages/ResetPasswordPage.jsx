import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import { authService } from '../../../services/authService';
import toast from 'react-hot-toast';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.resetPassword(token, { newPassword: password });
      toast.success('Password reset successful!');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    }
    setLoading(false);
  };

  return (
    <AuthLayout title="Reset your password" subtitle="Enter a new password for your account">
      <form className="auth-form" onSubmit={handleSubmit}>
        <Input label="New Password" type="password" icon={Lock} placeholder="Enter new password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <Button type="submit" fullWidth loading={loading}>Reset Password</Button>
      </form>
      <p className="auth-footer">Back to <Link to="/login">Sign In</Link></p>
    </AuthLayout>
  );
}
