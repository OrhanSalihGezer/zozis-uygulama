import { Link } from "react-router-dom";
import {
  FaHeart,
  FaRoute,
  FaGithub,
  FaInstagram,
  FaEnvelope,
} from "react-icons/fa";
import Logo from "./Logo";

const Footer = () => {
  return (
    <footer className="w-full bg-emerald-200 text-slate-900 border-t-4 border-slate-900 mt-20 pt-12 pb-8 px-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        {/* LOGO VE MARKA AÇIKLAMASI */}
        <div className="md:col-span-2 space-y-4">
          <Link to="/" className="inline-block">
            <Logo />
          </Link>
          <p className="text-slate-700 font-medium max-w-sm leading-relaxed">
            Düzensiz notlar arasında kaybolmaya son. Zozis ile notlarını
            hedeflerine giden interaktif bir öğrenme yoluna dönüştür!
          </p>
          <div className="flex items-center gap-3 pt-2">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="p-2.5 bg-emerald-100 hover:bg-emerald-300 border-2 border-slate-900 rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-slate-900"
            >
              <FaGithub className="text-xl" />
            </a>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="p-2.5 bg-emerald-100 hover:bg-emerald-300 border-2 border-slate-900 rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-slate-900"
            >
              <FaInstagram className="text-xl" />
            </a>
          </div>
        </div>

        {/* HIZLI BAĞLANTILAR */}
        <div>
          <h3 className="font-black text-slate-900 text-lg mb-4 underline decoration-emerald-500 decoration-4 underline-offset-4">
            Hızlı Menü
          </h3>
          <ul className="space-y-2 font-bold text-slate-800">
            <li>
              <Link to="/" className="hover:text-emerald-800 transition-colors">
                Ana Sayfa
              </Link>
            </li>
            <li>
              <Link
                to="/notes-path"
                className="hover:text-emerald-800 transition-colors inline-flex items-center gap-1.5"
              >
                <FaRoute className="text-emerald-800" />
                <span>Not Yolu</span>
              </Link>
            </li>
            <li>
              <Link
                to="/login"
                className="hover:text-emerald-800 transition-colors"
              >
                Giriş Yap
              </Link>
            </li>
            <li>
              <Link
                to="/register"
                className="hover:text-emerald-800 transition-colors"
              >
                Kayıt Ol
              </Link>
            </li>
          </ul>
        </div>

        {/* BÜLTEN ABONELİĞİ */}
        <div>
          <h3 className="font-black text-slate-900 text-lg mb-4 underline decoration-emerald-500 decoration-4 underline-offset-4">
            Bültene Katıl
          </h3>
          <p className="text-sm text-slate-700 font-medium mb-3">
            Yeni özelliklerden ve not haritalarından haberdar ol.
          </p>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex flex-col gap-2"
          >
            <input
              type="email"
              placeholder="E-posta adresin..."
              className="w-full bg-emerald-50 text-slate-900 placeholder-slate-500 font-medium px-3 py-2 rounded-xl border-2 border-slate-900 focus:outline-none focus:bg-white text-sm"
            />
            <button
              type="submit"
              className="flex items-center justify-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-slate-900 font-bold py-2 px-4 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-sm"
            >
              <FaEnvelope /> Abone Ol
            </button>
          </form>
        </div>
      </div>

      {/* ALT ŞERİT */}
      <div className="max-w-6xl mx-auto border-t-2 border-slate-900/20 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm font-semibold text-slate-800">
        <p>© {new Date().getFullYear()} Zozis. Tüm hakları saklıdır.</p>
        <p className="flex items-center gap-1.5">
          Sevgi ile tasarlandı{" "}
          <FaHeart className="text-red-500 animate-pulse" />
        </p>
      </div>
    </footer>
  );
};

export default Footer;
