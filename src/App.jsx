import { lazy, Suspense, useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./services/firebase";

import Navbar from "./components/layouts/Navbar";
import Logo from "./components/layouts/Logo";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const NotesPath = lazy(() => import("./pages/NotesPath"));
const AuthRequired = lazy(() => import("./pages/AuthRequired"));
const Profile = lazy(() => import("./pages/Profile"));
const SharedNote = lazy(() => import("./pages/SharedNote"));
const Planner = lazy(() => import("./pages/Planner"));

const MainLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col justify-between bg-emerald-50/20">
    <Navbar />
    <main className="flex-grow w-full">{children}</main>
  </div>
);

const TitleBar = () => {
  const electron = window.require?.("electron");
  if (!electron) return null;
  const send = (channel) => electron.ipcRenderer.send(channel);

  return (
    <div className="fixed left-0 right-0 top-0 z-[100] flex h-8 items-center border-b-2 border-slate-900 text-slate-900 transition-colors duration-300" style={{ WebkitAppRegion: "drag", backgroundColor: "var(--zozis-theme-header)" }}>
      <div className="flex items-center gap-2 px-3 text-[11px] font-black">
        <Logo className="h-5 w-5" showText={false} />
        <span>ZOZIS</span>
      </div>
      <div className="ml-auto flex h-full" style={{ WebkitAppRegion: "no-drag" }}>
        <button type="button" onClick={() => send("window-minimize")} className="theme-window-button w-12 text-sm font-black">−</button>
        <button type="button" onClick={() => send("window-toggle-maximize")} className="theme-window-button w-12 text-xs font-black">□</button>
        <button type="button" onClick={() => send("window-close")} className="w-12 text-sm font-black hover:bg-red-400 hover:text-white">×</button>
      </div>
    </div>
  );
};

// Oturum ve E-posta Doğrulama Kontrolü Bileşeni
const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#a3e6cd] flex items-center justify-center font-bold text-slate-900">
        Yükleniyor...
      </div>
    );
  }

  // 1. Kullanıcı hiç giriş yapmamışsa login sayfasına at
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // 2. Kullanıcı giriş yapmış ama e-postasını doğrulamamışsa uyarı ekranı göster
  if (!user.emailVerified) {
    return (
      <div className="min-h-screen bg-[#a3e6cd] flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="bg-white p-8 rounded-3xl border-4 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] max-w-md w-full">
          <h2 className="text-xl font-black text-slate-900 mb-3">
            E-postanı Doğrula
          </h2>
          <p className="text-xs font-bold text-slate-700 mb-6">
            Uygulamayı kullanabilmek için lütfen{" "}
            <span className="text-emerald-600">{user.email}</span> adresine
            gönderdiğimiz doğrulama linkine tıklayın.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-emerald-400 hover:bg-emerald-300 text-slate-900 font-black text-xs py-3 rounded-xl border-3 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] mb-3 transition-all"
          >
            Doğruladım, Sayfayı Yenile
          </button>
          <button
            onClick={async () => {
              await signOut(auth);
              window.location.href = "/#/login";
            }}
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-xs py-2.5 rounded-xl border-3 border-slate-900 transition-all"
          >
            Çıkış Yap
          </button>
        </div>
      </div>
    );
  }

  return children;
};

// Kök dizin kontrolü (Giriş yaptıysa direkt notlara, yapmadıysa login'e yönlendirir)
const RootRedirect = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#a3e6cd] flex items-center justify-center font-bold text-slate-900">
        Yükleniyor...
      </div>
    );
  }

  return user ? (
    <Navigate to="/notes-path" replace />
  ) : (
    <Navigate to="/login" replace />
  );
};

function App() {
  const hasElectronTitleBar = Boolean(window.require?.("electron"));
  return (
    <>
      <TitleBar />
      <div className={hasElectronTitleBar ? "pt-8" : ""}>
      <Suspense fallback={<div className="min-h-screen bg-[#a3e6cd] flex items-center justify-center font-bold text-slate-900">Yükleniyor...</div>}>
      <Routes>
      {/* Uygulama açıldığında kök dizin kontrolü */}
      <Route path="/" element={<RootRedirect />} />

      {/* Giriş Yap */}
      <Route path="/login" element={<Login />} />

      {/* Kayıt Ol */}
      <Route path="/register" element={<Register />} />
      <Route path="/share/:shareId" element={<SharedNote />} />

      {/* Giriş gerekli ekranı */}
      <Route path="/auth-required" element={<AuthRequired />} />

      {/* Notlar Ekranı (Koruduğumuz ana çalışma alanı ve e-posta kontrolü) */}
      <Route
        path="/notes-path"
        element={
          <ProtectedRoute>
            <MainLayout>
              <NotesPath />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Profile />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/planner"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Planner />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Büyük/küçük harf uyumluluğu */}
      <Route
        path="/NotesPath"
        element={<Navigate to="/notes-path" replace />}
      />

      {/* Tanımsız sayfalarda köke yönlendir */}
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      </div>
    </>
  );
}

export default App;
