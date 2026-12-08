import React, { useState } from 'react';
import { Bell, CheckCircle2, Clock } from 'lucide-react';
import {
  ALL_BLOOD_GROUPS,
  BloodGroup,
  checkDonorEligibility,
  PreviewBloodRequest,
  PreviewDonation,
  PreviewDonor,
  PreviewNotification,
} from '../data/previewData';
import { NotificationCenter } from './NotificationCenter';

interface DonorPortalProps {
  donor: PreviewDonor;
  requests: PreviewBloodRequest[];
  donations: PreviewDonation[];
  notifications: PreviewNotification[];
  onUpdateProfile: (updated: PreviewDonor) => void;
  onDonorRespond: (requestId: number, accept: boolean, note: string) => string | null;
  onMarkNotificationRead: (id: number) => void;
  onMarkAllNotificationsRead: () => void;
}

type DonorTab = 'overview' | 'notifications' | 'profile' | 'requests' | 'history';

export const DonorPortal: React.FC<DonorPortalProps> = ({
  donor,
  requests,
  donations,
  notifications,
  onUpdateProfile,
  onDonorRespond,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
}) => {
  const [tab, setTab] = useState<DonorTab>('overview');
  const [form, setForm] = useState<PreviewDonor>(donor);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [noteByRequest, setNoteByRequest] = useState<Record<number, string>>({});

  const eligibility = checkDonorEligibility(donor.age, donor.lastDonationDate);
  const donorHistory = donations.filter((d) => d.donorId === donor.id);
  const totalUnits = donorHistory.reduce((s, d) => s + d.unitsDonated, 0);
  const pendingRequests = requests.filter((r) => r.status === 'PENDING' || r.status === 'APPROVED');
  const matchingRequests = pendingRequests.filter((r) => r.bloodGroup === donor.bloodGroup);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleToggleAvailability = () => {
    const updated = { ...donor, available: !donor.available };
    onUpdateProfile(updated);
    setForm(updated);
    setFeedback({
      type: 'success',
      text: updated.available
        ? 'Availability updated: You are visible to authorized recipients.'
        : 'Availability paused: You are marked unavailable.',
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(form);
    setFeedback({ type: 'success', text: 'Donor profile updated successfully.' });
  };

  const handleRespond = (requestId: number, accept: boolean) => {
    const note = noteByRequest[requestId] || '';
    const err = onDonorRespond(requestId, accept, note);
    if (err) {
      setFeedback({ type: 'error', text: err });
    } else {
      setFeedback({
        type: 'success',
        text: accept
          ? 'Pledge sent! The recipient has been notified immediately.'
          : 'Availability update sent to the recipient.',
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3">
          <div className="bg-[#0F294A] text-white rounded-xl p-4 space-y-1">
            <div className="px-3 py-2 text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Donor Portal
            </div>
            {(
              [
                ['overview', 'Overview & Eligibility'],
                ['notifications', `Notifications${unreadCount > 0 ? ` (${unreadCount})` : ''}`],
                ['requests', `Blood Requests (${matchingRequests.length})`],
                ['profile', 'View & Update Profile'],
                ['history', 'Donation History'],
              ] as [DonorTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => { setTab(key); setFeedback(null); }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  tab === key ? 'bg-white/15 text-white' : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {feedback && (
            <div
              className={`p-3.5 rounded-lg border text-sm flex items-center justify-between ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-[#C81E1E]'
              }`}
            >
              <span>{feedback.text}</span>
              <button onClick={() => setFeedback(null)} className="text-xs font-semibold underline cursor-pointer">
                Dismiss
              </button>
            </div>
          )}

          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#0F294A]">Welcome, {donor.fullName}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {donor.city} · Blood Group {donor.bloodGroup}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setTab('notifications')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 text-[#C81E1E] text-xs font-semibold cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    Alerts ({unreadCount} unread)
                  </button>
                  <button
                    onClick={handleToggleAvailability}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      donor.available
                        ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                    }`}
                  >
                    {donor.available ? 'Available for Donation (Pause)' : 'Unavailable (Activate)'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="text-xs font-semibold text-slate-500 mb-1">Registered Blood Group</div>
                  <div className="inline-block px-3 py-1 rounded bg-red-50 border border-red-200 text-[#C81E1E] font-mono-num font-bold text-lg">
                    {donor.bloodGroup}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="text-xs font-semibold text-slate-500 mb-1">Donation Count</div>
                  <div className="text-2xl font-bold text-[#0F294A] font-mono-num">
                    {donorHistory.length} ({totalUnits} units)
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="text-xs font-semibold text-slate-500 mb-1">90-Day Eligibility</div>
                  <div className={`text-lg font-bold ${eligibility.eligible ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {eligibility.eligible
                      ? 'Eligible Now'
                      : `Wait ${eligibility.daysRemaining} days`}
                  </div>
                  <div className="text-xs text-slate-500 font-mono-num">{eligibility.nextEligibleDate}</div>
                </div>
              </div>

              {/* Actionable Incoming Blood Requests for this Donor */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#0F294A]">
                    Active Requests Matching {donor.bloodGroup}
                  </h3>
                  <button
                    onClick={() => setTab('requests')}
                    className="text-xs font-semibold text-[#0F294A] underline cursor-pointer"
                  >
                    View All Requests
                  </button>
                </div>

                {matchingRequests.length === 0 ? (
                  <p className="text-sm text-slate-500">No active hospital requests for {donor.bloodGroup} right now.</p>
                ) : (
                  <div className="space-y-3">
                    {matchingRequests.map((r) => (
                      <div key={r.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                              <span className="font-mono-num font-bold text-[#0F294A]">Request #{r.id}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#C81E1E]">{r.urgency}</span>
                              <span aria-hidden="true">·</span>
                              <span>{r.hospitalCity}</span>
                            </div>
                            <div className="font-bold text-slate-900 text-sm">
                              {r.hospitalName} — {r.unitsRequired} unit(s) of {r.bloodGroup}
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5">
                              Patient: {r.patientName} · Reason: {r.reason}
                            </p>
                          </div>

                          {r.pledgedDonorId === donor.id ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 text-xs font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              You Pledged
                            </span>
                          ) : r.pledgedDonorId ? (
                            <span className="px-2.5 py-1 rounded bg-blue-100 text-blue-800 text-xs font-semibold">
                              Pledged by {r.pledgedDonorName}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-100 text-amber-800 text-xs font-semibold">
                              <Clock className="w-3.5 h-3.5" />
                              Awaiting Donor
                            </span>
                          )}
                        </div>

                        {!r.pledgedDonorId && (
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={noteByRequest[r.id] || ''}
                              onChange={(e) => setNoteByRequest({ ...noteByRequest, [r.id]: e.target.value })}
                              placeholder="Optional note for recipient (e.g. Available today after 4 PM)"
                              className="flex-1 min-w-[220px] px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                            />
                            <button
                              onClick={() => handleRespond(r.id, true)}
                              className="px-3.5 py-1.5 rounded-lg bg-[#C81E1E] hover:bg-[#A61515] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Pledge to Donate
                            </button>
                            <button
                              onClick={() => handleRespond(r.id, false)}
                              className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-white cursor-pointer whitespace-nowrap"
                            >
                              Unavailable
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <h3 className="text-base font-bold text-[#0F294A] mb-2">Donation Eligibility Guidelines</h3>
                <p className="text-sm text-slate-600 mb-2">
                  Medical guidelines require a minimum 90-day interval between whole-blood donations, donor age between 18 and 65 years, and normal hemoglobin screening.
                </p>
                <div className="text-xs text-slate-700">
                  <span className="font-semibold">Last Recorded Donation:</span>{' '}
                  <span className="font-mono-num">{donor.lastDonationDate || 'None on record'}</span>
                </div>
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <NotificationCenter
              notifications={notifications}
              requests={requests}
              donor={donor}
              onMarkRead={onMarkNotificationRead}
              onMarkAllRead={onMarkAllNotificationsRead}
              onDonorRespond={(reqId, accept, note) => {
                const err = onDonorRespond(reqId, accept, note);
                if (err) {
                  setFeedback({ type: 'error', text: err });
                } else {
                  setFeedback({
                    type: 'success',
                    text: accept
                      ? 'Pledge recorded and sent to the recipient!'
                      : 'Availability response sent to the recipient.',
                  });
                }
              }}
            />
          )}

          {tab === 'profile' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-[#0F294A] mb-4">Update Donor Profile</h2>
              <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={form.phoneNumber}
                    onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
                  <input
                    type="number"
                    min={18}
                    max={65}
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                  <select
                    value={form.bloodGroup}
                    onChange={(e) => setForm({ ...form, bloodGroup: e.target.value as BloodGroup })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {ALL_BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Last Donation Date</label>
                  <input
                    type="date"
                    value={form.lastDonationDate || ''}
                    onChange={(e) => setForm({ ...form, lastDonationDate: e.target.value || null })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A61515] text-white text-sm font-semibold cursor-pointer"
                  >
                    Save Profile
                  </button>
                </div>
              </form>
            </div>
          )}

          {tab === 'requests' && (
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h2 className="text-xl font-bold text-[#0F294A] mb-4">Active Hospital Blood Requests</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2 pr-3">Hospital</th>
                      <th className="py-2 px-3">City</th>
                      <th className="py-2 px-3">Group</th>
                      <th className="py-2 px-3">Units</th>
                      <th className="py-2 px-3">Urgency</th>
                      <th className="py-2 pl-3 text-right">Response</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pendingRequests.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2.5 pr-3 font-medium">
                          <div>{r.hospitalName}</div>
                          <div className="text-xs text-slate-500">{r.reason}</div>
                        </td>
                        <td className="py-2.5 px-3">{r.hospitalCity}</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#C81E1E] font-mono-num font-bold text-xs">
                            {r.bloodGroup}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono-num">{r.unitsRequired}</td>
                        <td className="py-2.5 px-3 text-xs font-semibold">{r.urgency}</td>
                        <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                          {r.pledgedDonorId ? (
                            <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 text-xs font-semibold">
                              Pledged: {r.pledgedDonorName}
                            </span>
                          ) : r.bloodGroup === donor.bloodGroup ? (
                            <div className="inline-flex gap-1.5">
                              <button
                                onClick={() => handleRespond(r.id, true)}
                                className="px-3 py-1 rounded bg-[#C81E1E] hover:bg-[#A61515] text-white text-xs font-semibold cursor-pointer"
                              >
                                Pledge
                              </button>
                              <button
                                onClick={() => handleRespond(r.id, false)}
                                className="px-2.5 py-1 rounded border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                              >
                                Decline
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">Different blood group</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'history' && (
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h2 className="text-xl font-bold text-[#0F294A] mb-4">My Donation History</h2>
              {donorHistory.length === 0 ? (
                <p className="text-sm text-slate-500">No donations recorded under your account yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-slate-500">
                        <th className="py-2 pr-3">Date</th>
                        <th className="py-2 px-3">Donation Center</th>
                        <th className="py-2 px-3">Group</th>
                        <th className="py-2 px-3">Units</th>
                        <th className="py-2 pl-3">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {donorHistory.map((d) => (
                        <tr key={d.id}>
                          <td className="py-2.5 pr-3 font-mono-num">{d.donationDate}</td>
                          <td className="py-2.5 px-3 font-medium">{d.donationCenter}</td>
                          <td className="py-2.5 px-3 font-mono-num">{d.bloodGroup}</td>
                          <td className="py-2.5 px-3 font-mono-num">{d.unitsDonated}</td>
                          <td className="py-2.5 pl-3 text-xs text-slate-600">{d.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
