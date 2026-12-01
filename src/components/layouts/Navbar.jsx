import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaRoute,
  FaSignInAlt,
  FaUserPlus,
  FaBars,
  FaTimes,
  FaSignOutAlt,
  FaUserCircle,
  FaCalendarAlt,
} from "react-icons/fa";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth } from "../../services/firebase"; // Firebase yolunu kendi klasör yapına göre kontrol edebilirsin
import Logo from "./Logo";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Firebase üzerinden anlık kullanıcı oturumunu dinle
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Firebase'den çıkış yapma fonksiyonu
  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsOpen(false);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Çıkış yapma hatası:", error);
    }
  };

  const noteLink = (
    <Link
      to="/notes-path"
      onClick={() => setIsOpen(false)}
      className={`flex items-center gap-2 font-bold px-4 py-2 rounded-xl border-2 transition-all ${
        location.pathname === "/notes-path"
          ? "border-slate-900 text-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
          : "theme-nav-link-hover border-transparent text-slate-800"
      }`}
      style={location.pathname === "/notes-path" ? { backgroundColor: "var(--zozis-theme-accent)" } : undefined}
    >
      <FaRoute className="text-slate-900" /> Not Yolu
    </Link>
  );
  const plannerLink = (
    <Link
      to="/planner"
      onClick={() => setIsOpen(false)}
      className={`flex items-center gap-2 font-bold px-4 py-2 rounded-xl border-2 transition-all ${
        location.pathname === "/planner"
          ? "border-slate-900 text-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
          : "theme-nav-link-hover border-transparent text-slate-800"
      }`}
      style={location.pathname === "/planner" ? { backgroundColor: "var(--zozis-theme-accent)" } : undefined}
    >
      <FaCalendarAlt className="text-slate-900" /> Planlayıcı
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b-4 border-slate-900 px-4 py-3 transition-colors duration-300" style={{ backgroundColor: "var(--zozis-theme-header)" }}>
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link to="/" aria-label="Zozis ana sayfa">
          <Logo className="h-12 w-12" showText={false} />
        </Link>
        <nav className="hidden md:flex items-center gap-4">
          {noteLink}
          {plannerLink}
          {currentUser ? (
            <div className="flex items-center gap-2">
              <Link to="/profile" className="flex items-center gap-2 bg-white text-slate-900 font-bold px-4 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-50 transition-all">
                <FaUserCircle /> Profil
              </Link>
              <button onClick={handleLogout} className="flex items-center gap-2 bg-white text-slate-900 font-bold px-4 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-50 transition-all">
                <FaSignOutAlt /> Çıkış Yap
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="flex items-center gap-2 font-bold text-slate-800 hover:text-slate-950 px-3 py-2"
              >
                <FaSignInAlt /> Giriş Yap
              </Link>
              <Link
                to="/register"
                className="theme-accent-button flex items-center gap-2 text-slate-900 font-bold px-5 py-2.5 rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
              >
                <FaUserPlus /> Kayıt Ol
              </Link>
            </>
          )}
        </nav>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="theme-accent-button md:hidden p-2 text-2xl text-slate-900 border-2 border-slate-900 rounded-lg shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
        >
          {isOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>
      {isOpen && (
        <div className="md:hidden mt-3 pt-4 pb-2 border-t-2 border-slate-900 flex flex-col gap-3 rounded-b-2xl p-4" style={{ backgroundColor: "var(--zozis-theme-header)" }}>
          {noteLink}
          {plannerLink}
          {currentUser ? (
            <>
              <Link to="/profile" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-2 font-bold text-slate-900 bg-white p-3 rounded-xl border-2 border-slate-900">
                <FaUserCircle /> Profil
              </Link>
              <button onClick={handleLogout} className="flex items-center justify-center gap-2 font-bold text-slate-900 bg-white p-3 rounded-xl border-2 border-slate-900">
                <FaSignOutAlt /> Çıkış Yap
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 font-bold text-slate-900 bg-white p-3 rounded-xl border-2 border-slate-900"
              >
                <FaSignInAlt /> Giriş Yap
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="theme-accent-button flex items-center justify-center gap-2 text-slate-900 font-bold p-3 rounded-xl border-2 border-slate-900"
              >
                <FaUserPlus /> Ücretsiz Kayıt Ol
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
