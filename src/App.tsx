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
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import StudioDashboard from './pages/StudioDashboard';
import GuestAlbumPage from './pages/GuestAlbumPage';

export default function App() {
  const [user, setUser] = useState<StudioUser | null>(() => loadStudioUser());
  const [weddings, setWeddings] = useState<WeddingRecord[]>(() => loadWeddings());
  const [watermark, setWatermark] = useState<WatermarkSettings>(() => loadWatermark());
  const [igGate, setIgGate] = useState<InstagramGateSettings>(() => loadIgGate());
  const [leads, setLeads] = useState<LeadRecord[]>(() => loadLeads());

  function handleAuth(nextUser: StudioUser) {
    setUser(nextUser);
    saveStudioUser(nextUser);
  }

  function handleLogout() {
    setUser(null);
    saveStudioUser(null);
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
            user ? (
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
            ) : (
              <Navigate to="/login" replace />
            )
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
