import React, { useState } from 'react';
import { CheckCircle2, FileText, Globe, Landmark, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { authFetch } from '../lib/firebase.ts';

const DONATION_CATEGORIES = [
  'Public Donations',
  'Monthly Membership Fee',
  'Khums',
  'Sadaqat & Donations',
  'Monthly Student Fees',
  'Sponsorship',
  'Zakat',
  'Nadhr',
  'Kaffarah',
  'Radd al-Mazalim',
  'Other Religious Contributions',
] as const;

interface ReceiptRecord {
  receiptNo: string;
  donorName: string;
  region: string;
  category: string;
  paymentMethod: string;
  amount: number;
  currency: string;
  recurring: boolean;
  paymentStatus: string;
  createdAt?: string;
}

export const DonationPortalPage: React.FC = () => {
  const { profile } = useAuth();
  const [region, setRegion] = useState<'Pakistan' | 'International'>('Pakistan');
  const [category, setCategory] = useState<string>('Zakat');
  const [paymentMethod, setPaymentMethod] = useState<string>('Bank Transfer (IBFT)');
  const [currency, setCurrency] = useState<'PKR' | 'USD' | 'GBP' | 'EUR'>('PKR');
  const [amount, setAmount] = useState<string>('15000');
  const [recurring, setRecurring] = useState(false);
  const [donorName, setDonorName] = useState(profile?.fullName || '');
  const [donorEmail, setDonorEmail] = useState(profile?.email || '');
  const [donorPhone, setDonorPhone] = useState(profile?.phone || '');
  const [gatewayReference, setGatewayReference] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [lookupCode, setLookupCode] = useState('');
  const [lookupResult, setLookupResult] = useState<ReceiptRecord | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const handleRegionChange = (next: 'Pakistan' | 'International') => {
    setRegion(next);
    if (next === 'Pakistan') {
      setCurrency('PKR');
      setPaymentMethod('Bank Transfer (IBFT)');
    } else {
      setCurrency('USD');
      setPaymentMethod('Wire / SWIFT');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const payload = {
      donorName: donorName || profile?.fullName || '',
      donorEmail: donorEmail || profile?.email || '',
      donorPhone,
      region,
      category,
      paymentMethod,
      amount: Number(amount),
      currency,
      recurring,
      gatewayReference,
      notes,
    };

    try {
      const res = profile
        ? await authFetch('/api/donations', { method: 'POST', body: JSON.stringify(payload) })
        : await fetch('/api/donations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not record donation pledge.');
      setReceipt(json.donation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    if (!lookupCode.trim()) return;
    const res = await fetch(`/api/donations/receipt/${encodeURIComponent(lookupCode.trim())}`);
    const json = await res.json();
    if (!res.ok) {
      setLookupError(json.error || 'Receipt not found.');
    } else {
      setLookupResult(json.receipt);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-3xl mb-8">
        <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-2">
          Segregated Philanthropic Ledger
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#0F3D2E]">
          Online Donation & Religious Contributions Portal
        </h1>
        <p className="mt-3 text-sm text-[#3A4A41] leading-relaxed">
          Select your contribution category and region. Online card checkout is gateway-ready and
          never simulates fake payment confirmation—all pledges receive an official tracking
          receipt and remain pending until verified by our live gateway or accounts desk.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Column */}
        <div className="lg:col-span-8 bg-white border border-[#E2E7E1] p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Region Switch */}
            <div>
              <label className="block text-xs font-semibold text-[#0F3D2E] mb-2">
                1. Donor Region
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleRegionChange('Pakistan')}
                  className={`p-3 border text-left flex items-center gap-2.5 cursor-pointer ${
                    region === 'Pakistan'
                      ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                      : 'bg-[#F9FAF8] text-[#2E3D35] border-[#D7DDD6]'
                  }`}
                >
                  <Landmark className="w-4 h-4 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold">Pakistan Donations</div>
                    <div className="text-[11px] opacity-80">IBFT, JazzCash, Easypaisa (PKR)</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleRegionChange('International')}
                  className={`p-3 border text-left flex items-center gap-2.5 cursor-pointer ${
                    region === 'International'
                      ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                      : 'bg-[#F9FAF8] text-[#2E3D35] border-[#D7DDD6]'
                  }`}
                >
                  <Globe className="w-4 h-4 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold">International Donors</div>
                    <div className="text-[11px] opacity-80">SWIFT / Card Gateway (USD, GBP, EUR)</div>
                  </div>
                </button>
              </div>
            </div>

            {/* 11 Categories */}
            <div>
              <label className="block text-xs font-semibold text-[#0F3D2E] mb-2">
                2. Contribution Category (All 11 Foundation Ledgers)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {DONATION_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-2 text-xs text-left border transition-colors cursor-pointer ${
                      category === cat
                        ? 'bg-[#FAF6EC] border-[#B88A1E] text-[#0F3D2E] font-semibold'
                        : 'bg-white border-[#E2E7E1] text-[#3A4A41] hover:border-[#0F3D2E]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount & Payment Method */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#2E3D35] mb-1">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as 'PKR' | 'USD' | 'GBP' | 'EUR')}
                  className="w-full border border-[#D7DDD6] px-3 py-2 text-sm bg-white"
                >
                  <option value="PKR">PKR (Pakistani Rupee)</option>
                  <option value="USD">USD (US Dollar)</option>
                  <option value="GBP">GBP (British Pound)</option>
                  <option value="EUR">EUR (Euro)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2E3D35] mb-1">Amount</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full border border-[#D7DDD6] px-3 py-2 text-sm font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full border border-[#D7DDD6] px-3 py-2 text-sm bg-white"
                >
                  {region === 'Pakistan' ? (
                    <>
                      <option value="Bank Transfer (IBFT)">Bank Transfer (IBFT)</option>
                      <option value="JazzCash / Easypaisa">JazzCash / Easypaisa</option>
                      <option value="Local Card Gateway (Integration Ready)">
                        Local Card Gateway (Integration Ready)
                      </option>
                    </>
                  ) : (
                    <>
                      <option value="Wire / SWIFT">Wire / SWIFT</option>
                      <option value="International Card (Gateway Pending)">
                        International Card (Gateway Pending)
                      </option>
                    </>
                  )}
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#2E3D35] cursor-pointer">
              <input
                type="checkbox"
                checked={recurring}
                onChange={(e) => setRecurring(e.target.checked)}
                className="accent-[#0F3D2E]"
              />
              <span>Set as recurring monthly commitment</span>
            </label>

            {/* Donor Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E6EBE5]">
              <div>
                <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="Donor full name"
                  className="w-full border border-[#D7DDD6] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                  Email for Receipt *
                </label>
                <input
                  type="email"
                  required
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  placeholder="donor@example.com"
                  className="w-full border border-[#D7DDD6] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                  Phone (Optional)
                </label>
                <input
                  type="text"
                  value={donorPhone}
                  onChange={(e) => setDonorPhone(e.target.value)}
                  placeholder="+92..."
                  className="w-full border border-[#D7DDD6] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                  Bank / Transfer Reference (If already sent)
                </label>
                <input
                  type="text"
                  value={gatewayReference}
                  onChange={(e) => setGatewayReference(e.target.value)}
                  placeholder="e.g. IBFT-99210"
                  className="w-full border border-[#D7DDD6] px-3 py-2 text-sm font-mono-tabular"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#2E3D35] mb-1">
                Specific Intent or Note (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any specific religious allocation instruction or student fee reference"
                className="w-full border border-[#D7DDD6] px-3 py-2 text-sm"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-300 text-xs text-red-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-6 py-3 text-sm font-semibold bg-[#0F3D2E] text-white hover:bg-[#174F3B] cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Generating Receipt...' : 'Record Contribution & Generate Receipt'}
            </button>
          </form>
        </div>

        {/* Receipt & Lookup Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          {receipt && (
            <div className="bg-[#F1F7F3] border border-[#0F3D2E] p-6">
              <div className="flex items-center gap-2 text-[#0F3D2E] font-semibold text-sm mb-3">
                <CheckCircle2 className="w-5 h-5" />
                <span>Official Pledge Receipt Issued</span>
              </div>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#5B6B62]">Receipt No.</dt>
                  <dd className="font-mono-tabular font-semibold text-[#0F3D2E]">
                    {receipt.receiptNo}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#5B6B62]">Category</dt>
                  <dd className="font-medium">{receipt.category}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#5B6B62]">Amount</dt>
                  <dd className="font-mono-tabular font-semibold">
                    {receipt.currency} {receipt.amount.toLocaleString()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#5B6B62]">Status</dt>
                  <dd className="text-[#8C6A16] font-medium text-right">{receipt.paymentStatus}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={() => window.print()}
                className="mt-4 w-full py-2 text-xs font-semibold border border-[#0F3D2E] text-[#0F3D2E] bg-white hover:bg-[#F9FAF8] cursor-pointer"
              >
                Print / Save Receipt
              </button>
            </div>
          )}

          {/* Bank Details Placeholder */}
          <div className="bg-white border border-[#E2E7E1] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-3">
              Official Account Coordinates
            </h2>
            <p className="text-xs text-[#5B6B62] mb-4">
              Placeholders below until verified banking IBANs and merchant gateway keys are configured.
            </p>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-[#F9FAF8] border border-[#E2E7E1]">
                <p className="font-semibold text-[#0F3D2E]">Zakat & Khums Trust Account</p>
                <p className="font-mono-tabular text-[#4A5A51] mt-1">
                  IBAN: [PK00-BWF-ZAKAT-PLACEHOLDER]
                </p>
              </div>
              <div className="p-3 bg-[#F9FAF8] border border-[#E2E7E1]">
                <p className="font-semibold text-[#0F3D2E]">General Welfare & Sponsorship</p>
                <p className="font-mono-tabular text-[#4A5A51] mt-1">
                  IBAN: [PK00-BWF-GENERAL-PLACEHOLDER]
                </p>
              </div>
            </div>
          </div>

          {/* Receipt Verification Lookup */}
          <div className="bg-white border border-[#E2E7E1] p-6">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-[#0F3D2E]" />
              <h2 className="font-display text-xl font-semibold text-[#0F3D2E]">
                Verify Receipt Number
              </h2>
            </div>
            <form onSubmit={handleLookup} className="flex gap-2">
              <input
                type="text"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="BWF-REC-DEMO-001"
                className="flex-1 border border-[#D7DDD6] px-3 py-2 text-xs font-mono-tabular"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-[#0F3D2E] text-white text-xs font-medium cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
            {lookupError && <p className="mt-2 text-xs text-red-700">{lookupError}</p>}
            {lookupResult && (
              <div className="mt-3 p-3 bg-[#F9FAF8] border border-[#E2E7E1] text-xs space-y-1">
                <p className="font-mono-tabular font-semibold text-[#0F3D2E]">
                  {lookupResult.receiptNo}
                </p>
                <p>
                  {lookupResult.category} · {lookupResult.currency}{' '}
                  {lookupResult.amount.toLocaleString()}
                </p>
                <p className="text-[#8C6A16]">{lookupResult.paymentStatus}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
