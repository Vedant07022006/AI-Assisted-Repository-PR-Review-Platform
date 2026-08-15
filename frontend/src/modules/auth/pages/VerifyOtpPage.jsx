import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import { authService } from '../../../services/authService';
import toast from 'react-hot-toast';

export default function VerifyOtpPage() {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { email, phone, provider } = location.state || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { otp };
      if (provider === 'email' || email) payload.email = email;
      else payload.phone = phone;
      await authService.verifyOtp(payload);
      toast.success('Account verified! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    }
    setLoading(false);
  };

  return (
    <AuthLayout title="Verify your account" subtitle={`Enter the OTP sent to ${email || phone || 'your contact'}`}>
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-otp-group">
          <Input label="OTP Code" icon={KeyRound} placeholder="Enter 6-digit code" value={otp} onChange={(e) => setOtp(e.target.value)} required maxLength={6} />
          <p className="auth-otp-info">Check your {provider === 'email' ? 'email inbox' : 'phone'} for the verification code.</p>
        </div>
        <Button type="submit" fullWidth loading={loading}>Verify Account</Button>
      </form>
      <p className="auth-footer">Back to <Link to="/login">Sign In</Link></p>
    </AuthLayout>
  );
}
