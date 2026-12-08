import React, { useState } from 'react';
import { Bell, Droplets, X } from 'lucide-react';
import {
  BloodGroup,
  checkDonorEligibility,
  INITIAL_DONATIONS,
  INITIAL_DONORS,
  INITIAL_INVENTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_REQUESTS,
  INITIAL_USERS,
  PreviewBloodRequest,
  PreviewDonation,
  PreviewDonor,
  PreviewInventory,
  PreviewNotification,
  PreviewUser,
  RequestStatus,
} from './data/previewData';
import { LandingView } from './components/LandingView';
import { AuthViews } from './components/AuthViews';
import { AdminPortal } from './components/AdminPortal';
import { DonorPortal } from './components/DonorPortal';
import { RecipientPortal } from './components/RecipientPortal';
import { SpringBootGuide } from './components/SpringBootGuide';

type ActiveRoute =
  | 'landing'
  | 'login'
  | 'donor-register'
  | 'recipient-register'
  | 'admin'
  | 'donor'
  | 'recipient'
  | 'spring-guide';

interface LiveToast {
  title: string;
  body: string;
  targetRoute?: 'donor' | 'recipient';
  targetUser?: PreviewUser;
}

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>('landing');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [users, setUsers] = useState<PreviewUser[]>(INITIAL_USERS);
  const [donors, setDonors] = useState<PreviewDonor[]>(INITIAL_DONORS);
  const [inventory, setInventory] = useState<PreviewInventory[]>(INITIAL_INVENTORY);
  const [requests, setRequests] = useState<PreviewBloodRequest[]>(INITIAL_REQUESTS);
  const [donations, setDonations] = useState<PreviewDonation[]>(INITIAL_DONATIONS);
  const [notifications, setNotifications] = useState<PreviewNotification[]>(INITIAL_NOTIFICATIONS);
  const [currentUser, setCurrentUser] = useState<PreviewUser | null>(null);
  const [toast, setToast] = useState<LiveToast | null>(null);

  const pushNotifications = (items: Omit<PreviewNotification, 'id'>[]) => {
    setNotifications((prev) => {
      let nextId = Math.max(0, ...prev.map((n) => n.id)) + 1;
      const created = items.map((item) => ({ ...item, id: nextId++ }));
      return [...created, ...prev];
    });
  };

  const handleLoginSuccess = (user: PreviewUser) => {
    setCurrentUser(user);
    if (user.role === 'ADMIN') setRoute('admin');
    else if (user.role === 'DONOR') setRoute('donor');
    else setRoute('recipient');
  };

  const handleRegisterDonor = (data: Omit<PreviewDonor, 'id' | 'userId'>) => {
    const newUserId = Math.max(0, ...users.map((u) => u.id)) + 1;
    const newDonorId = Math.max(0, ...donors.map((d) => d.id)) + 1;
    const newUser: PreviewUser = {
      id: newUserId,
      fullName: data.fullName,
      email: data.email,
      phoneNumber: data.phoneNumber,
      role: 'DONOR',
      createdAt: '2026-12-07',
    };
    const newDonor: PreviewDonor = {
      id: newDonorId,
      userId: newUserId,
      ...data,
    };
    setUsers((prev) => [newUser, ...prev]);
    setDonors((prev) => [newDonor, ...prev]);
    setCurrentUser(newUser);
    setRoute('donor');
  };

  const handleRegisterRecipient = (data: { fullName: string; email: string; phoneNumber: string }) => {
    const newUserId = Math.max(0, ...users.map((u) => u.id)) + 1;
    const newUser: PreviewUser = {
      id: newUserId,
      fullName: data.fullName,
      email: data.email,
      phoneNumber: data.phoneNumber,
      role: 'RECIPIENT',
      createdAt: '2026-12-07',
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    setRoute('recipient');
  };

  const handleUpdateDonor = (updated: PreviewDonor) => {
    setDonors((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    setUsers((prev) =>
      prev.map((u) =>
        u.id === updated.userId
          ? { ...u, fullName: updated.fullName, phoneNumber: updated.phoneNumber }
          : u
      )
    );
  };

  const handleDeleteDonor = (donorId: number) => {
    const target = donors.find((d) => d.id === donorId);
    setDonors((prev) => prev.filter((d) => d.id !== donorId));
    if (target) {
      setUsers((prev) => prev.filter((u) => u.id !== target.userId));
    }
  };

  const handleUpdateRequestStatus = (requestId: number, status: RequestStatus): string | null => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return 'Request not found.';
    if (req.status === 'COMPLETED') return 'Completed requests cannot be modified.';

    if (status === 'COMPLETED') {
      const stock = inventory.find((i) => i.bloodGroup === req.bloodGroup);
      if (!stock || stock.unitsAvailable < req.unitsRequired) {
        return `Insufficient ${req.bloodGroup} inventory. Available: ${stock?.unitsAvailable ?? 0}, required: ${req.unitsRequired}.`;
      }
      setInventory((prev) =>
        prev.map((i) =>
          i.bloodGroup === req.bloodGroup
            ? { ...i, unitsAvailable: i.unitsAvailable - req.unitsRequired }
            : i
        )
      );
    }

    setRequests((prev) => prev.map((r) => (r.id === requestId ? { ...r, status } : r)));

    const newNotifs: Omit<PreviewNotification, 'id'>[] = [
      {
        userId: req.recipientId,
        requestId: req.id,
        type: 'REQUEST_STATUS_UPDATED',
        title: `Request #${req.id} updated to ${status}`,
        message: `Your ${req.bloodGroup} request for ${req.patientName} at ${req.hospitalName} is now ${status}.`,
        read: false,
        createdAt: '2026-12-07 20:50',
      },
    ];
    if (req.pledgedDonorId) {
      const pledged = donors.find((d) => d.id === req.pledgedDonorId);
      if (pledged) {
        newNotifs.push({
          userId: pledged.userId,
          requestId: req.id,
          type: 'REQUEST_STATUS_UPDATED',
          title: `Pledged Request #${req.id} ${status}`,
          message: `Admin updated Request #${req.id} (${req.hospitalName}) to ${status}.`,
          read: false,
          createdAt: '2026-12-07 20:50',
        });
      }
    }
    pushNotifications(newNotifs);
    return null;
  };

  const handleUpdateInventory = (bloodGroup: BloodGroup, unitsAvailable: number, minimumThreshold: number) => {
    setInventory((prev) =>
      prev.map((item) =>
        item.bloodGroup === bloodGroup
          ? { ...item, unitsAvailable, minimumThreshold }
          : item
      )
    );
  };

  const handleRecordDonation = (data: {
    donorId: number;
    unitsDonated: number;
    donationDate: string;
    donationCenter: string;
    notes: string;
  }): string | null => {
    const donor = donors.find((d) => d.id === data.donorId);
    if (!donor) return 'Donor not found.';
    const elig = checkDonorEligibility(donor.age, donor.lastDonationDate);
    if (!elig.eligible) {
      return `${donor.fullName} is in the 90-day recovery window. Next eligible date: ${elig.nextEligibleDate}.`;
    }

    const newDonation: PreviewDonation = {
      id: Math.max(500, ...donations.map((d) => d.id)) + 1,
      donorId: donor.id,
      donorName: donor.fullName,
      bloodGroup: donor.bloodGroup,
      unitsDonated: data.unitsDonated,
      donationDate: data.donationDate,
      donationCenter: data.donationCenter,
      notes: data.notes || 'Recorded by administrator',
    };

    setDonations((prev) => [newDonation, ...prev]);
    setInventory((prev) =>
      prev.map((i) =>
        i.bloodGroup === donor.bloodGroup
          ? { ...i, unitsAvailable: i.unitsAvailable + data.unitsDonated }
          : i
      )
    );
    setDonors((prev) =>
      prev.map((d) =>
        d.id === donor.id ? { ...d, lastDonationDate: data.donationDate } : d
      )
    );
    return null;
  };

  const handleSubmitRequest = (
    req: Omit<PreviewBloodRequest, 'id' | 'recipientId' | 'recipientName' | 'status' | 'createdAt'>
  ) => {
    const recipient = activeRecipientProfile;
    const newReqId = Math.max(100, ...requests.map((r) => r.id)) + 1;
    const newReq: PreviewBloodRequest = {
      id: newReqId,
      recipientId: recipient.id,
      recipientName: recipient.fullName,
      ...req,
      status: 'PENDING',
      pledgedDonorId: null,
      pledgedDonorName: null,
      donorResponseNote: null,
      pledgedAt: null,
      createdAt: '2026-12-07',
    };
    setRequests((prev) => [newReq, ...prev]);

    const targets = req.preferredDonorId
      ? donors.filter((d) => d.id === req.preferredDonorId)
      : donors.filter((d) => d.available && d.bloodGroup === req.bloodGroup);

    const notifs: Omit<PreviewNotification, 'id'>[] = targets.map((donor) => ({
      userId: donor.userId,
      requestId: newReqId,
      type: 'BLOOD_REQUEST_CREATED',
      title: `Urgent ${req.bloodGroup} Request in ${req.hospitalCity}`,
      message: `${req.hospitalName} needs ${req.unitsRequired} unit(s) of ${req.bloodGroup} blood (${req.urgency}) for ${req.patientName}. Open Notifications or Blood Requests to pledge.`,
      read: false,
      createdAt: '2026-12-07 20:50',
    }));

    notifs.push({
      userId: recipient.id,
      requestId: newReqId,
      type: 'BLOOD_REQUEST_CREATED',
      title: `Request #${newReqId} Broadcast to ${targets.length} Donor(s)`,
      message: `Your ${req.bloodGroup} blood request for ${req.patientName} has been sent to matching donors.`,
      read: false,
      createdAt: '2026-12-07 20:50',
    });

    pushNotifications(notifs);

    if (targets.length > 0) {
      const firstDonorUser = users.find((u) => u.id === targets[0].userId);
      setToast({
        title: `${targets.length} Matching Donor(s) Notified`,
        body: `Sent ${req.bloodGroup} alert to ${targets.map((t) => t.fullName).join(', ')}.`,
        targetRoute: 'donor',
        targetUser: firstDonorUser,
      });
    }
  };

  const handleDonorRespond = (requestId: number, accept: boolean, note: string): string | null => {
    const req = requests.find((r) => r.id === requestId);
    const donor = activeDonorProfile;
    if (!req) return 'Blood request not found.';
    if (req.status === 'COMPLETED' || req.status === 'REJECTED') {
      return 'This blood request is no longer active.';
    }
    if (donor.bloodGroup !== req.bloodGroup) {
      return `Blood group mismatch: request requires ${req.bloodGroup}.`;
    }

    if (accept) {
      const elig = checkDonorEligibility(donor.age, donor.lastDonationDate);
      if (!elig.eligible) {
        return `You are in the 90-day recovery window until ${elig.nextEligibleDate}.`;
      }
      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? {
                ...r,
                pledgedDonorId: donor.id,
                pledgedDonorName: donor.fullName,
                donorResponseNote: note.trim() || 'Confirmed availability for donation',
                pledgedAt: '2026-12-07 20:52',
              }
            : r
        )
      );
    }

    pushNotifications([
      {
        userId: req.recipientId,
        requestId: req.id,
        type: accept ? 'DONOR_PLEDGED' : 'DONOR_DECLINED',
        title: accept
          ? `Donor Pledged for Request #${req.id}`
          : `Donor Unavailable for Request #${req.id}`,
        message: accept
          ? `${donor.fullName} (${donor.bloodGroup}, ${donor.city}) pledged to donate for ${req.patientName}.${
              note.trim() ? ` Note: "${note.trim()}"` : ''
            }`
          : `${donor.fullName} (${donor.bloodGroup}) is currently unavailable. Other matching donors remain notified.`,
        read: false,
        createdAt: '2026-12-07 20:52',
      },
    ]);

    const recipientUser = users.find((u) => u.id === req.recipientId);
    setToast({
      title: accept ? 'Recipient Notified of Pledge' : 'Recipient Notified',
      body: accept
        ? `${req.recipientName} received your pledge for Request #${req.id}.`
        : `${req.recipientName} received your availability update.`,
      targetRoute: 'recipient',
      targetUser: recipientUser,
    });
    return null;
  };

  const handleMarkNotificationRead = (id: number) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllReadForUser = (userId: number) => {
    setNotifications((prev) => prev.map((n) => (n.userId === userId ? { ...n, read: true } : n)));
  };

  const activeDonorProfile = currentUser
    ? donors.find((d) => d.userId === currentUser.id) || donors[0]
    : donors[0];

  const activeRecipientProfile =
    currentUser && currentUser.role === 'RECIPIENT'
      ? currentUser
      : users.find((u) => u.role === 'RECIPIENT') || users[5];

  const donorNotifications = notifications.filter((n) => n.userId === activeDonorProfile.userId);
  const recipientNotifications = notifications.filter((n) => n.userId === activeRecipientProfile.id);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            onClick={() => setRoute('landing')}
            className="flex items-center gap-2 text-lg font-bold text-[#0F294A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-7 h-7 rounded bg-[#C81E1E] text-white inline-flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </span>
            <span>LifePulse Blood Bank</span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              onClick={() => setRoute('landing')}
              className={`hover:text-[#C81E1E] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route === 'landing' ? 'text-[#C81E1E] font-semibold' : ''
              }`}
            >
              Home
            </button>
            <button
              onClick={() => {
                setCurrentUser(users.find((u) => u.role === 'ADMIN') || users[0]);
                setRoute('admin');
              }}
              className={`hover:text-[#C81E1E] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route === 'admin' ? 'text-[#C81E1E] font-semibold' : ''
              }`}
            >
              Admin Console
            </button>
            <button
              onClick={() => {
                const donorUser = users.find((u) => u.role === 'DONOR') || users[1];
                setCurrentUser(donorUser);
                setRoute('donor');
              }}
              className={`hover:text-[#C81E1E] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route === 'donor' ? 'text-[#C81E1E] font-semibold' : ''
              }`}
            >
              Donor Portal
            </button>
            <button
              onClick={() => {
                const recUser = users.find((u) => u.role === 'RECIPIENT') || users[5];
                setCurrentUser(recUser);
                setRoute('recipient');
              }}
              className={`hover:text-[#C81E1E] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route === 'recipient' ? 'text-[#C81E1E] font-semibold' : ''
              }`}
            >
              Recipient Portal
            </button>
            <button
              onClick={() => setRoute('spring-guide')}
              className={`hover:text-[#C81E1E] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route === 'spring-guide' ? 'text-[#C81E1E] font-semibold' : ''
              }`}
            >
              Spring Boot Setup
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {currentUser ? (
              <button
                onClick={() => {
                  setCurrentUser(null);
                  setRoute('login');
                }}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign Out ({currentUser.role})
              </button>
            ) : (
              <button
                onClick={() => setRoute('login')}
                className="px-4 py-2 rounded-lg bg-[#C81E1E] hover:bg-[#A61515] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                Portal Sign In
              </button>
            )}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
            >
              Menu
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-6 py-3 flex flex-col gap-2 text-sm font-medium text-slate-700">
            <button
              onClick={() => { setRoute('landing'); setMobileMenuOpen(false); }}
              className="text-left py-1.5 hover:text-[#C81E1E]"
            >
              Home
            </button>
            <button
              onClick={() => {
                setCurrentUser(users.find((u) => u.role === 'ADMIN') || users[0]);
                setRoute('admin');
                setMobileMenuOpen(false);
              }}
              className="text-left py-1.5 hover:text-[#C81E1E]"
            >
              Admin Console
            </button>
            <button
              onClick={() => {
                setCurrentUser(users.find((u) => u.role === 'DONOR') || users[1]);
                setRoute('donor');
                setMobileMenuOpen(false);
              }}
              className="text-left py-1.5 hover:text-[#C81E1E]"
            >
              Donor Portal
            </button>
            <button
              onClick={() => {
                setCurrentUser(users.find((u) => u.role === 'RECIPIENT') || users[5]);
                setRoute('recipient');
                setMobileMenuOpen(false);
              }}
              className="text-left py-1.5 hover:text-[#C81E1E]"
            >
              Recipient Portal
            </button>
            <button
              onClick={() => { setRoute('spring-guide'); setMobileMenuOpen(false); }}
              className="text-left py-1.5 hover:text-[#C81E1E]"
            >
              Spring Boot Setup
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        {route === 'landing' && (
          <LandingView
            donors={donors}
            inventory={inventory}
            requests={requests}
            donations={donations}
            onNavigate={(next) => setRoute(next)}
          />
        )}

        {(route === 'login' || route === 'donor-register' || route === 'recipient-register') && (
          <AuthViews
            mode={route}
            users={users}
            onSwitchMode={(m) => setRoute(m)}
            onLoginSuccess={handleLoginSuccess}
            onRegisterDonor={handleRegisterDonor}
            onRegisterRecipient={handleRegisterRecipient}
          />
        )}

        {route === 'admin' && (
          <AdminPortal
            donors={donors}
            users={users}
            requests={requests}
            inventory={inventory}
            donations={donations}
            onUpdateDonor={handleUpdateDonor}
            onDeleteDonor={handleDeleteDonor}
            onUpdateRequestStatus={handleUpdateRequestStatus}
            onUpdateInventory={handleUpdateInventory}
            onRecordDonation={handleRecordDonation}
          />
        )}

        {route === 'donor' && (
          <DonorPortal
            donor={activeDonorProfile}
            requests={requests}
            donations={donations}
            notifications={donorNotifications}
            onUpdateProfile={handleUpdateDonor}
            onDonorRespond={handleDonorRespond}
            onMarkNotificationRead={handleMarkNotificationRead}
            onMarkAllNotificationsRead={() => handleMarkAllReadForUser(activeDonorProfile.userId)}
          />
        )}

        {route === 'recipient' && (
          <RecipientPortal
            recipient={activeRecipientProfile}
            donors={donors}
            inventory={inventory}
            requests={requests}
            notifications={recipientNotifications}
            onSubmitRequest={handleSubmitRequest}
            onMarkNotificationRead={handleMarkNotificationRead}
            onMarkAllNotificationsRead={() => handleMarkAllReadForUser(activeRecipientProfile.id)}
          />
        )}

        {route === 'spring-guide' && <SpringBootGuide />}
      </main>

      {/* Live Cross-Portal Notification Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-40 max-w-sm bg-[#0F294A] text-white rounded-xl p-4 shadow-lg border border-white/15">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Bell className="w-4 h-4 text-red-300 mt-0.5 shrink-0" />
              <div>
                <div className="text-sm font-bold">{toast.title}</div>
                <p className="text-xs text-slate-200 mt-0.5 leading-relaxed">{toast.body}</p>
                {toast.targetRoute && (
                  <button
                    onClick={() => {
                      if (toast.targetUser) setCurrentUser(toast.targetUser);
                      if (toast.targetRoute) setRoute(toast.targetRoute);
                      setToast(null);
                    }}
                    className="mt-2 px-3 py-1 rounded bg-[#C81E1E] hover:bg-[#A61515] text-white text-xs font-semibold cursor-pointer"
                  >
                    Open {toast.targetRoute === 'donor' ? 'Donor Portal' : 'Recipient Portal'}
                  </button>
                )}
              </div>
            </div>
            <button
              aria-label="Close notification"
              onClick={() => setToast(null)}
              className="text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Clean Footer */}
      <footer className="bg-[#091B33] text-slate-300 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div>
            <div className="font-bold text-white text-sm mb-1">
              LifePulse Blood Donation Management System
            </div>
            <p className="text-slate-400">
              Java 17 · Spring Boot 3 · Spring Security · Spring Data JPA · Thymeleaf · Bootstrap 5 · MySQL 8
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setRoute('donor-register')} className="hover:text-white cursor-pointer">
              Become a Donor
            </button>
            <button onClick={() => setRoute('recipient-register')} className="hover:text-white cursor-pointer">
              Request Blood
            </button>
            <button onClick={() => setRoute('spring-guide')} className="hover:text-white cursor-pointer">
              Local Setup
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
