import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../services/firebase";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Normal E-posta/Şifre Girişi
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      await signInWithEmailAndPassword(auth, formData.email, formData.password);
      navigate(location.state?.from || "/notes-path", { replace: true });
    } catch (requestError) {
      let errorMessage = requestError.message;
      if (
        requestError.code === "auth/invalid-credential" ||
        requestError.code === "auth/wrong-password" ||
        requestError.code === "auth/user-not-found"
      ) {
        errorMessage = "E-posta adresi veya şifre hatalı.";
      }
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Şifre Sıfırlama
  const handleForgotPassword = async () => {
    if (!formData.email) {
      setError("Şifre sıfırlamak için lütfen önce e-posta adresinizi girin.");
      return;
    }
    setError("");
    setSuccessMessage("");
    try {
      await sendPasswordResetEmail(auth, formData.email);
      setSuccessMessage(
        "Şifre sıfırlama bağlantısı e-posta adresinize gönderildi!",
      );
    } catch (requestError) {
      setError("Şifre sıfırlama maili gönderilemedi: " + requestError.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#a3e6cd] px-4 py-12 font-sans">
      <div className="w-full max-w-md bg-[#c1f0df] border-4 border-slate-900 rounded-3xl p-8 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)]">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            ZOZIS&apos;e Giriş Yap
          </h2>
          <p className="text-xs font-bold text-slate-700 mt-1">
            Hesabına erişmek için bilgilerini gir.
          </p>
        </div>

        <div className="flex items-center my-4">
          <div className="flex-grow border-t-2 border-slate-900/20"></div>
          <span className="px-3 text-[10px] font-bold text-slate-600 uppercase">
            veya e-posta ile
          </span>
          <div className="flex-grow border-t-2 border-slate-900/20"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p
              role="alert"
              className="rounded-xl border-2 border-red-800 bg-red-100 p-3 text-xs font-bold text-red-900"
            >
              {error}
            </p>
          )}
          {successMessage && (
            <p
              role="status"
              className="rounded-xl border-2 border-emerald-800 bg-emerald-100 p-3 text-xs font-bold text-emerald-900"
            >
              {successMessage}
            </p>
          )}
          <div>
            <label className="block text-[11px] font-black tracking-wider text-slate-800 uppercase mb-1">
              E-posta Adresi
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
              className="w-full bg-white border-3 border-slate-900 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-900 focus:outline-none shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-black tracking-wider text-slate-800 uppercase">
                Şifre
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-[11px] font-bold text-slate-700 hover:text-slate-900 underline cursor-pointer"
              >
                Şifremi Unuttum?
              </button>
            </div>
            <input
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              required
              className="w-full bg-white border-3 border-slate-900 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-900 focus:outline-none shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
            />
          </div>
          <button
            disabled={isSubmitting}
            type="submit"
            className="w-full py-3 px-4 bg-[#26cc94] disabled:opacity-60 hover:bg-[#1eb883] text-slate-900 font-black text-xs rounded-xl border-3 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] cursor-pointer"
          >
            {isSubmitting ? "Giriş yapılıyor..." : "Giriş Yap"}
          </button>
        </form>

        <p className="text-center mt-6 pt-4 border-t-2 border-slate-900/20 text-xs font-bold text-slate-800">
          Hesabın yok mu?{" "}
          <Link to="/register" className="font-black text-slate-900 underline">
            Hemen Kayıt Ol
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
