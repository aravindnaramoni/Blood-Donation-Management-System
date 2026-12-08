export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type UserRole = 'ADMIN' | 'DONOR' | 'RECIPIENT';
export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
export type UrgencyLevel = 'NORMAL' | 'URGENT' | 'CRITICAL';
export type NotificationType =
  | 'BLOOD_REQUEST_CREATED'
  | 'DONOR_PLEDGED'
  | 'DONOR_DECLINED'
  | 'REQUEST_STATUS_UPDATED';

export interface PreviewUser {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: UserRole;
  createdAt: string;
}

export interface PreviewDonor {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: BloodGroup;
  city: string;
  address: string;
  lastDonationDate: string | null;
  available: boolean;
}

export interface PreviewInventory {
  bloodGroup: BloodGroup;
  unitsAvailable: number;
  minimumThreshold: number;
}

export interface PreviewBloodRequest {
  id: number;
  recipientId: number;
  recipientName: string;
  patientName: string;
  patientAge: number;
  hospitalName: string;
  hospitalCity: string;
  hospitalAddress: string;
  contactPhone: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  urgency: UrgencyLevel;
  reason: string;
  status: RequestStatus;
  preferredDonorId?: number | null;
  pledgedDonorId?: number | null;
  pledgedDonorName?: string | null;
  donorResponseNote?: string | null;
  pledgedAt?: string | null;
  createdAt: string;
}

export interface PreviewDonation {
  id: number;
  donorId: number;
  donorName: string;
  bloodGroup: BloodGroup;
  unitsDonated: number;
  donationDate: string;
  donationCenter: string;
  notes: string;
}

