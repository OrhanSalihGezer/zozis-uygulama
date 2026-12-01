import { useEffect, useState } from "react";
import { auth } from "../services/firebase";

const Profile = () => {
  const user = auth.currentUser;
  const [profile, setProfile] = useState({
    fullName: "",
    plan: "free",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const defaultShortcuts = { save: "Ctrl+S", newNote: "Ctrl+N", close: "Escape", share: "Ctrl+Shift+S", expand: "F11", focus: "Ctrl+Shift+F", search: "Ctrl+K", grid: "Ctrl+1", list: "Ctrl+2", canvas: "Ctrl+3", bold: "Ctrl+B", italic: "Ctrl+I", sticky: "Ctrl+Shift+N" };
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [shortcuts, setShortcuts] = useState(() => {
    try { return { ...defaultShortcuts, ...JSON.parse(localStorage.getItem("zozis_shortcuts") || "{}") }; } catch { return defaultShortcuts; }
  });

  useEffect(() => {
    if (!user) return;
    try {
      const saved = localStorage.getItem(`zozis_profile_${user.uid}`);
      if (saved) {
        const savedProfile = JSON.parse(saved);
        setProfile((current) => ({ ...current, ...savedProfile }));
        setNameInput(savedProfile.fullName || "");
      }
    } catch {
      // Profil bilgisi bulunamazsa Firebase bilgileri kullanılmaya devam eder.
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem("zozis_shortcuts", JSON.stringify(shortcuts));
  }, [shortcuts]);

  const captureShortcut = (name, event) => {
    event.preventDefault();
    const keys = [];
    if (event.ctrlKey || event.metaKey) keys.push("Ctrl");
    if (event.shiftKey) keys.push("Shift");
    if (event.altKey) keys.push("Alt");
    keys.push(event.key === " " ? "Space" : event.key.length === 1 ? event.key.toUpperCase() : event.key);
    setShortcuts((current) => ({ ...current, [name]: keys.join("+") }));
  };

  if (!user) return null;

  const saveProfile = () => {
    const updatedProfile = { ...profile, fullName: nameInput.trim() };
    setProfile(updatedProfile);
    localStorage.setItem(`zozis_profile_${user.uid}`, JSON.stringify(updatedProfile));
    setIsEditing(false);
  };


  return (
    <main className="min-h-[calc(100vh-90px)] bg-emerald-50 px-4 py-12">
      <section className="mx-auto max-w-xl rounded-3xl border-4 border-slate-900 bg-[#c1f0df] p-8 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)]">
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-3 border-slate-900 bg-white text-3xl font-black text-emerald-600">
            {(profile.fullName || user.email || "Z").charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-black text-slate-900">Profilim</h1>
            <p className="text-sm font-bold text-slate-700">Hesap bilgilerin</p>
          </div>
          <button type="button" onClick={() => { setNameInput(profile.fullName); setIsEditing((value) => !value); }} className="rounded-xl border-2 border-slate-900 bg-white px-3 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
            {isEditing ? "Vazgeç" : "Düzenle"}
          </button>
        </div>
        <div className="space-y-3 text-sm font-bold text-slate-900">
          <div className="rounded-xl border-2 border-slate-900 bg-white p-4">
            <span className="block text-xs uppercase text-slate-500">Ad Soyad</span>
            {isEditing ? (
              <input value={nameInput} onChange={(event) => setNameInput(event.target.value)} className="mt-2 w-full rounded-lg border-2 border-slate-900 px-3 py-2" placeholder="Ad Soyad" />
            ) : profile.fullName || "Belirtilmemiş"}
          </div>
          <div className="rounded-xl border-2 border-slate-900 bg-white p-4">
            <span className="block text-xs uppercase text-slate-500">E-posta</span>
            {user.email}
          </div>
          <div className="rounded-xl border-2 border-slate-900 bg-white p-4">
            <span className="block text-xs uppercase text-slate-500">E-posta durumu</span>
            {user.emailVerified ? "Doğrulandı" : "Doğrulanmadı"}
          </div>
          {isEditing && (
            <button type="button" onClick={saveProfile} className="w-full rounded-xl border-2 border-slate-900 bg-emerald-400 px-4 py-3 font-black shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
              Değişiklikleri Kaydet
            </button>
          )}
        </div>
        <div className="mt-6 border-t-2 border-slate-900/20 pt-5">
          <button type="button" onClick={() => setShowShortcuts((value) => !value)} className="w-full rounded-xl border-2 border-slate-900 bg-sky-200 px-4 py-3 text-left text-sm font-black shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]">
            {showShortcuts ? "Kısayolları gizle" : "Klavye kısayolları"}
          </button>
          {showShortcuts && (
            <div className="mt-3 rounded-xl border-2 border-slate-900 bg-slate-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-xs font-black">Kısayolları özelleştir</p>
                <button type="button" onClick={() => setShortcuts(defaultShortcuts)} className="rounded-lg border-2 border-slate-900 bg-white px-2 py-1 text-[10px] font-black">Varsayılanlar</button>
              </div>
              <p className="mb-3 text-[10px] font-semibold text-slate-600">Bir kutuya tıklayıp istediğin tuş kombinasyonuna bas.</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {[['save', 'Notu kaydet'], ['newNote', 'Yeni not'], ['close', 'Kapat / iptal'], ['share', 'Notu paylaş'], ['expand', 'Editörü büyüt'], ['focus', 'Odak modu'], ['search', 'Aramayı aç'], ['grid', 'Izgara görünümü'], ['list', 'Liste görünümü'], ['canvas', 'Tuval görünümü'], ['bold', 'Kalın yazı'], ['italic', 'İtalik yazı'], ['sticky', 'Yapışkan not']].map(([name, label]) => (
                  <label key={name} className="text-[10px] font-black">
                    {label}
                    <input readOnly value={shortcuts[name] || "Ayarlanmadı"} onKeyDown={(event) => captureShortcut(name, event)} className="mt-1 w-full cursor-pointer rounded-lg border-2 border-slate-900 bg-white px-2 py-2 text-xs font-black outline-none" />
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default Profile;
