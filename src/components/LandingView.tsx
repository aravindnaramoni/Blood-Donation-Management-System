import React, { useState } from 'react';
import {
  ALL_BLOOD_GROUPS,
  PreviewBloodRequest,
  PreviewDonation,
  PreviewDonor,
  PreviewInventory,
} from '../data/previewData';

interface LandingViewProps {
  donors: PreviewDonor[];
  inventory: PreviewInventory[];
  requests: PreviewBloodRequest[];
  donations: PreviewDonation[];
  onNavigate: (view: 'donor-register' | 'recipient-register' | 'login' | 'spring-guide') => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  donors,
  inventory,
  donations,
  onNavigate,
}) => {
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactError, setContactError] = useState('');
  const [contactSuccess, setContactSuccess] = useState('');

  const totalUnits = inventory.reduce((sum, item) => sum + item.unitsAvailable, 0);
  const availableDonors = donors.filter((d) => d.available).length;

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    setContactSuccess('');
    if (!contactForm.name.trim() || !contactForm.email.includes('@') || !contactForm.message.trim()) {
      setContactError('Please enter your name, a valid email address, and your message.');
      return;
    }
    setContactSuccess(
      `Thank you, ${contactForm.name.trim()}. Our blood bank coordination desk has received your message.`
    );
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#0F294A] to-[#1E3A5F] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-red-200 mb-3">
              Regional Blood Bank &amp; Donor Coordination
            </p>
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.08] text-balance mb-5">
              Donate Blood, Save Lives
            </h1>
            <p className="text-base lg:text-lg text-slate-200 leading-relaxed max-w-xl mb-8">
              A single whole-blood donation supports up to three patients in trauma care, surgery, and oncology. Connect with verified blood banks and track real-time hospital blood needs.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('donor-register')}
                className="px-6 py-3 rounded-lg bg-[#C81E1E] hover:bg-[#A61515] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Become a Donor
              </button>
              <button
                onClick={() => onNavigate('recipient-register')}
                className="px-6 py-3 rounded-lg bg-white hover:bg-slate-100 text-[#0F294A] font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Request Blood
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[380px] rounded-xl overflow-hidden border border-white/15 bg-[#091B33]">
              <img
                src="/src/assets/images/hero_blood_donation_1796703867326.jpg"
                alt="Nurse preparing a clinical blood donation chair"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Live Metrics & Blood Group Availability Strip */}
      <section className="bg-white border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <div className="p-5 rounded-lg border border-slate-200 bg-slate-50/50">
              <div className="text-xs font-semibold text-slate-500 mb-1">Registered Donors</div>
              <div className="text-3xl font-bold text-[#0F294A] font-mono-num">{donors.length}</div>
            </div>
            <div className="p-5 rounded-lg border border-slate-200 bg-slate-50/50">
              <div className="text-xs font-semibold text-slate-500 mb-1">Available Donors</div>
              <div className="text-3xl font-bold text-emerald-700 font-mono-num">{availableDonors}</div>
            </div>
            <div className="p-5 rounded-lg border border-slate-200 bg-slate-50/50">
              <div className="text-xs font-semibold text-slate-500 mb-1">Units in Stock</div>
              <div className="text-3xl font-bold text-[#C81E1E] font-mono-num">{totalUnits}</div>
            </div>
            <div className="p-5 rounded-lg border border-slate-200 bg-slate-50/50">
              <div className="text-xs font-semibold text-slate-500 mb-1">Completed Donations</div>
              <div className="text-3xl font-bold text-[#0F294A] font-mono-num">{donations.length}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <h2 className="text-xl font-bold text-[#0F294A]">Blood Group Availability Overview</h2>
            <span className="text-xs text-slate-500">Live clinical inventory across 8 ABO / Rh groups</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {ALL_BLOOD_GROUPS.map((bg) => {
              const item = inventory.find((i) => i.bloodGroup === bg) || {
                bloodGroup: bg,
                unitsAvailable: 0,
                minimumThreshold: 5,
              };
              const low = item.unitsAvailable < item.minimumThreshold;
              return (
                <div
                  key={bg}
                  className="p-4 rounded-lg border border-slate-200 bg-white text-center"
                >
                  <div className="inline-flex items-center justify-center px-2.5 py-1 rounded bg-red-50 border border-red-200 text-[#C81E1E] font-mono-num font-bold text-sm mb-2">
                    {bg}
                  </div>
                  <div className="text-2xl font-bold text-slate-900 font-mono-num">
                    {item.unitsAvailable}
                  </div>
                  <div className="text-xs text-slate-500 mb-1">Units</div>
                  <div className={`text-xs font-semibold ${low ? 'text-[#C81E1E]' : 'text-emerald-700'}`}>
                    {low ? 'Low Stock' : 'Optimal'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blood Donation Awareness Section */}
      <section id="awareness" className="py-16">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-white aspect-[4/3]">
              <img
                src="/src/assets/images/awareness_blood_lab_1796703868126.jpg"
                alt="Modern hospital blood bank refrigeration and hematology laboratory"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7">
            <h2 className="text-3xl font-bold text-[#0F294A] mb-4 text-balance">
              Why Continuous Voluntary Donation Is Critical
            </h2>
            <p className="text-slate-600 leading-relaxed mb-6">
              Whole blood cannot be manufactured. Red blood cells last up to 42 days in cold storage, while platelets remain viable for only 5 days. Maintaining balanced inventory across every ABO and Rh group ensures hospitals respond immediately during trauma, surgeries, and high-risk deliveries.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-white border border-slate-200">
                <div className="text-sm font-bold text-[#C81E1E] mb-1">Every 2 Seconds</div>
                <p className="text-sm text-slate-600">
                  A patient in clinical care requires a blood component transfusion.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-white border border-slate-200">
                <div className="text-sm font-bold text-[#0F294A] mb-1">100% Screened Supply</div>
                <p className="text-sm text-slate-600">
                  Every unit is typed, cross-matched, and tested before hospital release.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 bg-white border-t border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="text-3xl font-bold text-[#0F294A] mb-2">How It Works</h2>
            <p className="text-slate-600">
              Role-isolated workflows connect voluntary donors, hospital recipients, and blood bank administrators.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-lg border border-slate-200 bg-slate-50/40">
              <div className="text-xs font-bold text-[#C81E1E] font-mono-num mb-2">01. Register &amp; Verify</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Donor &amp; Recipient Onboarding</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Donors register with blood group, city, and last donation date. Recipients create verified accounts to locate compatible donors and request units.
              </p>
            </div>
            <div className="p-6 rounded-lg border border-slate-200 bg-slate-50/40">
              <div className="text-xs font-bold text-[#C81E1E] font-mono-num mb-2">02. Match &amp; Review</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Urgency-Prioritized Requests</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Hospital requests include patient details, required units, and clinical urgency. Administrators review stock and approve or reject requests.
              </p>
            </div>
            <div className="p-6 rounded-lg border border-slate-200 bg-slate-50/40">
              <div className="text-xs font-bold text-[#C81E1E] font-mono-num mb-2">03. Fulfill &amp; Track</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Inventory &amp; Eligibility Sync</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Completed donations automatically update blood inventory counts and enforce each donor&apos;s 90-day medical recovery interval.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Blood Donation Benefits */}
      <section id="benefits" className="py-16">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-[#0F294A] mb-8">Benefits of Donating Blood</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="p-5 rounded-lg bg-white border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-2">Vital Health Check</h3>
              <p className="text-sm text-slate-600">
                Includes hemoglobin, blood pressure, pulse, and temperature screening before every donation.
              </p>
            </div>
            <div className="p-5 rounded-lg bg-white border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-2">Balanced Iron Stores</h3>
              <p className="text-sm text-slate-600">
                Periodic blood donation helps regulate iron balance and stimulates fresh red blood cell production.
              </p>
            </div>
            <div className="p-5 rounded-lg bg-white border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-2">90-Day Recovery Guard</h3>
              <p className="text-sm text-slate-600">
                Built-in eligibility tracking protects donor health by enforcing safe intervals between donations.
              </p>
            </div>
            <div className="p-5 rounded-lg bg-white border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-2">Protected Privacy</h3>
              <p className="text-sm text-slate-600">
                Donor contact numbers stay masked in public searches and unlock only for approved medical requests.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <h2 className="text-3xl font-bold text-[#0F294A] mb-3">Contact Coordination Desk</h2>
            <p className="text-slate-600 mb-6">
              Need assistance coordinating an emergency hospital request or organizing a community blood drive? Send our team a message.
            </p>
            <div className="space-y-3 text-sm text-slate-700">
              <div>
                <span className="font-semibold text-[#0F294A]">Center Address:</span> 420 Medical Center Parkway, Suite 200
              </div>
              <div>
                <span className="font-semibold text-[#0F294A]">24/7 Helpline:</span>{' '}
                <span className="font-mono-num">+1 (800) 555-0199</span>
              </div>
              <div>
                <span className="font-semibold text-[#0F294A]">Email:</span> coordination@lifepulsebank.org
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-slate-200">
              <button
                onClick={() => onNavigate('spring-guide')}
                className="text-sm font-semibold text-[#0F294A] hover:text-[#C81E1E] underline cursor-pointer"
              >
                View Spring Boot &amp; MySQL Local Setup Instructions
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={handleContactSubmit} className="p-6 rounded-xl border border-slate-200 bg-slate-50/40 space-y-4">
              {contactError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-[#C81E1E]">
                  {contactError}
                </div>
              )}
              {contactSuccess && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                  {contactSuccess}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="you@hospital.org"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Message</label>
                <textarea
                  rows={3}
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="How can our blood bank team help?"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#0F294A] hover:bg-[#091B33] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Send Inquiry
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
