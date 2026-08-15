import React, { useState } from 'react';
import { User, Lock, Mail, Shield } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Tabs from '../../../components/ui/Tabs';
import Avatar from '../../../components/ui/Avatar';
import useAuthStore from '../../../store/authStore';
import { authService } from '../../../services/authService';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, fetchUser } = useAuthStore();
  const [profileForm, setProfileForm] = useState({ fullName: user?.fullName || '', phone: user?.phone || '' });
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '' });
  const [emailForm, setEmailForm] = useState({ email: '' });
  const [otpForm, setOtpForm] = useState({ otp: '' });
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState({ profile: false, password: false, email: false, otp: false });

  const handleUpdateProfile = async (e) => {
    e.preventDefault(); setLoading({ ...loading, profile: true });
    try { await authService.updateProfile(profileForm); await fetchUser(); toast.success('Profile updated'); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setLoading({ ...loading, profile: false });
  };

  const handleChangePassword = async (e) => {
    e.preventDefault(); setLoading({ ...loading, password: true });
    try { await authService.changePassword(passwordForm); setPasswordForm({ oldPassword: '', newPassword: '' }); toast.success('Password changed'); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setLoading({ ...loading, password: false });
  };

  const handleAddEmail = async (e) => {
    e.preventDefault(); setLoading({ ...loading, email: true });
    try { await authService.addEmail(emailForm); setShowOtp(true); toast.success('OTP sent to your email'); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setLoading({ ...loading, email: false });
  };

  const handleVerifyEmail = async (e) => {
    e.preventDefault(); setLoading({ ...loading, otp: true });
    try { await authService.verifyProfileEmail(otpForm); await fetchUser(); setShowOtp(false); setEmailForm({ email: '' }); setOtpForm({ otp: '' }); toast.success('Email verified!'); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setLoading({ ...loading, otp: false });
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User, content: (
      <Card padding>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Avatar name={user?.fullName || user?.username || ''} size={64} />
          <div><h3 style={{ fontWeight: 600 }}>{user?.fullName}</h3><p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>@{user?.username}</p></div>
        </div>
        <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="Full Name" icon={User} value={profileForm.fullName} onChange={e => setProfileForm({ ...profileForm, fullName: e.target.value })} required />
          <Input label="Phone" icon={User} value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} />
          <Input label="Username" value={user?.username} disabled />
          <Input label="Email" value={user?.email || 'No email added'} disabled />
          <Button type="submit" loading={loading.profile} style={{ alignSelf: 'flex-end' }}>Save Changes</Button>
        </form>
      </Card>
    )},
    { id: 'security', label: 'Security', icon: Shield, content: (
      <Card padding>
        <CardHeader><CardTitle>Change Password</CardTitle></CardHeader>
        <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="Current Password" type="password" icon={Lock} value={passwordForm.oldPassword} onChange={e => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })} required />
          <Input label="New Password" type="password" icon={Lock} value={passwordForm.newPassword} onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required />
          <Button type="submit" loading={loading.password} style={{ alignSelf: 'flex-end' }}>Change Password</Button>
        </form>
      </Card>
    )},
    { id: 'email', label: 'Email', icon: Mail, content: (
      <Card padding>
        <CardHeader><CardTitle>{user?.email ? 'Update Email' : 'Add Email'}</CardTitle></CardHeader>
        {!showOtp ? (
          <form onSubmit={handleAddEmail} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {user?.email && <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>Current: {user.email}</p>}
            <Input label="New Email" type="email" icon={Mail} placeholder="new@email.com" value={emailForm.email} onChange={e => setEmailForm({ ...emailForm, email: e.target.value })} required />
            <Button type="submit" loading={loading.email} style={{ alignSelf: 'flex-end' }}>Send OTP</Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyEmail} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>OTP sent to {emailForm.email}</p>
            <Input label="OTP" placeholder="Enter OTP" value={otpForm.otp} onChange={e => setOtpForm({ ...otpForm, otp: e.target.value })} required />
            <Button type="submit" loading={loading.otp} style={{ alignSelf: 'flex-end' }}>Verify Email</Button>
          </form>
        )}
      </Card>
    )},
  ];

  return (
    <div className="animate-fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', maxWidth: 720 }}>
      <div className="page-header"><h1 className="page-title">Settings</h1><p className="page-subtitle">Manage your account</p></div>
      <Tabs tabs={tabs} defaultTab="profile" />
    </div>
  );
}
