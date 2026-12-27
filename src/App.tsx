import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  loadStudioUser,
  loadWatermark,
  loadWeddings,
  saveStudioUser,
  saveWatermark,
  saveWeddings,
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

  function handleUpdatePlan(planId: string) {
    if (!user) return;
    const updated = { ...user, planId };
    setUser(updated);
    saveStudioUser(updated);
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
        <Route path="/" element={<LandingPage weddings={weddings} />} />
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
                onUpdateWeddings={handleUpdateWeddings}
                onUpdateWatermark={handleUpdateWatermark}
                onUpdatePlan={handleUpdatePlan}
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
              onToggleLike={handleToggleLike}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
