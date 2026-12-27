import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  loadIgGate,
  loadLeads,
  loadStudioUser,
  loadWatermark,
  loadWeddings,
  saveIgGate,
  saveLeads,
  saveStudioUser,
  saveWatermark,
  saveWeddings,
  type InstagramGateSettings,
  type LeadRecord,
  type StudioUser,
  type WatermarkSettings,
  type WeddingRecord,
} from './data/weddings';
import InstagramFollowGateScreen from './components/InstagramFollowGateScreen';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import StudioDashboard from './pages/StudioDashboard';
import GuestAlbumPage from './pages/GuestAlbumPage';
import ClientPanel from './pages/ClientPanel';

const IG_SESSION_KEY = 'wedface_ig_followed_session_v1';

export default function App() {
  const [user, setUser] = useState<StudioUser | null>(() => loadStudioUser());
  const [weddings, setWeddings] = useState<WeddingRecord[]>(() => loadWeddings());
  const [watermark, setWatermark] = useState<WatermarkSettings>(() => loadWatermark());
  const [igGate, setIgGate] = useState<InstagramGateSettings>(() => loadIgGate());
  const [leads, setLeads] = useState<LeadRecord[]>(() => loadLeads());
  const [igFollowed, setIgFollowed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(IG_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  function handleAuth(nextUser: StudioUser) {
    setUser(nextUser);
    saveStudioUser(nextUser);
  }

  function handleLogout() {
    setUser(null);
    saveStudioUser(null);
    setIgFollowed(false);
    try {
      sessionStorage.removeItem(IG_SESSION_KEY);
    } catch {
      // ignore
    }
  }

  function handleIgUnlocked() {
    setIgFollowed(true);
    try {
      sessionStorage.setItem(IG_SESSION_KEY, 'true');
    } catch {
      // ignore
    }
  }

  function handleUpdateWeddings(next: WeddingRecord[]) {
    setWeddings(next);
    saveWeddings(next);
  }

  function handleUpdateWatermark(next: WatermarkSettings) {
    setWatermark(next);
    saveWatermark(next);
  }

  function handleUpdateIgGate(next: InstagramGateSettings) {
    setIgGate(next);
    saveIgGate(next);
  }

  function handleUpdateLeads(next: LeadRecord[]) {
    setLeads(next);
    saveLeads(next);
  }

  function handleAddLead(lead: LeadRecord) {
    const next = [lead, ...leads];
    setLeads(next);
    saveLeads(next);
  }

  function handleToggleLike(weddingId: string, photoId: string) {
    const next = weddings.map((w) => {
      if (w.id !== weddingId) return w;
      return {
        ...w,
        photos: w.photos.map((p) => (p.id === photoId ? { ...p, liked: !p.liked } : p)),
      };
    });
    handleUpdateWeddings(next);
  }

  function handleSendClientMessage(
    clientName: string,
    text: string,
    phone?: string,
    email?: string
  ) {
    const now = new Date().toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const existing = leads.find((l) => l.name.toLowerCase() === clientName.toLowerCase());
    if (existing) {
      handleUpdateLeads(
        leads.map((l) =>
          l.id === existing.id
            ? {
                ...l,
                unread: true,
                messages: [
                  ...l.messages,
                  { id: `msg-${Date.now()}`, sender: 'client', text, time: now },
                ],
              }
            : l
        )
      );
    } else {
      handleAddLead({
        id: `lead-${Date.now()}`,
        name: clientName,
        phone: phone || '+91 98000 00000',
        email: email || '',
        eventType: 'Wedding',
        eventDate: 'Active Client',
        city: 'Client Portal',
        budget: 'Active',
        status: 'Booked',
        source: 'Website Inquiry',
        unread: true,
        createdAt: 'Just now',
        messages: [{ id: `msg-${Date.now()}`, sender: 'client', text, time: now }],
      });
    }
  }

  const mustFollowIg = Boolean(user && igGate.enabled && !igFollowed);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<LandingPage weddings={weddings} onAddLead={handleAddLead} />}
        />
        <Route path="/login" element={<AuthPage initialMode="login" onAuth={handleAuth} />} />
        <Route path="/register" element={<AuthPage initialMode="register" onAuth={handleAuth} />} />
        <Route
          path="/forgot-password"
          element={<AuthPage initialMode="forgot" onAuth={handleAuth} />}
        />
        <Route
          path="/guest-login"
          element={<AuthPage initialMode="guest" onAuth={handleAuth} />}
        />
        <Route
          path="/dashboard"
          element={
            !user ? (
              <Navigate to="/login" replace />
            ) : mustFollowIg ? (
              <InstagramFollowGateScreen
                igGate={igGate}
                userName={user.ownerName}
                onUnlocked={handleIgUnlocked}
                onLogout={handleLogout}
              />
            ) : (
              <StudioDashboard
                user={user}
                weddings={weddings}
                watermark={watermark}
                igGate={igGate}
                leads={leads}
                onUpdateWeddings={handleUpdateWeddings}
                onUpdateWatermark={handleUpdateWatermark}
                onUpdateIgGate={handleUpdateIgGate}
                onUpdateLeads={handleUpdateLeads}
                onUpdateUser={handleAuth}
                onLogout={handleLogout}
              />
            )
          }
        />
        <Route
          path="/client"
          element={
            <ClientPanel
              weddings={weddings}
              watermark={watermark}
              leads={leads}
              onToggleLike={handleToggleLike}
              onSendClientMessage={handleSendClientMessage}
            />
          }
        />
        <Route
          path="/w/:code"
          element={
            <GuestAlbumPage
              weddings={weddings}
              watermark={watermark}
              igGate={igGate}
              onToggleLike={handleToggleLike}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
