import React, { useMemo, useState } from 'react';
import {
  ALL_BLOOD_GROUPS,
  BloodGroup,
  PreviewBloodRequest,
  PreviewDonation,
  PreviewDonor,
  PreviewInventory,
  PreviewUser,
  RequestStatus,
} from '../data/previewData';

interface AdminPortalProps {
  donors: PreviewDonor[];
  users: PreviewUser[];
  requests: PreviewBloodRequest[];
  inventory: PreviewInventory[];
  donations: PreviewDonation[];
  onUpdateDonor: (donor: PreviewDonor) => void;
  onDeleteDonor: (donorId: number) => void;
  onUpdateRequestStatus: (requestId: number, status: RequestStatus) => string | null;
  onUpdateInventory: (bloodGroup: BloodGroup, units: number, threshold: number) => void;
  onRecordDonation: (data: {
    donorId: number;
    unitsDonated: number;
    donationDate: string;
    donationCenter: string;
    notes: string;
  }) => string | null;
}

type AdminTab = 'overview' | 'donors' | 'users' | 'requests' | 'inventory' | 'donations';

export const AdminPortal: React.FC<AdminPortalProps> = ({
  donors,
  users,
  requests,
  inventory,
  donations,
  onUpdateDonor,
  onDeleteDonor,
  onUpdateRequestStatus,
  onUpdateInventory,
  onRecordDonation,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Donor filters & editing
  const [donorGroupFilter, setDonorGroupFilter] = useState<string>('');
  const [donorCityFilter, setDonorCityFilter] = useState('');
  const [donorKeyword, setDonorKeyword] = useState('');
  const [donorPage, setDonorPage] = useState(0);
  const [editingDonor, setEditingDonor] = useState<PreviewDonor | null>(null);

  // Request filters
  const [reqStatusFilter, setReqStatusFilter] = useState<string>('');
  const [reqGroupFilter, setReqGroupFilter] = useState<string>('');

  // Donation recording
  const [donationForm, setDonationForm] = useState({
    donorId: donors[0]?.id ?? 0,
    unitsDonated: 1,
    donationDate: '2026-12-07',
    donationCenter: 'Chicago Central Blood Bank',
    notes: '',
  });

  const stats = useMemo(() => {
    const totalRecipients = users.filter((u) => u.role === 'RECIPIENT').length;
    const pendingRequests = requests.filter((r) => r.status === 'PENDING').length;
    const approvedRequests = requests.filter((r) => r.status === 'APPROVED').length;
    return {
      totalDonors: donors.length,
      totalRecipients,
      totalRequests: requests.length,
      pendingRequests,
      approvedRequests,
      completedDonations: donations.length,
    };
  }, [donors, users, requests, donations]);

  const filteredDonors = useMemo(() => {
    return donors.filter((d) => {
      if (donorGroupFilter && d.bloodGroup !== donorGroupFilter) return false;
      if (donorCityFilter && !d.city.toLowerCase().includes(donorCityFilter.toLowerCase())) return false;
      if (
        donorKeyword &&
        !d.fullName.toLowerCase().includes(donorKeyword.toLowerCase()) &&
        !d.email.toLowerCase().includes(donorKeyword.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [donors, donorGroupFilter, donorCityFilter, donorKeyword]);

  const pageSize = 5;
  const totalDonorPages = Math.max(1, Math.ceil(filteredDonors.length / pageSize));
  const pagedDonors = filteredDonors.slice(donorPage * pageSize, (donorPage + 1) * pageSize);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (reqStatusFilter && r.status !== reqStatusFilter) return false;
      if (reqGroupFilter && r.bloodGroup !== reqGroupFilter) return false;
      return true;
    });
  }, [requests, reqStatusFilter, reqGroupFilter]);

  const handleRequestAction = (id: number, status: RequestStatus) => {
    const err = onUpdateRequestStatus(id, status);
    if (err) {
      setFeedback({ type: 'error', text: err });
    } else {
      setFeedback({ type: 'success', text: `Request #${id} updated to ${status}.` });
    }
  };

  const handleRecordDonationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onRecordDonation(donationForm);
    if (err) {
      setFeedback({ type: 'error', text: err });
    } else {
      setFeedback({ type: 'success', text: 'Donation recorded and blood inventory incremented.' });
      setDonationForm({ ...donationForm, notes: '' });
    }
  };

  const statusBadgeClass = (status: RequestStatus) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-100 text-amber-800';
      case 'APPROVED':
        return 'bg-blue-100 text-blue-800';
      case 'COMPLETED':
        return 'bg-emerald-100 text-emerald-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="bg-[#0F294A] text-white rounded-xl p-4 space-y-1">
            <div className="px-3 py-2 text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Admin Console
            </div>
            {(
              [
                ['overview', 'System Overview'],
                ['donors', 'Manage Donors'],
                ['users', 'Registered Users'],
                ['requests', 'Blood Requests'],
                ['inventory', 'Blood Inventory'],
                ['donations', 'Donations & History'],
              ] as [AdminTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => { setActiveTab(key); setFeedback(null); }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === key
                    ? 'bg-white/15 text-white'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </aside>

        {/* Main Content */}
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

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-bold text-[#0F294A]">Admin Dashboard</h2>
                <button
                  onClick={() => setActiveTab('donations')}
                  className="px-4 py-2 rounded-lg bg-[#C81E1E] hover:bg-[#A61515] text-white text-xs font-semibold cursor-pointer"
                >
                  Record Donation
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="text-xs font-semibold text-slate-500">Total Donors</div>
                  <div className="text-2xl font-bold text-[#0F294A] font-mono-num mt-1">{stats.totalDonors}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="text-xs font-semibold text-slate-500">Recipients</div>
                  <div className="text-2xl font-bold text-[#0F294A] font-mono-num mt-1">{stats.totalRecipients}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="text-xs font-semibold text-slate-500">Total Requests</div>
                  <div className="text-2xl font-bold text-[#0F294A] font-mono-num mt-1">{stats.totalRequests}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="text-xs font-semibold text-slate-500">Pending</div>
                  <div className="text-2xl font-bold text-amber-600 font-mono-num mt-1">{stats.pendingRequests}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="text-xs font-semibold text-slate-500">Approved</div>
                  <div className="text-2xl font-bold text-blue-700 font-mono-num mt-1">{stats.approvedRequests}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="text-xs font-semibold text-slate-500">Donations</div>
                  <div className="text-2xl font-bold text-emerald-700 font-mono-num mt-1">{stats.completedDonations}</div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-[#0F294A]">Blood Group Availability Overview</h3>
                  <button
                    onClick={() => setActiveTab('inventory')}
                    className="text-xs font-semibold text-[#0F294A] hover:text-[#C81E1E] underline cursor-pointer"
                  >
                    Manage Inventory
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                  {inventory.map((item) => {
                    const low = item.unitsAvailable < item.minimumThreshold;
                    return (
                      <div key={item.bloodGroup} className="p-3 rounded-lg border border-slate-200 text-center">
                        <div className="inline-block px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#C81E1E] font-mono-num font-bold text-xs mb-1">
                          {item.bloodGroup}
                        </div>
                        <div className="text-xl font-bold text-slate-900 font-mono-num">{item.unitsAvailable}</div>
                        <div className={`text-[11px] font-semibold ${low ? 'text-[#C81E1E]' : 'text-emerald-700'}`}>
                          {low ? 'Low Stock' : 'Optimal'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-[#0F294A]">Recent Blood Requests</h3>
                  <button
                    onClick={() => setActiveTab('requests')}
                    className="text-xs font-semibold text-[#0F294A] hover:text-[#C81E1E] underline cursor-pointer"
                  >
                    Review All
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-slate-500">
                        <th className="py-2 pr-3">Patient</th>
                        <th className="py-2 px-3">Hospital</th>
                        <th className="py-2 px-3">Group</th>
                        <th className="py-2 px-3">Units</th>
                        <th className="py-2 pl-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {requests.slice(0, 5).map((r) => (
                        <tr key={r.id}>
                          <td className="py-2.5 pr-3 font-medium text-slate-900">{r.patientName}</td>
                          <td className="py-2.5 px-3 text-slate-600">{r.hospitalName}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#C81E1E] font-mono-num font-bold text-xs">
                              {r.bloodGroup}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono-num">{r.unitsRequired}</td>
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
              </div>
            </div>
          )}

          {activeTab === 'donors' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-[#0F294A]">Donor Directory &amp; Management</h2>

              <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={donorGroupFilter}
                  onChange={(e) => { setDonorGroupFilter(e.target.value); setDonorPage(0); }}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">All Blood Groups</option>
                  {ALL_BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={donorCityFilter}
                  onChange={(e) => { setDonorCityFilter(e.target.value); setDonorPage(0); }}
                  placeholder="Filter by city..."
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  value={donorKeyword}
                  onChange={(e) => { setDonorKeyword(e.target.value); setDonorPage(0); }}
                  placeholder="Search donor name or email..."
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              {editingDonor && (
                <div className="bg-white border border-slate-300 rounded-xl p-5">
                  <h3 className="font-bold text-[#0F294A] mb-3">Edit Donor: {editingDonor.fullName}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                    <input
                      type="text"
                      value={editingDonor.fullName}
                      onChange={(e) => setEditingDonor({ ...editingDonor, fullName: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      placeholder="Full Name"
                    />
                    <input
                      type="text"
                      value={editingDonor.phoneNumber}
                      onChange={(e) => setEditingDonor({ ...editingDonor, phoneNumber: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      placeholder="Phone"
                    />
                    <input
                      type="text"
                      value={editingDonor.city}
                      onChange={(e) => setEditingDonor({ ...editingDonor, city: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      placeholder="City"
                    />
                    <select
                      value={editingDonor.bloodGroup}
                      onChange={(e) => setEditingDonor({ ...editingDonor, bloodGroup: e.target.value as BloodGroup })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      {ALL_BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                    <label className="flex items-center gap-2 text-sm text-slate-700 px-2">
                      <input
                        type="checkbox"
                        checked={editingDonor.available}
                        onChange={(e) => setEditingDonor({ ...editingDonor, available: e.target.checked })}
                      />
                      Available for donation
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        onUpdateDonor(editingDonor);
                        setEditingDonor(null);
                        setFeedback({ type: 'success', text: 'Donor record updated.' });
                      }}
                      className="px-4 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-semibold cursor-pointer"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => setEditingDonor(null)}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                        <th className="py-3 px-4">Donor</th>
                        <th className="py-3 px-4">Group</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4">Phone</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pagedDonors.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-500">
                            No donor records match your filter.
                          </td>
                        </tr>
                      ) : (
                        pagedDonors.map((d) => (
                          <tr key={d.id}>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-900">{d.fullName}</div>
                              <div className="text-xs text-slate-500">{d.email}</div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#C81E1E] font-mono-num font-bold text-xs">
                                {d.bloodGroup}
                              </span>
                            </td>
                            <td className="py-3 px-4">{d.city}</td>
                            <td className="py-3 px-4 font-mono-num text-xs">{d.phoneNumber}</td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-0.5 rounded text-xs font-semibold ${
                                  d.available ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {d.available ? 'Available' : 'Unavailable'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                              <button
                                onClick={() => setEditingDonor(d)}
                                className="px-2.5 py-1 rounded border border-slate-300 text-xs font-semibold text-[#0F294A] hover:bg-slate-50 cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => {
                                  onDeleteDonor(d.id);
                                  setFeedback({ type: 'success', text: `Donor ${d.fullName} removed.` });
                                }}
                                className="px-2.5 py-1 rounded border border-red-200 text-xs font-semibold text-[#C81E1E] hover:bg-red-50 cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {totalDonorPages > 1 && (
                  <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-mono-num">
                      Page {donorPage + 1} of {totalDonorPages}
                    </span>
                    <div className="flex gap-2">
                      <button
                        disabled={donorPage === 0}
                        onClick={() => setDonorPage((p) => Math.max(0, p - 1))}
                        className="px-3 py-1 rounded border border-slate-300 disabled:opacity-40 cursor-pointer"
                      >
                        Previous
                      </button>
                      <button
                        disabled={donorPage >= totalDonorPages - 1}
                        onClick={() => setDonorPage((p) => Math.min(totalDonorPages - 1, p + 1))}
                        className="px-3 py-1 rounded border border-slate-300 disabled:opacity-40 cursor-pointer"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-[#0F294A]">Registered Users</h2>
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                      <th className="py-3 px-4">Full Name</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Phone</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 px-4 font-semibold text-slate-900">{u.fullName}</td>
                        <td className="py-3 px-4 text-slate-600">{u.email}</td>
                        <td className="py-3 px-4 font-mono-num text-xs">{u.phoneNumber}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 text-xs font-semibold">
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono-num text-xs text-slate-500">{u.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-[#0F294A]">Blood Request Management</h2>
              <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={reqStatusFilter}
                  onChange={(e) => setReqStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="REJECTED">Rejected</option>
                </select>
                <select
                  value={reqGroupFilter}
                  onChange={(e) => setReqGroupFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="">All Blood Groups</option>
                  {ALL_BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                        <th className="py-3 px-4">Patient</th>
                        <th className="py-3 px-4">Hospital</th>
                        <th className="py-3 px-4">Group</th>
                        <th className="py-3 px-4">Units</th>
                        <th className="py-3 px-4">Urgency</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRequests.map((req) => (
                        <tr key={req.id}>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900">
                              {req.patientName} ({req.patientAge}y)
                            </div>
                            <div className="text-xs text-slate-500">{req.recipientName}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-slate-800">{req.hospitalName}</div>
                            <div className="text-xs text-slate-500">{req.hospitalCity}</div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#C81E1E] font-mono-num font-bold text-xs">
                              {req.bloodGroup}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono-num font-bold">{req.unitsRequired}</td>
                          <td className="py-3 px-4 text-xs font-semibold">{req.urgency}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${statusBadgeClass(req.status)}`}>
                              {req.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                            {req.status === 'PENDING' && (
                              <>
                                <button
                                  onClick={() => handleRequestAction(req.id, 'APPROVED')}
                                  className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleRequestAction(req.id, 'REJECTED')}
                                  className="px-2.5 py-1 rounded border border-red-200 text-[#C81E1E] text-xs font-semibold cursor-pointer"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {(req.status === 'PENDING' || req.status === 'APPROVED') && (
                              <button
                                onClick={() => handleRequestAction(req.id, 'COMPLETED')}
                                className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                              >
                                Complete
                              </button>
                            )}
                            {req.status === 'COMPLETED' && (
                              <span className="text-xs text-slate-400">Fulfilled</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-[#0F294A]">Blood Inventory Management</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inventory.map((item) => {
                  const low = item.unitsAvailable < item.minimumThreshold;
                  return (
                    <InventoryCard
                      key={item.bloodGroup}
                      item={item}
                      low={low}
                      onSave={(units, threshold) => {
                        onUpdateInventory(item.bloodGroup, units, threshold);
                        setFeedback({ type: 'success', text: `Updated ${item.bloodGroup} inventory.` });
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'donations' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-[#0F294A]">Record Donation &amp; History</h2>

              <form onSubmit={handleRecordDonationSubmit} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="font-bold text-[#0F294A]">Record New Blood Donation</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Donor</label>
                    <select
                      value={donationForm.donorId}
                      onChange={(e) => setDonationForm({ ...donationForm, donorId: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      {donors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.fullName} ({d.bloodGroup} · {d.city})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Units Donated</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={donationForm.unitsDonated}
                      onChange={(e) => setDonationForm({ ...donationForm, unitsDonated: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Donation Date</label>
                    <input
                      type="date"
                      value={donationForm.donationDate}
                      onChange={(e) => setDonationForm({ ...donationForm, donationDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Donation Center</label>
                    <input
                      type="text"
                      value={donationForm.donationCenter}
                      onChange={(e) => setDonationForm({ ...donationForm, donationCenter: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
                    <input
                      type="text"
                      value={donationForm.notes}
                      onChange={(e) => setDonationForm({ ...donationForm, notes: e.target.value })}
                      placeholder="Screening notes"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#C81E1E] hover:bg-[#A61515] text-white text-xs font-semibold cursor-pointer"
                >
                  Record Donation
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                      <th className="py-3 px-4">Donor</th>
                      <th className="py-3 px-4">Group</th>
                      <th className="py-3 px-4">Units</th>
                      <th className="py-3 px-4">Center</th>
                      <th className="py-3 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {donations.map((don) => (
                      <tr key={don.id}>
                        <td className="py-3 px-4 font-semibold text-slate-900">{don.donorName}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#C81E1E] font-mono-num font-bold text-xs">
                            {don.bloodGroup}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono-num">{don.unitsDonated}</td>
                        <td className="py-3 px-4 text-slate-600">{don.donationCenter}</td>
                        <td className="py-3 px-4 font-mono-num text-xs text-slate-500">{don.donationDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const InventoryCard: React.FC<{
  item: PreviewInventory;
  low: boolean;
  onSave: (units: number, threshold: number) => void;
}> = ({ item, low, onSave }) => {
  const [units, setUnits] = useState(item.unitsAvailable);
  const [threshold, setThreshold] = useState(item.minimumThreshold);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded bg-red-50 border border-red-200 text-[#C81E1E] font-mono-num font-bold text-sm">
            {item.bloodGroup}
          </span>
          <span className="font-bold text-slate-900 font-mono-num">{item.unitsAvailable} units</span>
        </div>
        <span
          className={`px-2 py-0.5 rounded text-xs font-semibold ${
            low ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {low ? 'Low Stock' : 'Optimal'}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 items-end">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Units</label>
          <input
            type="number"
            min={0}
            value={units}
            onChange={(e) => setUnits(Math.max(0, Number(e.target.value)))}
            className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-sm font-mono-num"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Threshold</label>
          <input
            type="number"
            min={1}
            value={threshold}
            onChange={(e) => setThreshold(Math.max(1, Number(e.target.value)))}
            className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-sm font-mono-num"
          />
        </div>
        <button
          onClick={() => onSave(units, threshold)}
          className="py-1.5 px-3 rounded bg-[#0F294A] hover:bg-[#091B33] text-white text-xs font-semibold cursor-pointer"
        >
          Update
        </button>
      </div>
    </div>
  );
};
