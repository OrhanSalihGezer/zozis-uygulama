import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../services/firebase";

const SharedNote = () => {
  const { shareId } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [status, setStatus] = useState("Not yükleniyor...");

  useEffect(() => {
    const loadNote = async () => {
      try {
        const snapshot = await getDoc(doc(db, "shares", shareId));
        if (!snapshot.exists()) return setStatus("Bu paylaşım bağlantısı bulunamadı.");
        setNote(snapshot.data());
        setStatus("");
      } catch {
        setStatus("Not yüklenirken bir hata oluştu.");
      }
    };
    loadNote();
  }, [shareId]);

  const copyToMyNotes = async () => {
    if (!auth.currentUser || !note) return setStatus("Kendi notlarına eklemek için giriş yapmalısın.");
    const notesRef = doc(db, "users", auth.currentUser.uid, "app", "notes");
    const notesSnapshot = await getDoc(notesRef);
    const currentNotes = notesSnapshot.exists() && Array.isArray(notesSnapshot.data().notes) ? notesSnapshot.data().notes : [];
    await setDoc(notesRef, { notes: [{ ...note, id: `${Date.now()}`, isPinned: false, isFavorite: false, isArchived: false, isDeleted: false }, ...currentNotes] }, { merge: true });
    setStatus("Not kendi notlarına eklendi.");
  };

  const downloadNote = () => {
    if (!note) return;
    const blob = new Blob([`<html><meta charset="utf-8"><h1>${note.title}</h1>${note.content || ""}</html>`], { type: "text/html" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${note.title || "paylasilan-not"}.html`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <main className="min-h-screen bg-[#a3e6cd] px-4 py-12">
      <section className="mx-auto max-w-2xl rounded-3xl border-4 border-slate-900 bg-white p-8 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)]">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-black text-slate-900">Paylaşılan Not</h1>
          <button type="button" onClick={() => navigate("/notes-path")} className="rounded-xl border-2 border-slate-900 bg-slate-100 px-3 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
            Notlarıma dön
          </button>
        </div>
        {status && <p className="rounded-xl border-2 border-slate-900 bg-emerald-100 p-4 font-bold">{status}</p>}
        {note && <>
          <h2 className="mb-4 text-xl font-black">{note.title}</h2>
          <article className="prose max-w-none rounded-xl border-2 border-slate-900 bg-slate-50 p-5" dangerouslySetInnerHTML={{ __html: note.content || "" }} />
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={copyToMyNotes} className="rounded-xl border-2 border-slate-900 bg-emerald-400 px-4 py-3 text-xs font-black">Notlarıma ekle</button>
            <button type="button" onClick={downloadNote} className="rounded-xl border-2 border-slate-900 bg-sky-200 px-4 py-3 text-xs font-black">İndir</button>
          </div>
        </>}
      </section>
    </main>
  );
};

export default SharedNote;
