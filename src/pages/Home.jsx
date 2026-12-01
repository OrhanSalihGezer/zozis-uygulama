import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaCheckCircle,
  FaFire,
  FaRoute,
  FaMapMarkedAlt,
  FaEdit,
  FaBullseye,
} from "react-icons/fa";

const Home = () => {
  return (
    <div className="w-full min-h-screen bg-[#a3e6cd] text-slate-900 font-sans p-4 md:p-8 flex justify-center">
      <div className="w-full max-w-5xl space-y-6">
        {/* HERO KARTI */}
        <section className="bg-[#c1f0df] border-4 border-slate-900 rounded-3xl p-6 md:p-10 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)]">
          <div className="max-w-2xl space-y-4">
            <div className="inline-block bg-[#26cc94] text-slate-900 text-xs font-black px-3 py-1 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              ZOZIS
            </div>

            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-none text-slate-900">
              Notlarını Harita Üzerinde Takip Et.
            </h1>

            <p className="text-xs md:text-sm font-bold text-slate-800 leading-relaxed">
              Ders, yazılım ve kişisel notlarınızı karmaşık klasörler yerine
              durak durak ilerleyen bir yol haritası üzerinde organize edin.
            </p>

            <div className="pt-2">
              <Link
                to="/notes-path"
                className="inline-flex items-center gap-2 bg-[#26cc94] hover:bg-[#1eb883] text-slate-900 font-black text-xs md:text-sm px-6 py-3 rounded-xl border-3 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
              >
                <span>Not Yoluna Başla</span>
                <FaArrowRight className="text-xs" />
              </Link>
            </div>
          </div>
        </section>

        {/* METRİK / ÖZET ŞERİDİ */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#c1f0df] border-3 border-slate-900 rounded-2xl p-4 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-700">
                Durum
              </p>
              <p className="text-sm font-black text-slate-900">Not Takibi</p>
            </div>
            <div className="w-9 h-9 bg-[#26cc94] border-2 border-slate-900 rounded-xl flex items-center justify-center text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <FaCheckCircle className="text-sm" />
            </div>
          </div>

          <div className="bg-[#c1f0df] border-3 border-slate-900 rounded-2xl p-4 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-700">
                Devamlılık
              </p>
              <p className="text-sm font-black text-slate-900">Aktif Seri</p>
            </div>
            <div className="w-9 h-9 bg-[#26cc94] border-2 border-slate-900 rounded-xl flex items-center justify-center text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <FaFire className="text-sm" />
            </div>
          </div>

          <div className="bg-[#c1f0df] border-3 border-slate-900 rounded-2xl p-4 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-700">
                Planlama
              </p>
              <p className="text-sm font-black text-slate-900">Haftalık Akış</p>
            </div>
            <div className="w-9 h-9 bg-[#26cc94] border-2 border-slate-900 rounded-xl flex items-center justify-center text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <FaRoute className="text-sm" />
            </div>
          </div>
        </section>

        {/* ÖZELLİK KARTLARI */}
        <section className="bg-[#c1f0df] border-4 border-slate-900 rounded-3xl p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] space-y-6">
          <h2 className="text-xl font-black text-slate-900">Özellikler</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border-3 border-slate-900 rounded-2xl p-5 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-2">
              <div className="w-8 h-8 bg-[#26cc94] border-2 border-slate-900 rounded-lg flex items-center justify-center text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] mb-3">
                <FaMapMarkedAlt className="text-xs" />
              </div>
              <h3 className="font-black text-sm text-slate-900">
                Görsel Harita Akışı
              </h3>
              <p className="text-xs font-bold text-slate-700 leading-relaxed">
                Notlarınızı durak durak bağlayarak nerede olduğunuzu ve sıradaki
                adıma kolayca odaklanın.
              </p>
            </div>

            <div className="bg-white border-3 border-slate-900 rounded-2xl p-5 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-2">
              <div className="w-8 h-8 bg-[#26cc94] border-2 border-slate-900 rounded-lg flex items-center justify-center text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] mb-3">
                <FaEdit className="text-xs" />
              </div>
              <h3 className="font-black text-sm text-slate-900">
                Hızlı Düzenleme
              </h3>
              <p className="text-xs font-bold text-slate-700 leading-relaxed">
                Sayfa değiştirmeden modal pencereleri üzerinden notlarınızı
                anında oluşturun ve güncelleyin.
              </p>
            </div>

            <div className="bg-white border-3 border-slate-900 rounded-2xl p-5 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-2">
              <div className="w-8 h-8 bg-[#26cc94] border-2 border-slate-900 rounded-lg flex items-center justify-center text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] mb-3">
                <FaBullseye className="text-xs" />
              </div>
              <h3 className="font-black text-sm text-slate-900">
                Odaklı Görünüm
              </h3>
              <p className="text-xs font-bold text-slate-700 leading-relaxed">
                Gereksiz liste kalabalığından sıyrılıp yalnızca ilgili duraktaki
                içeriğe odaklanın.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
