import React, { useState } from 'react';
import { APIProvider, AdvancedMarker, InfoWindow, Map as GoogleMap, Pin, useAdvancedMarkerRef } from '@vis.gl/react-google-maps';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';

const CampusLocationMarker: React.FC = () => {
  const [infoOpen, setInfoOpen] = useState(false);
  const [markerRef, marker] = useAdvancedMarkerRef();
  const campusPosition = { lat: 33.6844, lng: 73.0479 };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={campusPosition}
        onClick={() => setInfoOpen((prev) => !prev)}
        title="Baqitullah Welfare Foundation Campus (Placeholder Pin)"
      >
        <Pin background="#0F3D2E" borderColor="#B88A1E" glyphColor="#FFFFFF" />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={240} onCloseClick={() => setInfoOpen(false)}>
          <div className="text-xs text-[#111C16] p-1">
            <strong className="block text-[#0F3D2E] mb-1">Baqitullah Welfare Foundation</strong>
            <p>[Placeholder Campus Address]</p>
            <p className="text-[#5B6B62] mt-1">Click map controls to explore campus surroundings.</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export const ContactPage: React.FC = () => {
  const [submissionType, setSubmissionType] = useState<'Contact Inquiry' | 'Complaint' | 'Feedback'>('Contact Inquiry');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const faqs = [
    {
      q: 'How are Zakat, Khums, and Sadaqat funds separated?',
      a: 'Each religious contribution category is recorded under its own segregated ledger tag and overseen by our Advisory Board and Honorary Treasurer.',
    },
    {
      q: 'How does the Foundation protect orphan children’s privacy?',
      a: 'Public sponsorship listings only display anonymized aliases and grade levels. Full identities and clinical records are strictly restricted to authorized staff and verified active sponsors.',
    },
    {
      q: 'How can I verify my online admission application status?',
      a: 'Visit the Online Admission Portal and enter your BWF-ADM-2026 tracking number to view Pending, Waitlisted, Approved, or Rejected status.',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSent(false);
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionType,
          senderName,
          senderEmail,
          senderPhone,
          subject,
          message,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not submit your message.');
      setSent(true);
      setSenderName('');
      setSenderEmail('');
      setSenderPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission error.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-3xl mb-8">
        <p className="text-xs font-medium tracking-wider text-[#8C6A16] mb-2">
          Support, Inquiries & Grievance Redressal
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#0F3D2E]">
          Contact Us & Feedback
        </h1>
        <p className="mt-3 text-sm text-[#3A4A41] leading-relaxed">
          Reach our administrative secretariat, file a formal safeguarding or service complaint, or
          share feedback. Official contact details below are placeholders until finalized.
        </p>
      </div>

      {/* Contact Coordinates */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white border border-[#E2E7E1] p-6">
          <MapPin className="w-5 h-5 text-[#0F3D2E] mb-2" />
          <h2 className="font-display text-xl font-semibold text-[#0F3D2E]">Office Address</h2>
          <p className="text-xs text-[#4A5A51] mt-1">
            [Placeholder: Baqitullah Welfare Campus, Sector-IV, City]
          </p>
        </div>
        <div className="bg-white border border-[#E2E7E1] p-6">
          <Phone className="w-5 h-5 text-[#0F3D2E] mb-2" />
          <h2 className="font-display text-xl font-semibold text-[#0F3D2E]">Telephone</h2>
          <p className="font-mono-tabular text-xs text-[#4A5A51] mt-1">
            +92 (000) 000-0000 [Placeholder]
          </p>
        </div>
        <div className="bg-white border border-[#E2E7E1] p-6">
          <Mail className="w-5 h-5 text-[#0F3D2E] mb-2" />
          <h2 className="font-display text-xl font-semibold text-[#0F3D2E]">Official Email</h2>
          <p className="font-mono-tabular text-xs text-[#4A5A51] mt-1">
            info@baqitullah.example [Placeholder]
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Form */}
        <div className="lg:col-span-6 bg-white border border-[#E2E7E1] p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-4">
            Send an Inquiry, Complaint, or Feedback
          </h2>

          <div className="grid grid-cols-3 gap-2 p-1 bg-[#EDF0EC] mb-5">
            {(['Contact Inquiry', 'Complaint', 'Feedback'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSubmissionType(t)}
                className={`py-2 text-xs font-medium cursor-pointer ${
                  submissionType === t ? 'bg-white text-[#0F3D2E] shadow-sm' : 'text-[#4A5A51]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Your Full Name *"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="border border-[#D7DDD6] px-3 py-2 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Email Address *"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                className="border border-[#D7DDD6] px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                placeholder="Phone (Optional)"
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                className="border border-[#D7DDD6] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Subject *"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="border border-[#D7DDD6] px-3 py-2 text-sm"
              />
            </div>
            <textarea
              required
              rows={4}
              placeholder="Write your message, complaint details, or feedback..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border border-[#D7DDD6] px-3 py-2 text-sm"
            />

            {error && <p className="text-xs text-red-700">{error}</p>}
            {sent && (
              <div className="p-3 bg-[#F1F7F3] border border-[#0F3D2E] text-xs text-[#0F3D2E] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Your {submissionType.toLowerCase()} has been logged with our secretariat.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-xs font-semibold bg-[#0F3D2E] text-white hover:bg-[#174F3B] cursor-pointer"
            >
              {submitting ? 'Submitting...' : `Submit ${submissionType}`}
            </button>
          </form>
        </div>

        {/* Google Maps Campus Locator */}
        <div className="lg:col-span-6 bg-white border border-[#E2E7E1] p-6 flex flex-col">
          <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-2">
            Campus Location Map
          </h2>
          <p className="text-xs text-[#5B6B62] mb-4">
            Interactive map view (showing regional placeholder marker until official campus GPS
            coordinates are finalized).
          </p>
          <div className="w-full h-[360px] border border-[#E2E7E1] overflow-hidden bg-[#EDF0EC]">
            {mapsApiKey ? (
              <APIProvider apiKey={mapsApiKey} libraries={['marker']}>
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  defaultCenter={{ lat: 33.6844, lng: 73.0479 }}
                  defaultZoom={12}
                  gestureHandling="cooperative"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  style={{ width: '100%', height: '100%' }}
                >
                  <CampusLocationMarker />
                </GoogleMap>
              </APIProvider>
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-center text-xs text-[#5B6B62]">
                Google Maps API key not configured in environment.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* FAQs */}
      <div className="bg-white border border-[#E2E7E1] p-6 sm:p-8">
        <h2 className="font-display text-2xl font-semibold text-[#0F3D2E] mb-4">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-[#EDF0EC]">
          {faqs.map((faq, idx) => (
            <div key={faq.q} className="py-3">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full text-left font-semibold text-sm text-[#0F3D2E] flex justify-between items-center cursor-pointer"
              >
                <span>{faq.q}</span>
                <span className="font-mono-tabular text-xs">{openFaq === idx ? '−' : '+'}</span>
              </button>
              {openFaq === idx && (
                <p className="mt-2 text-sm text-[#3A4A41] leading-relaxed">{faq.a}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
