import { Link, useLocation } from "react-router-dom";

const AuthRequired = () => {
  const location = useLocation();
  const from = location.state?.from || "/notes-path";
  return <div className="min-h-screen bg-[#a3e6cd] flex items-center justify-center px-4 py-12 font-sans"><div className="w-full max-w-md bg-[#c1f0df] border-4 border-slate-900 rounded-3xl p-8 text-center shadow-[8px_8px_0px_0px_rgba(15,23,42,1)]"><h1 className="text-2xl font-black text-slate-900">Not Yoluna devam etmek için</h1><p className="mt-3 text-sm font-bold text-slate-700">Notlarını kullanabilmek için önce hesabına giriş yapmalı veya yeni hesap oluşturmalısın.</p><div className="mt-7 grid gap-3 sm:grid-cols-2"><Link to="/login" state={{ from }} className="rounded-xl border-3 border-slate-900 bg-white px-4 py-3 text-sm font-black text-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">Giriş Yap</Link><Link to="/register" state={{ from }} className="rounded-xl border-3 border-slate-900 bg-[#26cc94] px-4 py-3 text-sm font-black text-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">Kayıt Ol</Link></div></div></div>;
};
export default AuthRequired;
