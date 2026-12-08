import React, { useState } from 'react';
import { ALL_BLOOD_GROUPS, BloodGroup, PreviewDonor, PreviewUser } from '../data/previewData';

interface AuthViewsProps {
  mode: 'login' | 'donor-register' | 'recipient-register';
  users: PreviewUser[];
  onSwitchMode: (mode: 'login' | 'donor-register' | 'recipient-register') => void;
  onLoginSuccess: (user: PreviewUser) => void;
  onRegisterDonor: (donor: Omit<PreviewDonor, 'id' | 'userId'>) => void;
  onRegisterRecipient: (data: { fullName: string; email: string; phoneNumber: string }) => void;
}

export const AuthViews: React.FC<AuthViewsProps> = ({
  mode,
  users,
  onSwitchMode,
  onLoginSuccess,
  onRegisterDonor,
  onRegisterRecipient,
}) => {
  const [loginEmail, setLoginEmail] = useState('marcus.vance@example.org');
  const [loginPassword, setLoginPassword] = useState('');
  const [error, setError] = useState('');

  const [donorForm, setDonorForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    age: 26,
    gender: 'Male' as 'Male' | 'Female' | 'Other',
    bloodGroup: 'O+' as BloodGroup,
    city: '',
    address: '',
    lastDonationDate: '',
  });

  const [recipientForm, setRecipientForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const found = users.find((u) => u.email.toLowerCase() === loginEmail.trim().toLowerCase());
    if (!found || loginPassword.length < 4) {
      setError('Enter a registered email from the directory and a password (min 4 characters in preview).');
      return;
    }
    onLoginSuccess(found);
  };

  const handleDonorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!donorForm.fullName.trim() || !donorForm.email.includes('@') || donorForm.password.length < 8) {
      setError('Please enter a valid full name, email address, and password (minimum 8 characters).');
      return;
    }
    if (donorForm.age < 18 || donorForm.age > 65) {
      setError('Donor age must be between 18 and 65 years.');
      return;
    }
    if (!donorForm.phoneNumber.trim() || !donorForm.city.trim() || !donorForm.address.trim()) {
      setError('Phone number, city, and street address are required.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === donorForm.email.trim().toLowerCase())) {
      setError('An account with this email address already exists.');
      return;
    }
    onRegisterDonor({
      fullName: donorForm.fullName.trim(),
      email: donorForm.email.trim().toLowerCase(),
      phoneNumber: donorForm.phoneNumber.trim(),
      age: donorForm.age,
      gender: donorForm.gender,
      bloodGroup: donorForm.bloodGroup,
      city: donorForm.city.trim(),
      address: donorForm.address.trim(),
      lastDonationDate: donorForm.lastDonationDate || null,
      available: true,
    });
  };

  const handleRecipientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!recipientForm.fullName.trim() || !recipientForm.email.includes('@') || recipientForm.password.length < 8) {
      setError('Please enter a valid full name, email address, and password (minimum 8 characters).');
      return;
    }
    if (!recipientForm.phoneNumber.trim()) {
      setError('Phone number is required.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === recipientForm.email.trim().toLowerCase())) {
      setError('An account with this email address already exists.');
      return;
    }
    onRegisterRecipient({
      fullName: recipientForm.fullName.trim(),
      email: recipientForm.email.trim().toLowerCase(),
      phoneNumber: recipientForm.phoneNumber.trim(),
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => { setError(''); onSwitchMode('login'); }}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            mode === 'login' ? 'bg-[#0F294A] text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          Portal Sign In
        </button>
        <button
          onClick={() => { setError(''); onSwitchMode('donor-register'); }}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            mode === 'donor-register' ? 'bg-[#C81E1E] text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          Donor Registration
        </button>
        <button
          onClick={() => { setError(''); onSwitchMode('recipient-register'); }}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            mode === 'recipient-register' ? 'bg-[#0F294A] text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          Recipient Registration
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-[#C81E1E]">
          {error}
        </div>
      )}

      {mode === 'login' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-lg">
          <h2 className="text-2xl font-bold text-[#0F294A] mb-1">Portal Sign In</h2>
          <p className="text-sm text-slate-600 mb-6">
            Sign in as an Administrator, Donor, or Recipient. Public registration only creates Donor or Recipient accounts.
          </p>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A61515] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200">
            <div className="text-xs font-semibold text-slate-500 mb-2">Quick Preview Role Sign-In</div>
            <div className="flex flex-wrap gap-2">
              {users.slice(0, 3).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onLoginSuccess(u)}
                  className="px-3 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {u.role}: {u.fullName}
                </button>
              ))}
              {users.filter((u) => u.role === 'RECIPIENT').slice(0, 1).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onLoginSuccess(u)}
                  className="px-3 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {u.role}: {u.fullName}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {mode === 'donor-register' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-[#0F294A] mb-1">Become a Blood Donor</h2>
          <p className="text-sm text-slate-600 mb-6">
            Complete all required health and contact fields to register in the verified donor database.
          </p>
          <form onSubmit={handleDonorSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
              <input
                type="text"
                value={donorForm.fullName}
                onChange={(e) => setDonorForm({ ...donorForm, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address *</label>
              <input
                type="email"
                value={donorForm.email}
                onChange={(e) => setDonorForm({ ...donorForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password (min 8 chars) *</label>
              <input
                type="password"
                value={donorForm.password}
                onChange={(e) => setDonorForm({ ...donorForm, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number *</label>
              <input
                type="text"
                value={donorForm.phoneNumber}
                onChange={(e) => setDonorForm({ ...donorForm, phoneNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-3 sm:col-span-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Age (18-65) *</label>
                <input
                  type="number"
                  min={18}
                  max={65}
                  value={donorForm.age}
                  onChange={(e) => setDonorForm({ ...donorForm, age: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono-num"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Gender *</label>
                <select
                  value={donorForm.gender}
                  onChange={(e) => setDonorForm({ ...donorForm, gender: e.target.value as 'Male' | 'Female' | 'Other' })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Blood Group *</label>
                <select
                  value={donorForm.bloodGroup}
                  onChange={(e) => setDonorForm({ ...donorForm, bloodGroup: e.target.value as BloodGroup })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {ALL_BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">City *</label>
              <input
                type="text"
                value={donorForm.city}
                onChange={(e) => setDonorForm({ ...donorForm, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Last Donation Date (Optional)</label>
              <input
                type="date"
                value={donorForm.lastDonationDate}
                onChange={(e) => setDonorForm({ ...donorForm, lastDonationDate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Street Address *</label>
              <input
                type="text"
                value={donorForm.address}
                onChange={(e) => setDonorForm({ ...donorForm, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                required
              />
            </div>
            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A61515] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Create Donor Account
              </button>
            </div>
          </form>
        </div>
      )}

      {mode === 'recipient-register' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-lg">
          <h2 className="text-2xl font-bold text-[#0F294A] mb-1">Recipient Registration</h2>
          <p className="text-sm text-slate-600 mb-6">
            Register to search compatible donors and submit hospital blood requests.
          </p>
          <form onSubmit={handleRecipientSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
              <input
                type="text"
                value={recipientForm.fullName}
                onChange={(e) => setRecipientForm({ ...recipientForm, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address *</label>
              <input
                type="email"
                value={recipientForm.email}
                onChange={(e) => setRecipientForm({ ...recipientForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number *</label>
              <input
                type="text"
                value={recipientForm.phoneNumber}
                onChange={(e) => setRecipientForm({ ...recipientForm, phoneNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password (min 8 chars) *</label>
              <input
                type="password"
                value={recipientForm.password}
                onChange={(e) => setRecipientForm({ ...recipientForm, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#0F294A] hover:bg-[#091B33] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Create Recipient Account
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
