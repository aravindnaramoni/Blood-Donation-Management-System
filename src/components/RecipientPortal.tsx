import React, { useMemo, useState } from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';
import {
  ALL_BLOOD_GROUPS,
  BloodGroup,
  checkDonorEligibility,
  PreviewBloodRequest,
  PreviewDonor,
  PreviewInventory,
  PreviewNotification,
  PreviewUser,
  UrgencyLevel,
} from '../data/previewData';
import { NotificationCenter } from './NotificationCenter';

interface RecipientPortalProps {
  recipient: PreviewUser;
  donors: PreviewDonor[];
  inventory: PreviewInventory[];
  requests: PreviewBloodRequest[];
  notifications: PreviewNotification[];
  onSubmitRequest: (
    req: Omit<PreviewBloodRequest, 'id' | 'recipientId' | 'recipientName' | 'status' | 'createdAt'>
  ) => void;
  onMarkNotificationRead: (id: number) => void;
  onMarkAllNotificationsRead: () => void;
}

type RecipientTab = 'overview' | 'notifications' | 'search' | 'request' | 'my-requests';

export const RecipientPortal: React.FC<RecipientPortalProps> = ({
  recipient,
  donors,
  inventory,
  requests,
  notifications,
  onSubmitRequest,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
}) => {
  const [tab, setTab] = useState<RecipientTab>('overview');
  const [searchGroup, setSearchGroup] = useState<string>('');
  const [searchCity, setSearchCity] = useState('');
  const [message, setMessage] = useState('');
  const [targetedDonor, setTargetedDonor] = useState<PreviewDonor | null>(null);

  const [reqForm, setReqForm] = useState({
    patientName: '',
    patientAge: 42,
    hospitalName: '',
    hospitalCity: '',
    hospitalAddress: '',
    contactPhone: recipient.phoneNumber,
    bloodGroup: 'O+' as BloodGroup,
    unitsRequired: 2,
    urgency: 'URGENT' as UrgencyLevel,
    reason: '',
  });

  const myRequests = useMemo(
    () => requests.filter((r) => r.recipientId === recipient.id),
    [requests, recipient.id]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  const unlockedGroups = useMemo(() => {
    return new Set(
      myRequests
        .filter((r) => r.status === 'APPROVED' || r.status === 'COMPLETED')
        .map((r) => r.bloodGroup)
    );
  }, [myRequests]);

  const matchingDonors = useMemo(() => {
    return donors.filter((d) => {
      if (!d.available) return false;
      if (searchGroup && d.bloodGroup !== searchGroup) return false;
      if (searchCity && !d.city.toLowerCase().includes(searchCity.toLowerCase())) return false;
      return true;
    });
  }, [donors, searchGroup, searchCity]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitRequest({
      ...reqForm,
      preferredDonorId: targetedDonor?.id ?? null,
    });
    setMessage(
      targetedDonor
        ? `Blood request submitted and notification sent directly to ${targetedDonor.fullName}.`
        : `Blood request submitted and matching ${reqForm.bloodGroup} donors have been notified.`
    );
    setTargetedDonor(null);
    setTab('my-requests');
    setReqForm({
      ...reqForm,
      patientName: '',
      hospitalName: '',
      hospitalCity: '',
      hospitalAddress: '',
      reason: '',
    });
  };

  const statusBadgeClass = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-100 text-amber-800';
      case 'APPROVED':
        return 'bg-blue-100 text-blue-800';
      case 'COMPLETED':
        return 'bg-emerald-100 text-emerald-800';
      default:
        return 'bg-red-100 text-red-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3">
          <div className="bg-[#0F294A] text-white rounded-xl p-4 space-y-1">
            <div className="px-3 py-2 text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Recipient Portal
            </div>
            {(
              [
                ['overview', 'Overview'],
                ['notifications', `Updates & Alerts${unreadCount > 0 ? ` (${unreadCount})` : ''}`],
                ['search', 'Search Donors'],
                ['request', 'Request Blood'],
                ['my-requests', `My Requests (${myRequests.length})`],
              ] as [RecipientTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => { setTab(key); setMessage(''); }}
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
          {message && (
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center justify-between">
              <span>{message}</span>
              <button onClick={() => setMessage('')} className="text-xs font-semibold underline cursor-pointer">
                Dismiss
              </button>
            </div>
          )}

          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#0F294A]">Welcome, {recipient.fullName}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Search compatible donors, submit hospital requests, and receive real-time donor pledge updates.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setTab('notifications')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 text-[#C81E1E] text-xs font-semibold cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    Updates ({unreadCount} unread)
                  </button>
                  <button
                    onClick={() => { setTargetedDonor(null); setTab('request'); }}
                    className="px-4 py-2 rounded-lg bg-[#C81E1E] hover:bg-[#A61515] text-white text-xs font-semibold cursor-pointer"
                  >
                    New Blood Request
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <h3 className="text-base font-bold text-[#0F294A] mb-3">Available Blood Bank Inventory</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                  {inventory.map((item) => (
                    <div key={item.bloodGroup} className="p-3 rounded-lg border border-slate-200 text-center">
                      <div className="inline-block px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#C81E1E] font-mono-num font-bold text-xs mb-1">
                        {item.bloodGroup}
                      </div>
                      <div className="text-xl font-bold text-slate-900 font-mono-num">{item.unitsAvailable}</div>
                      <div className="text-[11px] text-slate-500">Units</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-[#0F294A]">My Recent Requests ({myRequests.length})</h3>
                  <button
                    onClick={() => setTab('my-requests')}
                    className="text-xs font-semibold text-[#0F294A] underline cursor-pointer"
                  >
                    View Live Progress
                  </button>
                </div>
                {myRequests.length === 0 ? (
                  <p className="text-sm text-slate-500">You have not submitted any blood requests yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs text-slate-500">
                          <th className="py-2 pr-3">Patient</th>
                          <th className="py-2 px-3">Hospital</th>
                          <th className="py-2 px-3">Group</th>
                          <th className="py-2 px-3">Donor Response</th>
                          <th className="py-2 pl-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {myRequests.map((r) => (
                          <tr key={r.id}>
                            <td className="py-2.5 pr-3 font-medium">{r.patientName}</td>
                            <td className="py-2.5 px-3">{r.hospitalName} ({r.hospitalCity})</td>
                            <td className="py-2.5 px-3 font-mono-num font-bold text-[#C81E1E]">{r.bloodGroup}</td>
                            <td className="py-2.5 px-3 text-xs">
                              {r.pledgedDonorName ? (
                                <span className="font-semibold text-emerald-700">
                                  Pledged by {r.pledgedDonorName}
                                </span>
                              ) : (
                                <span className="text-slate-500">Notified matching donors</span>
                              )}
                            </td>
                            <td className="py-2.5 pl-3">
                              <span className={`px-2 py-0.5 rounded text-xs font-semibold ${statusBadgeClass(r.status)}`}>
                                {r.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <NotificationCenter
              notifications={notifications}
              requests={requests}
              onMarkRead={onMarkNotificationRead}
              onMarkAllRead={onMarkAllNotificationsRead}
            />
          )}

          {tab === 'search' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-[#0F294A]">Search Available Donors</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Request blood directly from a compatible donor to notify them immediately. Contact phone numbers unlock once approved.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={searchGroup}
                  onChange={(e) => setSearchGroup(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">All Blood Groups</option>
                  {ALL_BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  placeholder="Search by city (e.g. Chicago, Boston)..."
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                      <th className="py-3 px-4">Donor</th>
                      <th className="py-3 px-4">Blood Group</th>
                      <th className="py-3 px-4">City</th>
                      <th className="py-3 px-4">Eligibility</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {matchingDonors.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500">
                          No available donors match your filters.
                        </td>
                      </tr>
                    ) : (
                      matchingDonors.map((d) => {
                        const elig = checkDonorEligibility(d.age, d.lastDonationDate);
                        const unlocked = unlockedGroups.has(d.bloodGroup);
                        return (
                          <tr key={d.id}>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-900">{d.fullName}</div>
                              <div className="text-xs text-slate-500 font-mono-num">Age {d.age}</div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#C81E1E] font-mono-num font-bold text-xs">
                                {d.bloodGroup}
                              </span>
                            </td>
                            <td className="py-3 px-4">{d.city}</td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-0.5 rounded text-xs font-semibold ${
                                  elig.eligible ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {elig.eligible ? 'Eligible Now' : 'Recovery Window'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-xs font-mono-num text-slate-600">
                              {unlocked ? d.phoneNumber : 'Protected (Approve request to unlock)'}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => {
                                  setTargetedDonor(d);
                                  setReqForm({ ...reqForm, bloodGroup: d.bloodGroup, hospitalCity: d.city });
                                  setTab('request');
                                }}
                                className="px-3 py-1 rounded border border-red-200 text-xs font-semibold text-[#C81E1E] hover:bg-red-50 cursor-pointer"
                              >
                                Request &amp; Notify
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'request' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-xl font-bold text-[#0F294A]">Submit Blood Request</h2>
                {targetedDonor && (
                  <div className="text-xs font-semibold text-[#C81E1E] bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg flex items-center gap-2">
                    <span>Direct Notification to: {targetedDonor.fullName} ({targetedDonor.bloodGroup})</span>
                    <button
                      type="button"
                      onClick={() => setTargetedDonor(null)}
                      className="underline text-slate-600 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Patient Full Name *</label>
                  <input
                    type="text"
                    value={reqForm.patientName}
                    onChange={(e) => setReqForm({ ...reqForm, patientName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Age *</label>
                    <input
                      type="number"
                      min={0}
                      max={120}
                      value={reqForm.patientAge}
                      onChange={(e) => setReqForm({ ...reqForm, patientAge: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Group *</label>
                    <select
                      value={reqForm.bloodGroup}
                      onChange={(e) => setReqForm({ ...reqForm, bloodGroup: e.target.value as BloodGroup })}
                      className="w-full px-2 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      {ALL_BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Units *</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={reqForm.unitsRequired}
                      onChange={(e) => setReqForm({ ...reqForm, unitsRequired: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Urgency *</label>
                  <select
                    value={reqForm.urgency}
                    onChange={(e) => setReqForm({ ...reqForm, urgency: e.target.value as UrgencyLevel })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="URGENT">Urgent</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Clinical Reason *</label>
                  <input
                    type="text"
                    value={reqForm.reason}
                    onChange={(e) => setReqForm({ ...reqForm, reason: e.target.value })}
                    placeholder="e.g. Scheduled surgery"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hospital Name *</label>
                  <input
                    type="text"
                    value={reqForm.hospitalName}
                    onChange={(e) => setReqForm({ ...reqForm, hospitalName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hospital City *</label>
                  <input
                    type="text"
                    value={reqForm.hospitalCity}
                    onChange={(e) => setReqForm({ ...reqForm, hospitalCity: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hospital Address *</label>
                  <input
                    type="text"
                    value={reqForm.hospitalAddress}
                    onChange={(e) => setReqForm({ ...reqForm, hospitalAddress: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone *</label>
                  <input
                    type="text"
                    value={reqForm.contactPhone}
                    onChange={(e) => setReqForm({ ...reqForm, contactPhone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div className="sm:col-span-2 pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A61515] text-white text-sm font-semibold cursor-pointer"
                  >
                    Submit Request &amp; Notify Donors
                  </button>
                </div>
              </form>
            </div>
          )}

          {tab === 'my-requests' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-[#0F294A]">My Blood Requests &amp; Live Progress</h2>
              {myRequests.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                  No blood requests submitted yet.
                </div>
              ) : (
                myRequests.map((r) => {
                  const steps = [
                    { label: 'Requested', done: true },
                    { label: 'Donor Pledged', done: Boolean(r.pledgedDonorId) },
                    { label: 'Admin Approved', done: r.status === 'APPROVED' || r.status === 'COMPLETED' },
                    { label: 'Completed', done: r.status === 'COMPLETED' },
                  ];

                  return (
                    <div key={r.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                            <span className="font-mono-num font-bold text-[#0F294A]">Request #{r.id}</span>
                            <span aria-hidden="true">·</span>
                            <span>{r.createdAt}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#C81E1E]">{r.urgency}</span>
                          </div>
                          <div className="text-base font-bold text-slate-900">
                            {r.patientName} — {r.unitsRequired} unit(s) of {r.bloodGroup}
                          </div>
                          <div className="text-xs text-slate-600">
                            {r.hospitalName}, {r.hospitalCity} · {r.reason}
                          </div>
                        </div>
                        <span className={`px-2.5 py-1 rounded text-xs font-semibold ${statusBadgeClass(r.status)}`}>
                          {r.status}
                        </span>
                      </div>

                      {/* 4-Step Live Progress Bar */}
                      {r.status !== 'REJECTED' && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                          {steps.map((step) => (
                            <div
                              key={step.label}
                              className={`p-2.5 rounded-lg border text-xs flex items-center gap-2 ${
                                step.done
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-semibold'
                                  : 'bg-slate-50 border-slate-200 text-slate-500'
                              }`}
                            >
                              <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${step.done ? 'text-emerald-700' : 'text-slate-300'}`} />
                              <span>{step.label}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {r.pledgedDonorName ? (
                        <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900">
                          <span className="font-bold">Donor Update:</span> {r.pledgedDonorName} pledged to donate
                          {r.pledgedAt ? ` on ${r.pledgedAt}` : ''}.
                          {r.donorResponseNote ? ` Note: "${r.donorResponseNote}"` : ''}
                        </div>
                      ) : (
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                          Matching {r.bloodGroup} donors have been notified. You will receive a notification as soon as a donor responds.
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
