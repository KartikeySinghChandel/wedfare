import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Calendar,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Send,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import type { LeadRecord, LeadStatus } from '../../data/weddings';

interface LeadsPanelProps {
  leads: LeadRecord[];
  studioName: string;
  onUpdateLeads: (list: LeadRecord[]) => void;
  onConvertLeadToClient: (lead: LeadRecord) => void;
}

const STATUSES: LeadStatus[] = ['New', 'Contacted', 'Quoted', 'Booked', 'Lost'];

const STATUS_STYLE: Record<LeadStatus, string> = {
  New: 'bg-blue-50 text-blue-700 border-blue-200',
  Contacted: 'bg-amber-50 text-amber-700 border-amber-200',
  Quoted: 'bg-purple-50 text-purple-700 border-purple-200',
  Booked: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Lost: 'bg-[#f4f0ec] text-[#7a746c] border-[#e6e1db]',
};

const QUICK_REPLIES = [
  'Thank you for reaching out! We are available on your date. Shall we schedule a quick call?',
  'Our full wedding package includes candid + cinematic team, WedFace AI selfie album & Google Drive backup.',
  'Here is a live sample gallery with AI face search: https://wedfare.vercel.app/w/ANVI-9SJV',
];

export default function LeadsPanel({
  leads,
  studioName,
  onUpdateLeads,
  onConvertLeadToClient,
}: LeadsPanelProps) {
  const [filter, setFilter] = useState<'All' | LeadStatus>('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(leads[0]?.id || '');
  const [replyText, setReplyText] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  // Add Lead fields
  const [nName, setNName] = useState('');
  const [nPhone, setNPhone] = useState('');
  const [nEmail, setNEmail] = useState('');
  const [nEvent, setNEvent] = useState('Wedding');
  const [nDate, setNDate] = useState('');
  const [nCity, setNCity] = useState('');
  const [nBudget, setNBudget] = useState('');
  const [nMsg, setNMsg] = useState('');

  const filtered = leads.filter((l) => {
    const matchStatus = filter === 'All' || l.status === filter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.city.toLowerCase().includes(q) ||
      l.phone.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const activeLead = leads.find((l) => l.id === selectedId) || filtered[0] || null;

  function selectLead(id: string) {
    setSelectedId(id);
    const updated = leads.map((l) => (l.id === id ? { ...l, unread: false } : l));
    onUpdateLeads(updated);
  }

  function handleSendReply(e?: React.FormEvent, customText?: string) {
    if (e) e.preventDefault();
    const text = (customText ?? replyText).trim();
    if (!text || !activeLead) return;
    const now = new Date().toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const updated = leads.map((l) =>
      l.id === activeLead.id
        ? {
            ...l,
            status: l.status === 'New' ? ('Contacted' as LeadStatus) : l.status,
            unread: false,
            messages: [
              ...l.messages,
              { id: `msg-${Date.now()}`, sender: 'studio' as const, text, time: now },
            ],
          }
        : l
    );
    onUpdateLeads(updated);
    setReplyText('');
  }

  function changeStatus(id: string, status: LeadStatus) {
    onUpdateLeads(leads.map((l) => (l.id === id ? { ...l, status } : l)));
  }

  function handleAddLead(e: React.FormEvent) {
    e.preventDefault();
    if (!nName.trim()) return;
    const created: LeadRecord = {
      id: `lead-${Date.now()}`,
      name: nName.trim(),
      phone: nPhone.trim() || '+91 98000 00000',
      email: nEmail.trim(),
      eventType: nEvent,
      eventDate: nDate.trim() || 'TBD',
      city: nCity.trim() || 'TBD',
      budget: nBudget.trim() || 'Custom',
      status: 'New',
      source: 'WhatsApp',
      unread: false,
      createdAt: 'Just now',
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: 'client',
          text: nMsg.trim() || `Hi ${studioName}, looking for ${nEvent} photography details.`,
          time: new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }),
        },
      ],
    };
    onUpdateLeads([created, ...leads]);
    setSelectedId(created.id);
    setAddOpen(false);
    setNName('');
    setNPhone('');
    setNEmail('');
    setNDate('');
    setNCity('');
    setNBudget('');
    setNMsg('');
  }

  return (
    <div className="space-y-5">
      {/* Top Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...STATUSES] as const).map((st) => {
            const count =
              st === 'All' ? leads.length : leads.filter((l) => l.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition cursor-pointer ${
                  filter === st
                    ? 'bg-[#1b1b1b] text-white'
                    : 'border border-[#e6e1db] bg-white text-[#5e5954] hover:bg-[#f6f3ef]'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1b1b1b] px-4 text-[13px] font-semibold text-white hover:bg-[#2f2f2f] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add lead
        </button>
      </div>

      {/* Split CRM Inbox */}
      <div className="grid min-h-[540px] overflow-hidden rounded-[22px] border border-[#efeae6] bg-white shadow-[0_18px_46px_rgba(40,24,16,0.05)] lg:grid-cols-[340px_1fr]">
        {/* Lead List */}
        <div className="flex flex-col border-b border-[#f0ebe6] lg:border-b-0 lg:border-r">
          <div className="border-b border-[#f0ebe6] p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a39d96]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search leads…"
                className="h-9 w-full rounded-full border border-[#ebe6e0] bg-[#faf8f6] pl-9 pr-3 text-[13px] outline-none focus:border-[#1b1b1b]"
              />
            </div>
          </div>

          <div className="max-h-[480px] flex-1 divide-y divide-[#f3efeb] overflow-y-auto">
            {filtered.map((lead) => {
              const selected = activeLead?.id === lead.id;
              const lastMsg = lead.messages[lead.messages.length - 1];
              return (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => selectLead(lead.id)}
                  className={`w-full p-4 text-left transition cursor-pointer ${
                    selected ? 'bg-[#fff8f0]' : 'hover:bg-[#faf8f6]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {lead.unread && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                      )}
                      <strong className="text-[14.5px] font-semibold text-[#141414]">
                        {lead.name}
                      </strong>
                    </div>
                    <span className="text-[11px] text-[#8a847c]">{lead.createdAt}</span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-[12.5px] text-[#6f6a64]">
                    {lastMsg?.sender === 'studio' ? 'You: ' : ''}
                    {lastMsg?.text}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${
                        STATUS_STYLE[lead.status]
                      }`}
                    >
                      {lead.status}
                    </span>
                    <span className="rounded-full bg-[#f5f1ec] px-2 py-0.5 text-[10.5px] text-[#5e5954]">
                      {lead.eventType}
                    </span>
                    <span className="text-[10.5px] font-medium text-[#8a847c]">
                      {lead.budget}
                    </span>
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="p-8 text-center text-[13.5px] text-[#8a847c]">
                No leads found in this filter.
              </p>
            )}
          </div>
        </div>

        {/* Active Conversation Thread */}
        {activeLead ? (
          <div className="flex flex-col">
            {/* Thread Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ebe6] bg-[#faf8f6]/70 px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[17px] font-semibold text-[#141414]">{activeLead.name}</h3>
                  <select
                    value={activeLead.status}
                    onChange={(e) => changeStatus(activeLead.id, e.target.value as LeadStatus)}
                    className={`rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold outline-none cursor-pointer ${
                      STATUS_STYLE[activeLead.status]
                    }`}
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-[12px] text-[#7a746c]">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3 w-3" /> {activeLead.phone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {activeLead.eventDate}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {activeLead.city}
                  </span>
                  <span className="font-semibold text-[#1b1b1b]">Budget: {activeLead.budget}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/${activeLead.phone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 text-[12px] font-semibold text-emerald-700 hover:bg-emerald-100"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
                <a
                  href={`tel:${activeLead.phone.replace(/\s/g, '')}`}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e6e1db] bg-white px-3 text-[12px] font-semibold text-[#1b1b1b] hover:bg-[#f6f3ef]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call
                </a>
                <button
                  type="button"
                  onClick={() => onConvertLeadToClient(activeLead)}
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-[#1b1b1b] px-3.5 text-[12px] font-semibold text-white hover:bg-[#2f2f2f] cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Convert to Client
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#fbfaf8] p-5">
              <div className="text-center">
                <span className="rounded-full bg-[#f0ebe6] px-3 py-1 text-[11px] font-medium text-[#7a746c]">
                  Source: {activeLead.source} · {activeLead.createdAt}
                </span>
              </div>

              {activeLead.messages.map((m) => {
                const isStudio = m.sender === 'studio';
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isStudio ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed shadow-sm ${
                        isStudio
                          ? 'rounded-br-sm bg-[#1b1b1b] text-white'
                          : 'rounded-bl-sm border border-[#efeae6] bg-white text-[#1a1a1a]'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="mt-1 px-1 text-[10.5px] text-[#8a847c]">
                      {isStudio ? studioName : activeLead.name} · {m.time}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Quick Replies + Input */}
            <div className="border-t border-[#f0ebe6] bg-white p-4">
              <div className="mb-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#a88248]" />
                {QUICK_REPLIES.map((qr, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSendReply(undefined, qr)}
                    className="shrink-0 rounded-full border border-[#efe2cf] bg-[#fff8f0] px-3 py-1 text-[11.5px] font-medium text-[#7a5c28] transition hover:bg-[#f7ead6] cursor-pointer"
                  >
                    {i === 0 ? 'Send availability' : i === 1 ? 'Share package info' : 'Send demo gallery'}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSendReply} className="flex gap-2">
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Reply directly to ${activeLead.name}…`}
                  className="h-11 flex-1 rounded-full border border-[#e6e1db] bg-[#faf8f6] px-4 text-[14px] outline-none focus:border-[#1b1b1b] focus:bg-white"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#1b1b1b] px-5 text-[13.5px] font-semibold text-white hover:bg-[#2f2f2f] cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Reply
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-10 text-center text-[#8a847c]">
            <ArrowUpRight className="mb-2 h-8 w-8 opacity-40" />
            <p>Select a lead to view and reply to messages.</p>
          </div>
        )}
      </div>

      {/* Add Lead Modal */}
      <AnimatePresence>
        {addOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-sm"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onSubmit={handleAddLead}
              className="w-full max-w-[460px] rounded-[24px] border border-[#efeae6] bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif-display text-[32px] leading-none text-[#141414]">
                  Add new lead
                </h2>
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#f4f0ec] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-3">
                <input
                  required
                  value={nName}
                  onChange={(e) => setNName(e.target.value)}
                  placeholder="Couple / Client name *"
                  className="h-11 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={nPhone}
                    onChange={(e) => setNPhone(e.target.value)}
                    placeholder="Phone / WhatsApp"
                    className="h-11 rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none"
                  />
                  <input
                    value={nEmail}
                    onChange={(e) => setNEmail(e.target.value)}
                    placeholder="Email / Gmail"
                    className="h-11 rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <select
                    value={nEvent}
                    onChange={(e) => setNEvent(e.target.value)}
                    className="h-11 rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-2.5 text-[13px] outline-none"
                  >
                    <option>Wedding</option>
                    <option>Pre-Wedding</option>
                    <option>Engagement</option>
                    <option>Reception</option>
                    <option>Birthday</option>
                  </select>
                  <input
                    value={nDate}
                    onChange={(e) => setNDate(e.target.value)}
                    placeholder="Event date"
                    className="h-11 rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3 text-[13px] outline-none"
                  />
                  <input
                    value={nCity}
                    onChange={(e) => setNCity(e.target.value)}
                    placeholder="City"
                    className="h-11 rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3 text-[13px] outline-none"
                  />
                </div>
                <input
                  value={nBudget}
                  onChange={(e) => setNBudget(e.target.value)}
                  placeholder="Budget (e.g. ₹1,50,000)"
                  className="h-11 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none"
                />
                <textarea
                  rows={2}
                  value={nMsg}
                  onChange={(e) => setNMsg(e.target.value)}
                  placeholder="Initial message / notes"
                  className="w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] p-3 text-[14px] outline-none"
                />
              </div>
              <button
                type="submit"
                className="mt-5 h-11 w-full rounded-full bg-[#1b1b1b] text-[14.5px] font-semibold text-white hover:bg-[#2f2f2f] cursor-pointer"
              >
                Save lead
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