export interface PreviewNotification {
  id: number;
  userId: number;
  requestId: number | null;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export const ALL_BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const INITIAL_INVENTORY: PreviewInventory[] = [
  { bloodGroup: 'A+', unitsAvailable: 14, minimumThreshold: 5 },
  { bloodGroup: 'A-', unitsAvailable: 4, minimumThreshold: 5 },
  { bloodGroup: 'B+', unitsAvailable: 11, minimumThreshold: 5 },
  { bloodGroup: 'B-', unitsAvailable: 3, minimumThreshold: 4 },
  { bloodGroup: 'AB+', unitsAvailable: 7, minimumThreshold: 3 },
  { bloodGroup: 'AB-', unitsAvailable: 2, minimumThreshold: 3 },
  { bloodGroup: 'O+', unitsAvailable: 19, minimumThreshold: 8 },
  { bloodGroup: 'O-', unitsAvailable: 6, minimumThreshold: 5 },
];

export const INITIAL_USERS: PreviewUser[] = [
  { id: 1, fullName: 'Dr. Elena Rostova', email: 'admin@lifepulsebank.org', phoneNumber: '+1-800-555-0199', role: 'ADMIN', createdAt: '2026-01-10' },
  { id: 2, fullName: 'Marcus Vance', email: 'marcus.vance@example.org', phoneNumber: '+1-312-555-0142', role: 'DONOR', createdAt: '2026-02-02' },
  { id: 3, fullName: 'Priya Nair', email: 'priya.nair@example.org', phoneNumber: '+1-312-555-0188', role: 'DONOR', createdAt: '2026-02-14' },
  { id: 4, fullName: 'Daniel Okafor', email: 'daniel.okafor@example.org', phoneNumber: '+1-617-555-0124', role: 'DONOR', createdAt: '2026-03-01' },
  { id: 5, fullName: 'Hannah Brooks', email: 'hannah.brooks@example.org', phoneNumber: '+1-206-555-0176', role: 'DONOR', createdAt: '2026-03-18' },
  { id: 6, fullName: 'Mercy General Intake', email: 'intake@mercygeneral.org', phoneNumber: '+1-312-555-0190', role: 'RECIPIENT', createdAt: '2026-04-05' },
  { id: 7, fullName: 'Claire Bennett', email: 'claire.bennett@example.org', phoneNumber: '+1-617-555-0161', role: 'RECIPIENT', createdAt: '2026-04-12' },
];

export const INITIAL_DONORS: PreviewDonor[] = [
  {
    id: 1,
    userId: 2,
    fullName: 'Marcus Vance',
    email: 'marcus.vance@example.org',
    phoneNumber: '+1-312-555-0142',
    age: 31,
    gender: 'Male',
    bloodGroup: 'O+',
    city: 'Chicago',
    address: '410 N Michigan Ave, Apt 6B',
    lastDonationDate: '2026-07-15',
    available: true,
  },
  {
    id: 2,
    userId: 3,
    fullName: 'Priya Nair',
    email: 'priya.nair@example.org',
    phoneNumber: '+1-312-555-0188',
    age: 27,
    gender: 'Female',
    bloodGroup: 'A-',
    city: 'Chicago',
    address: '1120 W Fulton Market',
    lastDonationDate: '2026-10-20',
    available: true,
  },
  {
    id: 3,
    userId: 4,
    fullName: 'Daniel Okafor',
    email: 'daniel.okafor@example.org',
    phoneNumber: '+1-617-555-0124',
    age: 38,
    gender: 'Male',
    bloodGroup: 'O-',
    city: 'Boston',
    address: '75 Boylston St',
    lastDonationDate: null,
    available: true,
  },
  {
    id: 4,
    userId: 5,
    fullName: 'Hannah Brooks',
    email: 'hannah.brooks@example.org',
    phoneNumber: '+1-206-555-0176',
    age: 29,
    gender: 'Female',
    bloodGroup: 'B+',
    city: 'Seattle',
    address: '210 Pine St',
    lastDonationDate: '2026-06-10',
    available: false,
  },
];

export const INITIAL_REQUESTS: PreviewBloodRequest[] = [
  {
    id: 101,
    recipientId: 6,
    recipientName: 'Mercy General Intake',
    patientName: 'Arthur Pendelton',
    patientAge: 58,
    hospitalName: 'Mercy General Hospital',
    hospitalCity: 'Chicago',
    hospitalAddress: '2525 S Michigan Ave',
    contactPhone: '+1-312-555-0190',
    bloodGroup: 'O+',
    unitsRequired: 3,
    urgency: 'CRITICAL',
    reason: 'Emergency cardiac bypass surgery',
    status: 'PENDING',
    pledgedDonorId: null,
    pledgedDonorName: null,
    donorResponseNote: null,
    pledgedAt: null,
    createdAt: '2026-12-06',
  },
  {
    id: 102,
    recipientId: 7,
    recipientName: 'Claire Bennett',
    patientName: 'Liam Bennett',
    patientAge: 14,
    hospitalName: 'Boston Harbor Medical Center',
    hospitalCity: 'Boston',
    hospitalAddress: '800 Harrison Ave',
    contactPhone: '+1-617-555-0161',
    bloodGroup: 'A-',
    unitsRequired: 2,
    urgency: 'URGENT',
    reason: 'Scheduled orthopedic reconstruction',
    status: 'APPROVED',
    pledgedDonorId: 2,
    pledgedDonorName: 'Priya Nair',
    donorResponseNote: 'Confirmed for morning intake at 9:30 AM',
    pledgedAt: '2026-12-05 14:20',
    createdAt: '2026-12-04',
  },
  {
    id: 103,
    recipientId: 6,
    recipientName: 'Mercy General Intake',
    patientName: 'Sofia Alvarez',
    patientAge: 34,
    hospitalName: 'Mercy General Hospital',
    hospitalCity: 'Chicago',
    hospitalAddress: '2525 S Michigan Ave',
    contactPhone: '+1-312-555-0190',
    bloodGroup: 'B+',
    unitsRequired: 2,
    urgency: 'NORMAL',
    reason: 'Post-operative anemia support',
    status: 'COMPLETED',
    pledgedDonorId: 4,
    pledgedDonorName: 'Hannah Brooks',
    donorResponseNote: 'Donation completed',
    pledgedAt: '2026-11-29 11:10',
    createdAt: '2026-11-28',
  },
];

export const INITIAL_DONATIONS: PreviewDonation[] = [
  {
    id: 501,
    donorId: 2,
    donorName: 'Priya Nair',
    bloodGroup: 'A-',
    unitsDonated: 1,
    donationDate: '2026-10-20',
    donationCenter: 'Chicago Central Blood Bank',
    notes: 'Whole blood unit screened and refrigerated',
  },
  {
    id: 502,
    donorId: 1,
    donorName: 'Marcus Vance',
    bloodGroup: 'O+',
    unitsDonated: 1,
    donationDate: '2026-07-15',
    donationCenter: 'Chicago Central Blood Bank',
    notes: 'Routine voluntary donation',
  },
  {
    id: 503,
    donorId: 4,
    donorName: 'Hannah Brooks',
    bloodGroup: 'B+',
    unitsDonated: 2,
    donationDate: '2026-06-10',
    donationCenter: 'Puget Sound Regional Center',
    notes: 'Double red cell collection',
  },
];

export const INITIAL_NOTIFICATIONS: PreviewNotification[] = [
  {
    id: 1,
    userId: 2,
    requestId: 101,
    type: 'BLOOD_REQUEST_CREATED',
    title: 'Urgent O+ Blood Request in Chicago',
    message:
      'Mercy General Hospital needs 3 unit(s) of O+ blood (Critical) for Arthur Pendelton. Pledge your donation to notify the recipient.',
    read: false,
    createdAt: '2026-12-06 16:40',
  },
  {
    id: 2,
    userId: 6,
    requestId: 101,
    type: 'BLOOD_REQUEST_CREATED',
    title: 'Request #101 Broadcast to Matching Donors',
    message:
      'Your O+ request for Arthur Pendelton at Mercy General Hospital was sent to eligible O+ donors.',
    read: false,
    createdAt: '2026-12-06 16:40',
  },
  {
    id: 3,
    userId: 7,
    requestId: 102,
    type: 'DONOR_PLEDGED',
    title: 'Donor Pledged for Request #102',
    message:
      'Priya Nair (A-, Chicago) accepted your request for Liam Bennett. Note: Confirmed for morning intake at 9:30 AM.',
    read: false,
    createdAt: '2026-12-05 14:20',
  },
];

export function checkDonorEligibility(age: number, lastDonationDate: string | null): {
  eligible: boolean;
  daysRemaining: number;
  nextEligibleDate: string;
} {
  if (age < 18 || age > 65) {
    return { eligible: false, daysRemaining: 0, nextEligibleDate: 'Age outside 18-65 range' };
  }
  if (!lastDonationDate) {
    return { eligible: true, daysRemaining: 0, nextEligibleDate: 'Eligible today' };
  }
  const last = new Date(lastDonationDate);
  const now = new Date('2026-12-07');
  const diffDays = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
  const remaining = Math.max(0, 90 - diffDays);
  const nextDate = new Date(last.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return {
    eligible: remaining === 0,
    daysRemaining: remaining,
    nextEligibleDate: remaining === 0 ? 'Eligible today' : nextDate,
  };
}
