import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";
import { db } from "../services/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Pin,
  Folder,
  Star,
  Archive,
  Undo2,
  X,
  Check,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Heading,
  Heading2,
  Calendar,
  Strikethrough,
  Code,
  Quote,
  CheckSquare,
  Link as LinkIcon,
  Table,
  Minus,
  Save,
  Download,
  Upload,
  CheckCircle2,
  FileText,
  Highlighter,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Eraser,
  AlertCircle,
  LayoutGrid,
  ListFilter,
  Sparkles,
  Palette,
  Image as ImageIcon,
  Mic,
  MicOff,
  FolderPlus,
  ClipboardList,
  StickyNote,
  Maximize2,
  Minimize2,
} from "lucide-react";

const getTodayStr = () => new Date().toISOString().split("T")[0];

const getTodayDayIndex = () => {
  const day = new Date().getDay();
  return day === 0 ? 7 : day;
};

const DAYS_OF_WEEK = [
  { id: "mon", index: 1, name: "PAZARTESİ", short: "Pzt" },
  { id: "tue", index: 2, name: "SALI", short: "Sal" },
  { id: "wed", index: 3, name: "ÇARŞAMBA", short: "Çar" },
  { id: "thu", index: 4, name: "PERŞEMBE", short: "Per" },
  { id: "fri", index: 5, name: "CUMA", short: "Cum" },
  { id: "sat", index: 6, name: "CUMARTESİ", short: "Cmt" },
  { id: "sun", index: 7, name: "PAZAR", short: "Paz" },
];

const THEMES = {
  green: {
    id: "green",
    name: "Yeşil",
    bgMain: "bg-[#a3e6cd]",
    bgInner: "bg-[#c1f0df]",
    accent: "bg-[#26cc94]",
    hoverAccent: "hover:bg-[#1eb883]",
    tagBg: "bg-[#c1f0df]",
    headerColor: "#c1f0df",
    accentColor: "#26cc94",
    hoverColor: "#1eb883",
    mainColor: "#a3e6cd",
  },
  yellow: {
    id: "yellow",
    name: "Sarı",
    bgMain: "bg-amber-200",
    bgInner: "bg-amber-100",
    accent: "bg-amber-400",
    hoverAccent: "hover:bg-amber-500",
    tagBg: "bg-amber-100",
    headerColor: "#fef3c7",
    accentColor: "#fbbf24",
    hoverColor: "#f59e0b",
    mainColor: "#fde68a",
  },
  blue: {
    id: "blue",
    name: "Mavi",
    bgMain: "bg-sky-200",
    bgInner: "bg-sky-100",
    accent: "bg-sky-400",
    hoverAccent: "hover:bg-sky-500",
    tagBg: "bg-sky-100",
    headerColor: "#e0f2fe",
    accentColor: "#38bdf8",
    hoverColor: "#0ea5e9",
    mainColor: "#bae6fd",
  },
  purple: {
    id: "purple",
    name: "Mor",
    bgMain: "bg-violet-200",
    bgInner: "bg-violet-50",
    accent: "bg-violet-500",
    hoverAccent: "hover:bg-violet-600",
    tagBg: "bg-violet-100",
    headerColor: "#f5f3ff",
    accentColor: "#8b5cf6",
    hoverColor: "#7c3aed",
    mainColor: "#ddd6fe",
  },
  pink: {
    id: "pink",
    name: "Pembe",
    bgMain: "bg-fuchsia-200",
    bgInner: "bg-fuchsia-50",
    accent: "bg-fuchsia-500",
    hoverAccent: "hover:bg-fuchsia-600",
    tagBg: "bg-fuchsia-100",
    headerColor: "#fdf4ff",
    accentColor: "#d946ef",
    hoverColor: "#c026d3",
    mainColor: "#f5d0fe",
  },
  orange: {
    id: "orange",
    name: "Turuncu",
    bgMain: "bg-orange-200",
    bgInner: "bg-orange-100",
    accent: "bg-orange-400",
    hoverAccent: "hover:bg-orange-500",
    tagBg: "bg-orange-100",
    headerColor: "#ffedd5",
    accentColor: "#fb923c",
    hoverColor: "#f97316",
    mainColor: "#fed7aa",
  },
  teal: {
    id: "teal",
    name: "Turkuaz",
    bgMain: "bg-cyan-200",
    bgInner: "bg-cyan-50",
    accent: "bg-cyan-500",
    hoverAccent: "hover:bg-cyan-600",
    tagBg: "bg-cyan-100",
    headerColor: "#ecfeff",
    accentColor: "#06b6d4",
    hoverColor: "#0891b2",
    mainColor: "#a5f3fc",
  },
  red: {
    id: "red",
    name: "Kırmızı",
    bgMain: "bg-rose-200",
    bgInner: "bg-rose-50",
    accent: "bg-red-400",
    hoverAccent: "hover:bg-red-500",
    tagBg: "bg-rose-100",
    headerColor: "#fff1f2",
    accentColor: "#f87171",
    hoverColor: "#ef4444",
    mainColor: "#fecdd3",
  },
  lime: {
    id: "lime", name: "Limon", bgMain: "bg-lime-200", bgInner: "bg-lime-100", accent: "bg-lime-400", hoverAccent: "hover:bg-lime-500", tagBg: "bg-lime-100",
    headerColor: "#ecfccb", accentColor: "#a3e635", hoverColor: "#84cc16", mainColor: "#d9f99d",
  },
  indigo: {
    id: "indigo", name: "İndigo", bgMain: "bg-indigo-200", bgInner: "bg-indigo-100", accent: "bg-indigo-400", hoverAccent: "hover:bg-indigo-500", tagBg: "bg-indigo-100",
    headerColor: "#e0e7ff", accentColor: "#818cf8", hoverColor: "#6366f1", mainColor: "#c7d2fe",
  },
  rose: {
    id: "rose", name: "Gül", bgMain: "bg-rose-200", bgInner: "bg-rose-100", accent: "bg-rose-400", hoverAccent: "hover:bg-rose-500", tagBg: "bg-rose-100",
    headerColor: "#ffe4e6", accentColor: "#fb7185", hoverColor: "#f43f5e", mainColor: "#fecdd3",
  },
  slate: {
    id: "slate", name: "Gece", bgMain: "bg-slate-300", bgInner: "bg-slate-100", accent: "bg-slate-400", hoverAccent: "hover:bg-slate-500", tagBg: "bg-slate-100",
    headerColor: "#f1f5f9", accentColor: "#94a3b8", hoverColor: "#64748b", mainColor: "#cbd5e1",
  },
};

const DEFAULT_CATEGORIES = ["Tümü", "Genel", "İş", "Kişisel", "Ders"];

const initialNotes = [
  {
    id: "1",
    title: "Günün Notu",
    content:
      "<h3>Bugünün Planı</h3><ul><li>Zozis Not Defterini İncele</li><li>Özellikler paneliyle notunu özelleştir</li></ul>",
    category: "Ders",
    tags: ["#günlük", "#plan"],
    isPinned: true,
    isFavorite: true,
    isArchived: false,
    isDeleted: false,
    dayId: "mon",
    date: getTodayStr(),
  },
];

const escapeHtml = (str) =>
  str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const stripHtml = (html) => {
  if (!html) return "";
  if (typeof document === "undefined") return html.replace(/<[^>]*>/g, "");
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
};

export default function NotesApp() {
  const navigate = useNavigate();
  const userId = auth.currentUser?.uid || auth.currentUser?.email;
  const notesStorageKey = `zozis_rich_notes_v10_${userId || "guest"}`;
  const canvasStorageKey = `zozis_canvas_v1_${userId || "guest"}`;
  const [notes, setNotes] = useState(() => {
    try {
      const currentUserId = auth.currentUser?.uid || auth.currentUser?.email;
      const saved = localStorage.getItem(
        `zozis_rich_notes_v10_${currentUserId || "guest"}`,
      );
      return saved ? JSON.parse(saved) : initialNotes;
    } catch {
      return initialNotes;
    }
  });
  const [cloudLoaded, setCloudLoaded] = useState(false);

  const [currentTheme, setCurrentTheme] = useState(() => {
    try {
      return localStorage.getItem("zozis_theme") || "green";
    } catch {
      return "green";
    }
  });

  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem("zozis_categories");
      return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });

  const [newCategoryInput, setNewCategoryInput] = useState("");

  const [activeTab, setActiveTab] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [selectedDay, setSelectedDay] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sharedLinkInput, setSharedLinkInput] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("newest");

  const [activeNote, setActiveNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [connectionMode, setConnectionMode] = useState(false);
  const [removeConnectionMode, setRemoveConnectionMode] = useState(false);
  const [connectionStart, setConnectionStart] = useState(null);
  const [canvasConnections, setCanvasConnections] = useState([]);
  const [selectedCanvasIds, setSelectedCanvasIds] = useState([]);
  const [isEditorExpanded, setIsEditorExpanded] = useState(false);

  const [titleInput, setTitleInput] = useState("");
  const [contentInput, setContentInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("Genel");
  const [dayInput, setDayInput] = useState("mon");
  const [tagsInput, setTagsInput] = useState("");
  const [reminderInput, setReminderInput] = useState("");

  const [isRecording, setIsRecording] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [focusMode, setFocusMode] = useState(false);
  const [fontSize, setFontSize] = useState("normal");
  const [showCustomization, setShowCustomization] = useState(false);
  const [cardDensity, setCardDensity] = useState("comfortable");
  const [highContrast, setHighContrast] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const defaultShortcuts = { save: "Ctrl+S", newNote: "Ctrl+N", close: "Escape", share: "Ctrl+Shift+S", expand: "F11", focus: "Ctrl+Shift+F", search: "Ctrl+K", grid: "Ctrl+1", list: "Ctrl+2", canvas: "Ctrl+3", bold: "Ctrl+B", italic: "Ctrl+I", sticky: "Ctrl+Shift+N" };
  const [shortcuts, setShortcuts] = useState(() => {
    try { return { ...defaultShortcuts, ...JSON.parse(localStorage.getItem("zozis_shortcuts") || "{}") }; } catch { return defaultShortcuts; }
  });

  const editorRef = useRef(null);
  const savedRangeRef = useRef(null);
  const recognitionRef = useRef(null);
  const imageInputRef = useRef(null);
  const canvasRef = useRef(null);
  const currentDayIndex = getTodayDayIndex();

  const themeConfig = THEMES[currentTheme] || THEMES.green;
  const isPremium = true;

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const shortcutMatches = (event, shortcut) => {
    const parts = shortcut.toLowerCase().split("+");
    const key = parts.at(-1);
    return event.key.toLowerCase() === key && (!parts.includes("ctrl") || event.ctrlKey || event.metaKey) && (!parts.includes("shift") || event.shiftKey) && (!parts.includes("alt") || event.altKey);
  };

  const captureShortcut = (name, event) => {
    event.preventDefault();
    const keys = [];
    if (event.ctrlKey || event.metaKey) keys.push("Ctrl");
    if (event.shiftKey) keys.push("Shift");
    if (event.altKey) keys.push("Alt");
    keys.push(event.key === " " ? "Space" : event.key.length === 1 ? event.key.toUpperCase() : event.key);
    setShortcuts((current) => ({ ...current, [name]: keys.join("+") }));
  };

  useEffect(() => {
    localStorage.setItem("zozis_shortcuts", JSON.stringify(shortcuts));
  }, [shortcuts]);

  const selectTheme = (themeKey) => {
    setCurrentTheme(themeKey);
  };

  const usePremiumFeature = (action) => {
    action();
  };

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const loadCloudNotes = async () => {
      try {
        const notesDocument = await getDoc(doc(db, "users", user.uid, "app", "notes"));
        if (notesDocument.exists() && Array.isArray(notesDocument.data().notes)) {
          setNotes(notesDocument.data().notes);
        }
      } catch (error) {
        console.error("Bulut notları yüklenemedi:", error);
      } finally {
        setCloudLoaded(true);
      }
    };

    loadCloudNotes();
  }, [userId]);

  useEffect(() => {
    try {
      if (!userId || !cloudLoaded) return;
      localStorage.setItem(notesStorageKey, JSON.stringify(notes));
      setDoc(doc(db, "users", userId, "app", "notes"), { notes }, { merge: true }).catch((error) => {
        console.error("Bulut notları kaydedilemedi:", error);
      });
    } catch (e) {
      console.error("LocalStorage kaydetme hatası:", e);
    }
  }, [notes, notesStorageKey, userId, cloudLoaded]);

  useEffect(() => {
    try {
      const savedCanvas = localStorage.getItem(canvasStorageKey);
      if (savedCanvas) setCanvasConnections(JSON.parse(savedCanvas).connections || []);
    } catch {}
  }, [canvasStorageKey]);

  useEffect(() => {
    if (userId) localStorage.setItem(canvasStorageKey, JSON.stringify({ connections: canvasConnections }));
  }, [canvasConnections, canvasStorageKey, userId]);

  useEffect(() => {
    const checkReminders = () => {
      const now = Date.now();
      const notified = JSON.parse(localStorage.getItem("zozis_notified_reminders") || "{}");
      notes.forEach((note) => {
        if (!note.reminder || note.isDeleted || notified[note.id]) return;
        if (new Date(note.reminder).getTime() <= now) {
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Zozis hatırlatıcısı", { body: note.title || "Not zamanı geldi." });
          }
          notified[note.id] = true;
        }
      });
      localStorage.setItem("zozis_notified_reminders", JSON.stringify(notified));
    };
    const timer = window.setInterval(checkReminders, 15000);
    checkReminders();
    return () => window.clearInterval(timer);
  }, [notes]);

  useEffect(() => {
    const theme = THEMES[currentTheme] || THEMES.green;
    const root = document.documentElement;
    root.style.setProperty("--zozis-theme-header", theme.headerColor);
    root.style.setProperty("--zozis-theme-accent", theme.accentColor);
    root.style.setProperty("--zozis-theme-hover", theme.hoverColor);
    root.style.setProperty("--zozis-theme-main", theme.mainColor);
  }, [currentTheme]);

  useEffect(() => {
    try {
      localStorage.setItem("zozis_theme", currentTheme);
    } catch (e) {
      console.error("Tema kaydetme hatası:", e);
    }
  }, [currentTheme]);

  useEffect(() => {
    try {
      localStorage.setItem("zozis_categories", JSON.stringify(categories));
    } catch (e) {
      console.error("Klasör kaydetme hatası:", e);
    }
  }, [categories]);

  useEffect(() => {
    if (isEditing && editorRef.current) {
      editorRef.current.innerHTML = contentInput || "";
    }
  }, [isEditing, activeNote?.id]);

  useEffect(() => {
    if (!isEditing) return undefined;

    const handleSelectionChange = () => {
      const sel = window.getSelection();

      if (
        sel &&
        sel.rangeCount > 0 &&
        editorRef.current &&
        editorRef.current.contains(sel.anchorNode)
      ) {
        savedRangeRef.current = sel.getRangeAt(0).cloneRange();
      }
    };

    document.addEventListener("selectionchange", handleSelectionChange);

    return () =>
      document.removeEventListener("selectionchange", handleSelectionChange);
  }, [isEditing]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (shortcutMatches(e, shortcuts.save)) {
        e.preventDefault();

        if (isEditing && activeNote) {
          handleSaveNote();
        }
      } else if (shortcutMatches(e, shortcuts.newNote)) {
        e.preventDefault();
        handleCreateNoteForDay();
      } else if (shortcutMatches(e, shortcuts.close)) {
        if (isEditing) setIsEditing(false);
        else if (activeNote) setActiveNote(null);
      } else if (shortcutMatches(e, shortcuts.focus)) {
        e.preventDefault();
        setFocusMode((value) => !value);
      } else if (shortcutMatches(e, shortcuts.expand) && activeNote) {
        e.preventDefault();
        setIsEditorExpanded((value) => !value);
      } else if (shortcutMatches(e, shortcuts.share) && activeNote) {
        e.preventDefault();
        handleShareNote();
      } else if (shortcutMatches(e, shortcuts.search)) {
        e.preventDefault();
        document.querySelector('input[placeholder="Not ara veya #etiket..."]')?.focus();
      } else if (shortcutMatches(e, shortcuts.grid)) {
        e.preventDefault(); setViewMode("grid");
      } else if (shortcutMatches(e, shortcuts.list)) {
        e.preventDefault(); setViewMode("list");
      } else if (shortcutMatches(e, shortcuts.canvas)) {
        e.preventDefault(); setViewMode("canvas");
      } else if (shortcutMatches(e, shortcuts.bold) && isEditing) {
        e.preventDefault(); applyFormat("bold");
      } else if (shortcutMatches(e, shortcuts.italic) && isEditing) {
        e.preventDefault(); applyFormat("italic");
      } else if (shortcutMatches(e, shortcuts.sticky) && isEditing) {
        e.preventDefault(); insertStickyNote();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isEditing,
    activeNote,
    contentInput,
    titleInput,
    categoryInput,
    dayInput,
    tagsInput,
    shortcuts,
  ]);

  const handleAddCategory = () => {
    const trimmed = newCategoryInput.trim();

    if (!trimmed) return;

    const exists = categories.some(
      (c) => c.toLowerCase() === trimmed.toLowerCase(),
    );

    if (exists) {
      showToast("Bu klasör zaten var!");
      return;
    }

    setCategories((prev) => [...prev, trimmed]);
    setNewCategoryInput("");
    showToast("Klasör eklendi!");
  };

  // SADECE EKLENEN ÖZELLİK: KLASÖR SİLME
  const handleDeleteCategory = (category, e) => {
    e?.stopPropagation();

    if (category === "Tümü" || category === "Genel") {
      showToast("Tümü ve Genel klasörleri silinemez!");
      return;
    }

    const confirmed = window.confirm(
      `"${category}" klasörünü silmek istediğinize emin misiniz?\n\nBu klasördeki notlar "Genel" klasörüne taşınacaktır.`,
    );

    if (!confirmed) return;

    setCategories((prev) => prev.filter((c) => c !== category));

    setNotes((prev) =>
      prev.map((note) =>
        note.category === category ? { ...note, category: "Genel" } : note,
      ),
    );

    if (selectedCategory === category) {
      setSelectedCategory("Tümü");
    }

    showToast(`"${category}" klasörü silindi!`);
  };

  const handleDayClick = (day) => {
    setSelectedDay(selectedDay === day.id ? null : day.id);
  };

  const handleCreateNoteForDay = (dayId = null) => {
    const targetDayId =
      dayId || selectedDay || DAYS_OF_WEEK[currentDayIndex - 1].id;

    const targetDay =
      DAYS_OF_WEEK.find((d) => d.id === targetDayId) || DAYS_OF_WEEK[0];

    const defaultCategory =
      selectedCategory !== "Tümı" && selectedCategory !== "Tümü"
        ? selectedCategory
        : "Genel";

    const newNote = {
      id: Date.now().toString(),
      title: `${targetDay.name} Notu`,
      content: "",
      category: defaultCategory,
      tags: [],
      isPinned: false,
      isFavorite: false,
      isArchived: false,
      isDeleted: false,
      dayId: targetDay.id,
      date: getTodayStr(),
      reminder: "",
    };

    setNotes((prev) => [newNote, ...prev]);
    setTitleInput(newNote.title);
    setContentInput(newNote.content);
    setCategoryInput(newNote.category);
    setDayInput(newNote.dayId);
    setTagsInput("");
    setReminderInput("");
    setActiveNote(newNote);
    setIsEditing(true);

    showToast("Yeni not oluşturuldu! (Kısayol: Ctrl+S)");
  };

  const handleOpenNote = (note) => {
    setActiveNote(note);
    setTitleInput(note.title || "");
    setContentInput(note.content || "");
    setCategoryInput(note.category || "Genel");
    setDayInput(note.dayId || "mon");
    setTagsInput((note.tags || []).join(", "));
    setReminderInput(note.reminder || "");
    setIsEditing(false);
  };

  const handleCanvasDrop = (event) => {
    event.preventDefault();
    const noteId = event.dataTransfer.getData("text/zozis-note");
    const bounds = canvasRef.current?.getBoundingClientRect();
    if (!noteId || !bounds) return;
    const position = {
      x: Math.max(12, event.clientX - bounds.left - 110),
      y: Math.max(12, event.clientY - bounds.top - 30),
    };
    setNotes((previous) => previous.map((note) => note.id === noteId ? { ...note, canvasPosition: position } : note));
  };

  const handleCanvasNoteClick = (note) => {
    if (connectionMode || removeConnectionMode) {
      if (!connectionStart) return setConnectionStart(note.id);
      if (connectionStart !== note.id) {
        if (removeConnectionMode) {
          setCanvasConnections((current) => current.filter((connection) => !(connection.from === connectionStart && connection.to === note.id) && !(connection.from === note.id && connection.to === connectionStart)));
        } else {
          const exists = canvasConnections.some((connection) => connection.from === connectionStart && connection.to === note.id);
          if (!exists) setCanvasConnections((current) => [...current, { from: connectionStart, to: note.id }]);
        }
      }
      setConnectionStart(null);
      return;
    }
    setSelectedCanvasIds((current) => current.includes(note.id) ? current.filter((id) => id !== note.id) : [...current, note.id]);
  };

  const groupSelectedCanvasNotes = () => {
    if (selectedCanvasIds.length < 2) return showToast("Grup için en az iki not seçmelisin.");
    const groupId = `group-${Date.now()}`;
    setNotes((current) => current.map((note) => selectedCanvasIds.includes(note.id) ? { ...note, canvasGroup: groupId } : note));
    setSelectedCanvasIds([]);
    showToast("Notlar gruplandı.");
  };

  const removeSelectedCanvasGroup = () => {
    const groupIds = new Set(selectedCanvasIds.map((id) => filteredNotes.find((note) => note.id === id)?.canvasGroup).filter(Boolean));
    if (!groupIds.size) return showToast("Önce bir gruptaki notu seçmelisin.");
    setNotes((current) => current.map((note) => groupIds.has(note.canvasGroup) ? { ...note, canvasGroup: null } : note));
    setSelectedCanvasIds([]);
    showToast("Grup kaldırıldı.");
  };

  const handleSaveNote = () => {
    if (!activeNote) return;

    const latestHtml = editorRef.current
      ? editorRef.current.innerHTML
      : contentInput;

    const formattedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .map((t) => (t.startsWith("#") ? t : `#${t}`));

    const updatedNote = {
      ...activeNote,
      title: titleInput || "Başlıksız Not",
      content: latestHtml,
      category: categoryInput,
      dayId: dayInput,
      tags: formattedTags,
      reminder: reminderInput,
    };

    setContentInput(latestHtml);

    setNotes((prev) =>
      prev.map((n) => (n.id === activeNote.id ? updatedNote : n)),
    );

    setActiveNote(updatedNote);
    setIsEditing(false);

    showToast("Not kaydedildi!");
  };

  const restoreSelection = () => {
    const sel = window.getSelection();

    if (!sel) return;

    sel.removeAllRanges();

    if (savedRangeRef.current) {
      try {
        sel.addRange(savedRangeRef.current);
      } catch {}
    }
  };

  const focusEditor = () => {
    const editor = editorRef.current;

    if (!editor) return;

    editor.focus();
    restoreSelection();
  };

  const handleEditorInput = () => {
    if (editorRef.current) {
      setContentInput(editorRef.current.innerHTML);
    }
  };

  const applyFormat = (command, value = null) => {
    focusEditor();

    document.execCommand(command, false, value);

    handleEditorInput();
  };

  const clearFormatting = () => {
    focusEditor();

    document.execCommand("removeFormat", false, null);
    document.execCommand("unlink", false, null);

    const sel = window.getSelection();

    if (sel && sel.toString().length > 0) {
      const plainText = sel.toString();
      document.execCommand("insertText", false, plainText);
    } else if (editorRef.current) {
      const plain = stripHtml(editorRef.current.innerHTML);
      editorRef.current.innerText = plain;
    }

    handleEditorInput();

    showToast("Biçimlendirme temizlendi!");
  };

  const insertHtmlAtCursor = (html) => {
    focusEditor();

    const sel = window.getSelection();

    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);

      range.deleteContents();

      const el = document.createElement("div");
      el.innerHTML = html;

      const frag = document.createDocumentFragment();

      let node;
      let lastNode;

      while ((node = el.firstChild)) {
        lastNode = frag.appendChild(node);
      }

      range.insertNode(frag);

      if (lastNode) {
        range.setStartAfter(lastNode);
        range.collapse(true);

        sel.removeAllRanges();
        sel.addRange(range);
      }
    } else if (editorRef.current) {
      editorRef.current.innerHTML += html;
    }

    handleEditorInput();
  };

  const insertImageFile = (file) => {
    if (!file || !file.type.startsWith("image/")) {
      showToast("Lütfen geçerli bir görsel dosyası seçin!");
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      const src = e.target.result;

      const imgTag = `<div style="margin: 12px 0;"><img src="${src}" alt="Yüklenen Görsel" style="max-width: 100%; border-radius: 12px; border: 2.5px solid #0f172a; box-shadow: 4px 4px 0px 0px #0f172a;" /></div><div><br></div>`;

      insertHtmlAtCursor(imgTag);

      showToast("Görsel eklendi!");
    };

    reader.readAsDataURL(file);
  };

  const handleDropImage = (e) => {
    e.preventDefault();

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      insertImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const toggleSpeechRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showToast("Tarayıcınız sesli dikte özelliğini desteklemiyor.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      showToast("Ses kaydı durduruldu.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "tr-TR";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsRecording(true);
      showToast("Dinleniyor... Konuşabilirsiniz.");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript;

      insertHtmlAtCursor(`<span>${escapeHtml(transcript)} </span>`);
    };

    recognition.onerror = () => {
      setIsRecording(false);
      showToast("Ses algılanamadı veya izin verilmedi.");
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;

    recognition.start();
  };

  const insertHeading2 = () => {
    const sel = window.getSelection();

    const text = sel && sel.toString() ? sel.toString() : "Büyük Başlık";

    insertHtmlAtCursor(
      `<h2 style="font-size: 1.5rem; font-weight: 900; margin: 14px 0 8px 0; color: #0f172a; border-bottom: 2px solid #0f172a; padding-bottom: 4px;">${escapeHtml(
        text,
      )}</h2><div><br></div>`,
    );
  };

  const insertHeading3 = () => {
    const sel = window.getSelection();

    const text = sel && sel.toString() ? sel.toString() : "Alt Başlık";

    insertHtmlAtCursor(
      `<h3 style="font-size: 1.2rem; font-weight: 800; margin: 10px 0; color: #0f172a;">${escapeHtml(
        text,
      )}</h3><div><br></div>`,
    );
  };

  const insertUnorderedList = () => {
    insertHtmlAtCursor(
      `<ul style="list-style-type: disc; padding-left: 24px; margin: 8px 0;"><li>Madde 1</li><li>Madde 2</li></ul><div><br></div>`,
    );
  };

  const insertOrderedList = () => {
    insertHtmlAtCursor(
      `<ol style="list-style-type: decimal; padding-left: 24px; margin: 8px 0;"><li>Sıralı Adım 1</li><li>Sıralı Adım 2</li></ol><div><br></div>`,
    );
  };

  const insertQuote = () => {
    const sel = window.getSelection();

    const text =
      sel && sel.toString() ? sel.toString() : "Buraya alıntı metni yazın...";

    insertHtmlAtCursor(
      `<blockquote style="border-left: 4px solid #0f172a; padding-left: 12px; font-style: italic; margin: 10px 0; color: #334155; background: #f8fafc; padding: 8px 12px; border-radius: 0 8px 8px 0;">"${escapeHtml(
        text,
      )}"</blockquote><div><br></div>`,
    );
  };

  const insertCalloutBox = () => {
    insertHtmlAtCursor(
      `<div style="background-color: #fef08a; border: 2px solid #0f172a; padding: 12px; border-radius: 12px; margin: 10px 0; font-weight: bold; color: #0f172a; display: flex; align-items: center; gap: 8px;">💡 <span>Önemli Not Kutusu</span></div><div><br></div>`,
    );
  };

  const insertStickyNote = () => {
    insertHtmlAtCursor(
      `<div contenteditable="true" style="background: #fef08a; border: 2px solid #0f172a; border-radius: 4px; box-shadow: 4px 4px 0 rgba(15,23,42,.35); padding: 18px; margin: 14px 0; min-height: 90px; font-weight: 700; color: #0f172a; transform: rotate(-1deg);">📌 Yapışkan nota yaz...</div><div><br></div>`,
    );
  };

  const insertCodeSpan = () => {
    const sel = window.getSelection();

    const text = sel && sel.toString() ? sel.toString() : "kod_bloğu";

    insertHtmlAtCursor(
      `<code style="background-color: #f1f5f9; color: #e11d48; padding: 2px 6px; border-radius: 6px; font-family: monospace; border: 1.5px solid #0f172a; font-weight: bold;">${escapeHtml(
        text,
      )}</code>&nbsp;`,
    );
  };

  const insertCheckbox = () => {
    insertHtmlAtCursor(
      `<div style="display: flex; align-items: center; gap: 8px; margin: 6px 0;"><input type="checkbox" style="width: 18px; height: 18px;" /><span>Yapılacak Görev</span></div><div><br></div>`,
    );
  };

  const insertLink = () => {
    const sel = window.getSelection();

    const selectedText = sel && sel.toString();

    const url = window.prompt("Link adresini girin:", "https://");

    if (!url) return;

    if (selectedText) {
      focusEditor();

      document.execCommand("createLink", false, url);
    } else {
      insertHtmlAtCursor(
        `<a href="${url}" target="_blank" rel="noopener noreferrer" style="color: #047857; text-decoration: underline; font-weight: bold;">${escapeHtml(
          url,
        )}</a>&nbsp;`,
      );
    }

    handleEditorInput();
  };

  const insertTable = () => {
    insertHtmlAtCursor(
      `<table style="width: 100%; border-collapse: collapse; border: 2.5px solid #0f172a; margin: 10px 0;"><thead style="background-color: #0f172a; color: white;"><tr><th style="padding: 8px; text-align: left; border: 1px solid #334155;">Başlık 1</th><th style="padding: 8px; text-align: left; border: 1px solid #334155;">Başlık 2</th></tr></thead><tbody><tr><td style="padding: 8px; border: 1px solid #cbd5e1;">Satır 1</td><td style="padding: 8px; border: 1px solid #cbd5e1;">Satır 2</td></tr></tbody></table><div><br></div>`,
    );
  };

  const insertDivider = () => {
    insertHtmlAtCursor(
      `<hr style="margin: 14px 0; border: none; border-top: 2.5px solid #0f172a;" />`,
    );
  };

  const highlightSelection = () => {
    applyFormat("hiliteColor", "#fef08a");
  };

  const handleExportTextFile = () => {
    if (!activeNote) return;

    const plainContent = stripHtml(activeNote.content);

    const dayObj = DAYS_OF_WEEK.find((d) => d.id === activeNote.dayId);

    const fileText = `====================================
BAŞLIK: ${activeNote.title}
KATEGORİ: ${activeNote.category}
GÜN: ${dayObj?.name || "Belirtilmedi"}
TARİH: ${activeNote.date || getTodayStr()}
ETİKETLER: ${(activeNote.tags || []).join(", ")}
====================================

${plainContent}
`;

    const blob = new Blob([fileText], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = `${activeNote.title.replace(
      /[^a-zA-Z0-9-çğıöşüÇĞİÖŞÜ]/g,
      "_",
    )}.txt`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    showToast("Not .txt olarak indirildi!");
  };

  const handleShareNote = async () => {
    if (!activeNote || !userId) return;
    const shareId = crypto.randomUUID();
    await setDoc(doc(db, "shares", shareId), {
      title: activeNote.title,
      content: activeNote.content,
      tags: activeNote.tags || [],
      ownerId: userId,
      createdAt: new Date().toISOString(),
    });
    const shareUrl = `${window.location.origin}${window.location.pathname}#/share/${shareId}`;
    await navigator.clipboard.writeText(shareUrl);
    showToast("Paylaşım bağlantısı kopyalandı!");
  };

  const openSharedLink = () => {
    const match = sharedLinkInput.match(/#\/share\/([^/?#]+)/) || sharedLinkInput.match(/\/share\/([^/?#]+)/);
    if (!match) return showToast("Geçerli bir paylaşım bağlantısı yapıştır.");
    navigate(`/share/${match[1]}`);
    setSharedLinkInput("");
  };

  const handleExportAllTXT = () => {
    const dataStr = JSON.stringify(notes, null, 2);

    const blob = new Blob([dataStr], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);

    const downloadAnchor = document.createElement("a");

    downloadAnchor.setAttribute("href", url);

    downloadAnchor.setAttribute("download", `zozis_backup_data.txt`);

    document.body.appendChild(downloadAnchor);

    downloadAnchor.click();

    downloadAnchor.remove();

    URL.revokeObjectURL(url);

    showToast("Tüm veri TXT yedeği olarak indirildi!");
  };

  const handleExportWord = () => {
    if (!activeNote) return;
    const documentHtml = `<!doctype html><html><head><meta charset="utf-8"><title>${activeNote.title}</title></head><body><h1>${activeNote.title}</h1>${activeNote.content || ""}</body></html>`;
    const blob = new Blob([documentHtml], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeNote.title || "zozis-not"}.doc`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Not Word dosyası olarak indirildi!");
  };

  const handlePrintNote = () => {
    if (!activeNote) return;
    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return showToast("Yazdırma penceresi açılamadı.");
    printWindow.document.write(`<html><head><title>${activeNote.title}</title><style>body{font-family:Arial,sans-serif;padding:40px;line-height:1.6}h1{border-bottom:2px solid #111;padding-bottom:10px}</style></head><body><h1>${activeNote.title}</h1>${activeNote.content || ""}</body></html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const handleImportFile = (e) => {
    const fileReader = new FileReader();

    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");

      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);

          if (Array.isArray(parsed)) {
            setNotes(parsed);

            showToast("Yedek başarıyla yüklendi!");
          } else {
            showToast("Geçersiz yedek dosyası yapısı!");
          }
        } catch {
          showToast("Yedek dosyası okunamadı!");
        }
      };
    }
  };

  const handleMoveToTrash = (id, e) => {
    e?.stopPropagation();

    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isDeleted: true } : n)),
    );

    if (activeNote?.id === id) {
      setActiveNote(null);
    }

    showToast("Not çöp kutusuna taşındı.");
  };

  const handleRestore = (id, e) => {
    e?.stopPropagation();

    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isDeleted: false } : n)),
    );

    showToast("Not geri yüklendi!");
  };

  const handlePermanentDelete = (id, e) => {
    e?.stopPropagation();

    setNotes((prev) => prev.filter((n) => n.id !== id));

    if (activeNote?.id === id) {
      setActiveNote(null);
    }

    showToast("Not kalıcı olarak silindi.");
  };

  const handleTogglePin = (id, e) => {
    e?.stopPropagation();

    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              isPinned: !n.isPinned,
            }
          : n,
      ),
    );
  };

  const handleToggleFavorite = (id, e) => {
    e?.stopPropagation();

    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              isFavorite: !n.isFavorite,
            }
          : n,
      ),
    );
  };

  const handleToggleArchive = (id, e) => {
    e?.stopPropagation();

    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              isArchived: !n.isArchived,
            }
          : n,
      ),
    );
  };

  const filteredNotes = notes
    .filter((note) => {
      if (activeTab === "trash") {
        return note.isDeleted;
      }

      if (note.isDeleted) {
        return false;
      }

      if (activeTab === "favorites" && !note.isFavorite) {
        return false;
      }

      if (activeTab === "archive" && !note.isArchived) {
        return false;
      }

      if (activeTab === "all" && note.isArchived) {
        return false;
      }

      if (selectedCategory !== "Tümü" && note.category !== selectedCategory) {
        return false;
      }

      if (selectedDay && note.dayId !== selectedDay) {
        return false;
      }

      const query = searchQuery.toLowerCase();

      const plainText = stripHtml(note.content).toLowerCase();

      return (
        note.title.toLowerCase().includes(query) ||
        plainText.includes(query) ||
        note.tags?.some((t) => t.toLowerCase().includes(query))
      );
    })
    .sort((a, b) => {
      if (sortBy === "newest") {
        return Number(b.id) - Number(a.id);
      }

      if (sortBy === "oldest") {
        return Number(a.id) - Number(b.id);
      }

      if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      }

      return 0;
    });

  const pinnedNotes = filteredNotes.filter((n) => n.isPinned);

  const unpinnedNotes = filteredNotes.filter((n) => !n.isPinned);

  const getWordCount = (html) => {
    const text = stripHtml(html).trim();

    return text ? text.split(/\s+/).filter(Boolean).length : 0;
  };

  const getCharCount = (html) => {
    return stripHtml(html).length;
  };

  const toolbarGroups = [
    {
      group: "text-format",
      items: [
        {
          label: "Kalın (Bold)",
          icon: <Bold className="w-4 h-4" />,
          action: () => applyFormat("bold"),
        },
        {
          label: "İtalik (Italic)",
          icon: <Italic className="w-4 h-4" />,
          action: () => applyFormat("italic"),
        },
        {
          label: "Altı Çizili",
          icon: <UnderlineIcon className="w-4 h-4" />,
          action: () => applyFormat("underline"),
        },
        {
          label: "Üstü Çizili",
          icon: <Strikethrough className="w-4 h-4" />,
          action: () => applyFormat("strikeThrough"),
        },
        {
          label: "Vurgula",
          icon: <Highlighter className="w-4 h-4" />,
          action: highlightSelection,
        },
      ],
    },
    {
      group: "headings",
      items: [
        {
          label: "Büyük Başlık (H2)",
          icon: <Heading2 className="w-4 h-4" />,
          action: insertHeading2,
        },
        {
          label: "Alt Başlık (H3)",
          icon: <Heading className="w-4 h-4" />,
          action: insertHeading3,
        },
      ],
    },
    {
      group: "alignments",
      items: [
        {
          label: "Sola Hizala",
          icon: <AlignLeft className="w-4 h-4" />,
          action: () => applyFormat("justifyLeft"),
        },
        {
          label: "Ortala",
          icon: <AlignCenter className="w-4 h-4" />,
          action: () => applyFormat("justifyCenter"),
        },
        {
          label: "Sağa Hizala",
          icon: <AlignRight className="w-4 h-4" />,
          action: () => applyFormat("justifyRight"),
        },
      ],
    },
    {
      group: "lists-and-blocks",
      items: [
        {
          label: "Maddeli Liste",
          icon: <List className="w-4 h-4" />,
          action: insertUnorderedList,
        },
        {
          label: "Sıralı Liste",
          icon: <ListOrdered className="w-4 h-4" />,
          action: insertOrderedList,
        },
        {
          label: "Görev Kutusu",
          icon: <CheckSquare className="w-4 h-4" />,
          action: insertCheckbox,
        },
        {
          label: "Alıntı",
          icon: <Quote className="w-4 h-4" />,
          action: insertQuote,
        },
        {
          label: "Uyarı Kutusu",
          icon: <AlertCircle className="w-4 h-4" />,
          action: insertCalloutBox,
        },
        {
          label: "Yapışkan Not Ekle",
          icon: <StickyNote className="w-4 h-4" />,
          action: insertStickyNote,
        },
        {
          label: "Kod Satırı",
          icon: <Code className="w-4 h-4" />,
          action: insertCodeSpan,
        },
        {
          label: "Bağlantı",
          icon: <LinkIcon className="w-4 h-4" />,
          action: insertLink,
        },
        {
          label: "Tablo Ekle",
          icon: <Table className="w-4 h-4" />,
          action: insertTable,
        },
        {
          label: "Yatay Çizgi",
          icon: <Minus className="w-4 h-4" />,
          action: insertDivider,
        },
      ],
    },
    {
      group: "media-tools",
      items: [
        {
          label: "Görsel Yükle",
          icon: <ImageIcon className="w-4 h-4" />,
          action: () => usePremiumFeature(() => imageInputRef.current?.click()),
        },
        {
          label: isRecording ? "Kaydı Durdur" : "Sesle Dikte Et",
          icon: isRecording ? (
            <MicOff className="w-4 h-4 text-rose-600 animate-pulse" />
          ) : (
            <Mic className="w-4 h-4" />
          ),
          action: () => usePremiumFeature(toggleSpeechRecognition),
        },
      ],
    },
    {
      group: "actions",
      items: [
        {
          label: "Biçimlendirmeyi Temizle",
          icon: <Eraser className="w-4 h-4" />,
          action: clearFormatting,
        },
      ],
    },
  ];

  const renderNoteCard = (note) => {
    const dayObj = DAYS_OF_WEEK.find((d) => d.id === note.dayId);

    const previewText = stripHtml(note.content);

    return (
      <div
        key={note.id}
        onClick={() => handleOpenNote(note)}
        className={`group bg-white rounded-2xl border-3 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] transition-all duration-200 cursor-pointer flex justify-between ${
          viewMode === "grid"
            ? "p-4 flex-col h-full"
            : "p-3 flex-row items-center gap-4"
        }`}
      >
        <div className={viewMode === "list" ? "flex-1 min-w-0" : ""}>
          <div className="flex items-start justify-between gap-2 mb-2">
            <h4 className="font-black text-sm text-slate-900 line-clamp-1 group-hover:text-amber-500 transition-colors">
              {note.title}
            </h4>

            {viewMode === "grid" && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => handleTogglePin(note.id, e)}
                  title={note.isPinned ? "Sabitlemeyi Kaldır" : "Üste Sabitle"}
                  className={`p-1 rounded-md border border-slate-900 transition-transform active:scale-90 ${
                    note.isPinned
                      ? "bg-amber-300 text-slate-900"
                      : "bg-slate-100 text-slate-400 hover:text-slate-900"
                  }`}
                >
                  <Pin className="w-3 h-3" />
                </button>

                <button
                  type="button"
                  onClick={(e) => handleToggleFavorite(note.id, e)}
                  title={
                    note.isFavorite ? "Favorilerden Çıkar" : "Favorilere Ekle"
                  }
                  className={`p-1 rounded-md border border-slate-900 transition-transform active:scale-90 ${
                    note.isFavorite
                      ? "bg-amber-300 text-slate-900"
                      : "bg-slate-100 text-slate-400 hover:text-slate-900"
                  }`}
                >
                  <Star className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          <p className="text-xs font-semibold text-slate-600 line-clamp-2 mb-3 whitespace-pre-wrap">
            {previewText || "İçerik yok..."}
          </p>

          <div className="flex flex-wrap gap-1 mb-2">
            {note.tags?.slice(0, 3).map((t, i) => (
              <span
                key={i}
                className={`text-[9px] font-black ${themeConfig.tagBg} text-slate-900 px-1.5 py-0.5 rounded-md border border-slate-900`}
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        <div
          className={
            viewMode === "list" ? "flex items-center gap-4 shrink-0" : ""
          }
        >
          <div className="flex items-center justify-between pt-2 border-t-2 border-slate-900 gap-2">
            <span className="text-[10px] font-black text-slate-700 uppercase">
              {dayObj?.short || "GÜN"} • {note.category}
            </span>

            <div className="flex items-center gap-1">
              {note.isDeleted ? (
                <>
                  <button
                    type="button"
                    onClick={(e) => handleRestore(note.id, e)}
                    className="p-1 bg-emerald-300 hover:bg-emerald-400 text-slate-900 rounded-md border border-slate-900"
                    title="Geri Yükle"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handlePermanentDelete(note.id, e)}
                    className="p-1 bg-rose-400 hover:bg-rose-500 text-white rounded-md border border-slate-900"
                    title="Kalıcı Sil"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={(e) => handleToggleArchive(note.id, e)}
                    className={`p-1 rounded-md border border-slate-900 ${
                      note.isArchived
                        ? "bg-amber-300 text-slate-900"
                        : "bg-slate-100 text-slate-600 hover:text-slate-900"
                    }`}
                    title={note.isArchived ? "Arşivden Çıkar" : "Arşive Kaldır"}
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleMoveToTrash(note.id, e)}
                    className="p-1 bg-rose-200 hover:bg-rose-400 text-slate-900 rounded-md border border-slate-900"
                    title="Çöp Kutusuna Taşı"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCanvasNote = (note, index) => {
    const position = note.canvasPosition || { x: 24 + (index % 3) * 250, y: 24 + Math.floor(index / 3) * 190 };
    return (
      <div
        key={note.id}
        draggable
        onDragStart={(event) => event.dataTransfer.setData("text/zozis-note", note.id)}
        onClick={() => handleCanvasNoteClick(note)}
        style={{ left: position.x, top: position.y }}
        className={`absolute w-56 min-h-36 cursor-grab rounded-xl border-3 border-slate-900 bg-amber-100 p-4 shadow-[5px_5px_0px_0px_rgba(15,23,42,1)] active:cursor-grabbing ${selectedCanvasIds.includes(note.id) ? "ring-4 ring-emerald-500" : ""} ${connectionStart === note.id ? "ring-4 ring-blue-500" : ""}`}
      >
        <h4 className="mb-2 line-clamp-2 text-sm font-black text-slate-900">{note.title}</h4>
        <p className="line-clamp-4 whitespace-pre-wrap text-xs font-semibold text-slate-700">{stripHtml(note.content) || "İçerik yok..."}</p>
        <span className="mt-3 block text-[10px] font-black text-slate-500">Sürükle · Açmak için tıkla</span>
      </div>
    );
  };

  const getCanvasPosition = (note, index) => note.canvasPosition || { x: 24 + (index % 3) * 250, y: 24 + Math.floor(index / 3) * 190 };

  const getGroupBounds = (groupId) => {
    const groupNotes = filteredNotes.filter((note) => note.canvasGroup === groupId);
    const positions = groupNotes.map((note) => getCanvasPosition(note, filteredNotes.indexOf(note)));
    return {
      left: Math.min(...positions.map((position) => position.x)) - 16,
      top: Math.min(...positions.map((position) => position.y)) - 34,
      width: Math.max(...positions.map((position) => position.x)) - Math.min(...positions.map((position) => position.x)) + 250,
      height: Math.max(...positions.map((position) => position.y)) - Math.min(...positions.map((position) => position.y)) + 190,
    };
  };

  return (
    <div
        className={`notes-page min-h-screen ${themeConfig.bgMain} text-slate-900 font-sans p-4 md:p-8 flex flex-col items-center relative overflow-x-hidden transition-colors duration-300`}
    >
      <input
        type="file"
        ref={imageInputRef}
        accept="image/*"
        onChange={(e) =>
          e.target.files?.[0] && insertImageFile(e.target.files[0])
        }
        className="hidden"
      />

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce bg-slate-900 text-white px-5 py-3 rounded-2xl border-3 border-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 font-black text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="w-full max-w-6xl mb-8 text-center relative">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
          <div className="flex-1" />

          <div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 mb-1 drop-shadow-[3px_3px_0px_rgba(255,255,255,1)]">
              ZOZIS NOTES
            </h1>

            <p className="text-xs md:text-sm font-black text-slate-800 uppercase tracking-widest">
              Haftalık Planlayıcı & Zengin Metin Editörü
            </p>
          </div>

          <div className="flex-1 flex justify-end">
            <div className="bg-white p-2 rounded-2xl border-3 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] flex items-center gap-2">
              <Palette className="w-4 h-4 text-slate-900" />

              <div className="flex gap-1.5 flex-wrap max-w-[180px] justify-end">
                {Object.keys(THEMES).map((themeKey) => (
                  <button
                    key={themeKey}
                    type="button"
                    onClick={() => selectTheme(themeKey)}
                    title={`${THEMES[themeKey].name} Teması`}
                    className={`w-5 h-5 rounded-full border-2 border-slate-900 transition-transform ${
                      THEMES[themeKey].accent
                    } ${
                      currentTheme === themeKey
                        ? "scale-125 ring-2 ring-slate-900"
                        : "hover:scale-110"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mb-5">
          <button type="button" onClick={() => setShowCustomization((value) => !value)} className="bg-white border-2 border-slate-900 rounded-xl px-4 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">{showCustomization ? "Özelleştirmeyi Kapat" : "Not Yolunu Özelleştir"}</button>
        </div>
        {showCustomization && <div className="mx-auto max-w-3xl bg-white border-3 border-slate-900 rounded-2xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
          <div><p className="text-xs font-black mb-2">Yazı boyutu</p><div className="flex gap-1">{[["small", "Küçük"], ["normal", "Normal"], ["large", "Büyük"]].map(([value, label]) => <button key={value} type="button" onClick={() => setFontSize(value)} className={`text-[10px] font-bold px-2 py-1 rounded border border-slate-900 ${fontSize === value ? themeConfig.accent : "bg-slate-100"}`}>{label}</button>)}</div></div>
          <div><p className="text-xs font-black mb-2">Odak modu</p><button type="button" onClick={() => setFocusMode((value) => !value)} className={`text-[10px] font-bold px-3 py-1.5 rounded border border-slate-900 ${focusMode ? "bg-amber-300" : "bg-slate-100"}`}>{focusMode ? "Açık" : "Kenar panelini gizle"}</button></div>
          <div><p className="text-xs font-black mb-2">Hareketler</p><button type="button" onClick={() => setReduceMotion((value) => !value)} className={`text-[10px] font-bold px-3 py-1.5 rounded border border-slate-900 ${reduceMotion ? "bg-sky-200" : "bg-slate-100"}`}>{reduceMotion ? "Animasyonlar kapalı" : "Animasyonları azalt"}</button></div>
          <div><p className="text-xs font-black mb-2">Kart yoğunluğu</p><button type="button" onClick={() => setCardDensity((value) => value === "compact" ? "comfortable" : "compact")} className={`text-[10px] font-bold px-3 py-1.5 rounded border border-slate-900 ${cardDensity === "compact" ? "bg-amber-300" : "bg-slate-100"}`}>{cardDensity === "compact" ? "Kompakt" : "Rahat"}</button></div>
          <div><p className="text-xs font-black mb-2">Kontrast</p><button type="button" onClick={() => setHighContrast((value) => !value)} className={`text-[10px] font-bold px-3 py-1.5 rounded border border-slate-900 ${highContrast ? "bg-amber-300" : "bg-slate-100"}`}>{highContrast ? "Yüksek" : "Normal"}</button></div>
        </div>}

        <div className="notes-week relative flex items-center justify-between max-w-4xl mx-auto px-4 mt-6">
          <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-3 bg-slate-900 z-0 rounded-full"></div>

          <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-1 bg-white z-0"></div>

          {DAYS_OF_WEEK.map((day) => {
            const dayNotes = notes.filter(
              (n) => !n.isDeleted && n.dayId === day.id,
            );

            const hasNotes = dayNotes.length > 0;

            const isSelected = selectedDay === day.id;

            const isToday = day.index === currentDayIndex;

            const isPast = day.index < currentDayIndex;

            const isFuture = day.index > currentDayIndex;

            return (
              <div
                key={day.id}
                onClick={() => handleDayClick(day)}
                className="relative z-10 flex flex-col items-center cursor-pointer group transition-all"
              >
                <div
                  className={`mb-3 px-2.5 py-1 rounded-xl border-2 border-slate-900 text-[10px] md:text-[11px] font-black transition-all ${
                    isToday
                      ? "bg-amber-300 text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                      : isFuture
                        ? "bg-sky-200 text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                        : "bg-emerald-300 text-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                  }`}
                >
                  {hasNotes ? `${dayNotes.length} Not` : "Boş"}
                </div>

                <div
                  className={`w-12 h-12 md:w-16 md:h-16 rounded-2xl border-3 border-slate-900 flex items-center justify-center transition-all shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] group-hover:-translate-y-1 group-hover:shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] ${
                    isToday
                      ? "bg-amber-300"
                      : isFuture
                        ? "bg-sky-200"
                        : "bg-emerald-300"
                  }`}
                >
                  {isToday && (
                    <Star className="text-slate-900 w-6 h-6 md:w-7 md:h-7 fill-amber-400" />
                  )}

                  {isPast && (
                    <Check className="text-slate-900 w-6 h-6 md:w-7 md:h-7 stroke-[3]" />
                  )}

                  {isFuture && (
                    <Calendar className="text-slate-900 w-5 h-5 md:w-6 md:h-6" />
                  )}
                </div>

                <span
                  className={`mt-2 text-[10px] md:text-xs font-black tracking-wider ${
                    isSelected
                      ? "text-slate-900 underline underline-offset-4 decoration-4"
                      : "text-slate-900"
                  }`}
                >
                  {day.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{ zoom: fontSize === "small" ? 0.9 : fontSize === "large" ? 1.15 : 1 }}
          className={`notes-workspace w-full max-w-6xl ${themeConfig.bgInner} ${highContrast ? "contrast-125 saturate-125" : ""} ${reduceMotion ? "[&_*]:!transition-none [&_*]:!animate-none" : ""} border-4 border-slate-900 rounded-3xl shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] overflow-hidden flex flex-col md:flex-row min-h-[600px] transition-colors duration-300`}
      >
        <div
          className={`notes-sidebar ${focusMode ? "hidden" : "w-full md:w-64"} border-b-4 md:border-b-0 md:border-r-4 border-slate-900 ${themeConfig.bgMain} p-5 flex flex-col justify-between transition-colors duration-300`}
        >
          <div>
            <div className="flex items-center gap-2 font-black text-xl mb-6 text-slate-900 tracking-tight">
              <Folder className="text-slate-900 w-6 h-6" />
              ZOZIS PANEL
            </div>

            <button
              type="button"
              onClick={() => handleCreateNoteForDay()}
              className={`w-full ${themeConfig.accent} ${themeConfig.hoverAccent} text-slate-900 font-black text-sm py-3 px-4 rounded-2xl border-3 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] hover:-translate-y-0.5 flex items-center justify-center gap-2 mb-6 active:translate-x-0.5 active:translate-y-0.5 transition-all`}
            >
              <Plus className="w-4 h-4 stroke-[3]" />

              {selectedDay
                ? `${DAYS_OF_WEEK.find((d) => d.id === selectedDay)?.name} İçin`
                : "Not Ekle"}
            </button>

            <div className="space-y-2 mb-6">
              <span className="text-[10px] font-black text-slate-800 tracking-wider block mb-1 uppercase">
                GÖRÜNÜMLER
              </span>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("all");
                  setSelectedDay(null);
                }}
                className={`w-full text-left font-black text-xs p-3 rounded-xl border-2 border-slate-900 flex items-center gap-2 transition-all ${
                  activeTab === "all" && !selectedDay
                    ? `${themeConfig.accent} shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]`
                    : "bg-white hover:bg-slate-50"
                }`}
              >
                <ClipboardList className="text-slate-900 w-4 h-4" />
                Tüm Notlar
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("favorites")}
                className={`w-full text-left font-black text-xs p-3 rounded-xl border-2 border-slate-900 flex items-center gap-2 transition-all ${
                  activeTab === "favorites"
                    ? "bg-amber-300 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
                    : "bg-white hover:bg-slate-50"
                }`}
              >
                <Star className="text-slate-900 w-4 h-4" />
                Favoriler
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("archive")}
                className={`w-full text-left font-black text-xs p-3 rounded-xl border-2 border-slate-900 flex items-center gap-2 transition-all ${
                  activeTab === "archive"
                    ? "bg-sky-200 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
                    : "bg-white hover:bg-slate-50"
                }`}
              >
                <Archive className="w-4 h-4" />
                Arşiv
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("trash")}
                className={`w-full text-left font-black text-xs p-3 rounded-xl border-2 border-slate-900 flex items-center gap-2 transition-all ${
                  activeTab === "trash"
                    ? "bg-rose-300 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
                    : "bg-white hover:bg-slate-50"
                }`}
              >
                <Trash2 className="w-4 h-4" />
                Çöp Kutusu
              </button>
            </div>

            <div className="space-y-2 mb-6">
              <span className="text-[10px] font-black text-slate-800 tracking-wider block mb-1 uppercase">
                KLASÖRLER
              </span>

              {/* KLASÖRLER */}
              {categories.map((cat) => (
                <div
                  key={cat}
                  className={`w-full text-left font-black text-xs px-3 py-2.5 rounded-xl border-2 border-slate-900 flex items-center justify-between transition-all ${
                    selectedCategory === cat
                      ? "bg-slate-900 text-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                      : "bg-white text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className="flex-1 text-left"
                  >
                    {cat}
                  </button>

                  {/* SADECE Tümü ve Genel dışındaki klasörlerde silme butonu */}
                  {cat !== "Tümü" && cat !== "Genel" && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteCategory(cat, e)}
                      title={`"${cat}" klasörünü sil`}
                      className="ml-2 p-1 rounded-md bg-rose-200 text-slate-900 border border-slate-900 hover:bg-rose-400 transition-all active:scale-90"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}

              <div className="flex items-center gap-1.5 pt-1">
                <input
                  type="text"
                  value={newCategoryInput}
                  onChange={(e) => setNewCategoryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                  placeholder="Yeni klasör adı..."
                  className="flex-1 min-w-0 px-3 py-2 bg-white border-2 border-slate-900 rounded-xl text-xs font-black outline-none"
                />

                <button
                  type="button"
                  onClick={handleAddCategory}
                  title="Klasör Ekle"
                  className={`shrink-0 p-2 rounded-xl border-2 border-slate-900 ${themeConfig.accent} ${themeConfig.hoverAccent} text-slate-900 transition-all active:scale-95`}
                >
                  <FolderPlus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t-3 border-slate-900 space-y-2">
            <button
              type="button"
              onClick={handleExportAllTXT}
              title="Tüm notlarınızı TXT yedek dosyası olarak indirir"
              className="w-full bg-white hover:bg-slate-100 text-slate-900 font-black text-xs py-2 px-3 rounded-xl border-2 border-slate-900 flex items-center justify-center gap-2 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              Verileri İndir (.TXT)
            </button>

            <label
              title="Daha önce indirdiğiniz metin yedeğini geri yükleyin"
              className="w-full bg-white hover:bg-slate-100 text-slate-900 font-black text-xs py-2 px-3 rounded-xl border-2 border-slate-900 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Yedek Yükle
              <input
                type="file"
                accept=".txt,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="notes-content flex-1 min-w-0 p-6 flex flex-col justify-between">
          {activeNote ? (
              <div className={`notes-editor ${isEditorExpanded ? "fixed inset-4 z-[60]" : ""} bg-white p-6 rounded-2xl border-3 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] flex-1 flex flex-col`}>
              <div className="flex items-center justify-between mb-4 pb-4 border-b-3 border-slate-900 gap-4">
                {isEditing ? (
                  <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      placeholder="Not Başlığı..."
                      className="font-black text-xl text-slate-900 w-full outline-none border-b-2 border-slate-900 pb-1"
                    />

                    <select
                      value={categoryInput}
                      onChange={(e) => setCategoryInput(e.target.value)}
                      title="Notun kaydedileceği klasör"
                      className="shrink-0 bg-white border-2 border-slate-900 rounded-xl px-3 py-2 text-xs font-black outline-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                    >
                      {categories
                        .filter((c) => c !== "Tümü")
                        .map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                    </select>
                    <input
                      type="datetime-local"
                      value={reminderInput}
                      onChange={(event) => {
                        setReminderInput(event.target.value);
                        if (event.target.value && "Notification" in window && Notification.permission === "default") {
                          Notification.requestPermission();
                        }
                      }}
                      title="Hatırlatıcı zamanı"
                      className="shrink-0 bg-white border-2 border-slate-900 rounded-xl px-3 py-2 text-xs font-black outline-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                    />
                  </div>
                ) : (
                  <h2 className="font-black text-2xl text-slate-900">
                    {activeNote.title}
                  </h2>
                )}

                <div className="flex items-center gap-2">
                  {isEditing ? (
                    <button
                      type="button"
                      onClick={handleSaveNote}
                      title="Değişiklikleri Kaydet (Ctrl+S)"
                      className={`${themeConfig.accent} ${themeConfig.hoverAccent} text-slate-900 font-black text-xs px-4 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] flex items-center gap-1.5 transition-colors`}
                    >
                      <Save className="w-4 h-4" />
                      Kaydet
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(true);
                        setIsEditorExpanded(true);
                      }}
                      title="Notu Düzenle"
                      className="bg-amber-300 text-slate-900 font-black text-xs px-4 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] flex items-center gap-1.5 hover:bg-amber-400 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                      Düzenle
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsEditorExpanded((value) => !value)}
                    title={isEditorExpanded ? "Editörü küçült" : "Editörü büyüt"}
                    className="bg-sky-200 text-slate-900 font-black text-xs px-3 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-sky-300 transition-colors"
                  >
                    {isEditorExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={handleExportTextFile}
                    className="bg-sky-200 text-slate-900 font-black text-xs px-3 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-sky-300 transition-colors"
                    title="Sadece Bu Notu .txt İndir"
                  >
                    <FileText className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleExportWord}
                    className="bg-indigo-200 text-slate-900 font-black text-xs px-3 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-indigo-300 transition-colors"
                    title="Word olarak indir"
                  >
                    Word
                  </button>
                  <button
                    type="button"
                    onClick={handleShareNote}
                    className="bg-emerald-200 text-slate-900 font-black text-xs px-3 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-emerald-300 transition-colors"
                    title="Not bağlantısını kopyala"
                  >
                    Paylaş
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintNote}
                    className="bg-slate-200 text-slate-900 font-black text-xs px-3 py-2 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-300 transition-colors"
                    title="PDF olarak kaydet veya yazdır"
                  >
                    PDF / Yazdır
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveNote(null)}
                    title="Pencereyi Kapat (Esc)"
                    className="bg-slate-100 text-slate-900 font-black text-xs p-2 rounded-xl border-2 border-slate-900 hover:bg-slate-200 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="sticky top-0 z-20 flex items-center gap-1 mb-4 p-1.5 bg-slate-50 border-2 border-slate-900 rounded-2xl shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] overflow-x-auto">
                  {toolbarGroups.map((group, groupIdx) => (
                    <div
                      key={group.group}
                      className="flex items-center gap-0.5"
                    >
                      {groupIdx > 0 && (
                        <div className="h-5 w-[1.5px] bg-slate-300 mx-1 rounded-full shrink-0" />
                      )}

                      {group.items.map((tool, toolIdx) => (
                        <button
                          key={toolIdx}
                          type="button"
                          onClick={tool.action}
                          title={tool.label}
                          className="p-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 active:bg-slate-300 rounded-lg transition-all active:scale-95 shrink-0"
                        >
                          {tool.icon}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              <div
                className="flex-1 min-h-[300px]"
                onDrop={handleDropImage}
                onDragOver={handleDragOver}
              >
                {isEditing ? (
                  <div
                    ref={editorRef}
                    contentEditable
                    onInput={handleEditorInput}
                    className="w-full h-full p-4 border-2 border-slate-900 rounded-xl outline-none focus:ring-2 focus:ring-amber-400 overflow-y-auto min-h-[250px]"
                  />
                ) : (
                  <div
                    className="prose max-w-none text-slate-800 font-medium"
                    dangerouslySetInnerHTML={{
                      __html: activeNote.content,
                    }}
                  />
                )}
              </div>

              <div className="mt-4 pt-4 border-t-2 border-slate-900 flex flex-wrap items-center justify-between gap-2 text-xs font-black">
                <div className="flex items-center gap-4 text-slate-700">
                  <span>Kategori: {activeNote.category}</span>

                  <span className="bg-amber-200 px-2 py-0.5 rounded border border-slate-900">
                    Sözcük:{" "}
                    {getWordCount(
                      isEditing ? contentInput : activeNote.content,
                    )}
                  </span>

                  <span className="bg-sky-200 px-2 py-0.5 rounded border border-slate-900">
                    Karakter:{" "}
                    {getCharCount(
                      isEditing ? contentInput : activeNote.content,
                    )}
                  </span>
                </div>

                <div className="flex gap-1">
                  {activeNote.tags?.map((t, idx) => (
                    <span
                      key={idx}
                      className="bg-slate-200 px-2 py-0.5 rounded border border-slate-900 text-[10px]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-900" />

                  <input
                    type="text"
                    placeholder="Not ara veya #etiket..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-white border-2 border-slate-900 rounded-xl text-xs font-black outline-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                  />
                </div>

                <div className="flex w-full gap-2 sm:w-auto">
                  <input
                    type="url"
                    value={sharedLinkInput}
                    onChange={(event) => setSharedLinkInput(event.target.value)}
                    onKeyDown={(event) => event.key === "Enter" && openSharedLink()}
                    placeholder="Paylaşım linki yapıştır..."
                    className="min-w-0 flex-1 rounded-xl border-2 border-slate-900 bg-white px-3 py-2.5 text-xs font-bold outline-none shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] sm:w-52"
                  />
                  <button type="button" onClick={openSharedLink} className="rounded-xl border-2 border-slate-900 bg-emerald-300 px-3 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                    Aç
                  </button>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-white border-2 border-slate-900 rounded-xl px-3 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] outline-none"
                  >
                    <option value="newest">En Yeni</option>
                    <option value="oldest">En Eski</option>
                    <option value="title">A-Z Başlık</option>
                  </select>

                  <div className="flex border-2 border-slate-900 rounded-xl bg-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setViewMode("grid")}
                      title="Izgara Görünümü"
                      className={`p-2 ${
                        viewMode === "grid" ? themeConfig.accent : "bg-white"
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewMode("list")}
                      title="Liste Görünümü"
                      className={`p-2 border-l-2 border-slate-900 ${
                        viewMode === "list" ? themeConfig.accent : "bg-white"
                      }`}
                    >
                      <ListFilter className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("canvas")}
                      title="Tuval görünümü"
                      className={`p-2 border-l-2 border-slate-900 ${viewMode === "canvas" ? themeConfig.accent : "bg-white"}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {viewMode === "canvas" ? (
                  <div>
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <button type="button" onClick={() => { setConnectionMode((value) => !value); setRemoveConnectionMode(false); setConnectionStart(null); }} className={`rounded-xl border-2 border-slate-900 px-3 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] ${connectionMode ? "bg-blue-300" : "bg-white"}`}>
                        {connectionMode ? "Bağlantı seçiliyor..." : "Bağlantı ekle"}
                      </button>
                      <button type="button" onClick={() => { setRemoveConnectionMode((value) => !value); setConnectionMode(false); setConnectionStart(null); }} className={`rounded-xl border-2 border-slate-900 px-3 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] ${removeConnectionMode ? "bg-rose-300" : "bg-white"}`}>
                        {removeConnectionMode ? "Bağlantı seçiliyor..." : "Bağlantıyı kaldır"}
                      </button>
                      <button type="button" onClick={groupSelectedCanvasNotes} className="rounded-xl border-2 border-slate-900 bg-amber-300 px-3 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                        Grup oluştur ({selectedCanvasIds.length})
                      </button>
                      <button type="button" onClick={removeSelectedCanvasGroup} className="rounded-xl border-2 border-slate-900 bg-rose-200 px-3 py-2 text-xs font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                        Grubu kaldır
                      </button>
                      <span className="text-[11px] font-bold text-slate-600">Bağlantı için modu açıp iki nota tıkla. Grup için kartları seç.</span>
                    </div>
                  <div
                    ref={canvasRef}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={handleCanvasDrop}
                    className="relative min-h-[620px] overflow-hidden rounded-2xl border-3 border-dashed border-slate-900 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:22px_22px]"
                  >
                    {[...new Set(filteredNotes.map((note) => note.canvasGroup).filter(Boolean))].map((groupId) => {
                      const bounds = getGroupBounds(groupId);
                      return <div key={groupId} className="pointer-events-none absolute z-0 rounded-3xl border-4 border-dashed border-emerald-500 bg-emerald-100/20" style={{ left: bounds.left, top: bounds.top, width: bounds.width, height: bounds.height }}><span className="absolute -top-7 left-2 rounded-lg border-2 border-emerald-600 bg-emerald-200 px-2 py-1 text-[10px] font-black text-emerald-950">Grup</span></div>;
                    })}
                    <svg className="pointer-events-none absolute inset-0 z-0 h-full w-full">
                      {canvasConnections.map((connection, index) => {
                        const fromNote = filteredNotes.find((note) => note.id === connection.from);
                        const toNote = filteredNotes.find((note) => note.id === connection.to);
                        const from = fromNote ? getCanvasPosition(fromNote, filteredNotes.indexOf(fromNote)) : null;
                        const to = toNote ? getCanvasPosition(toNote, filteredNotes.indexOf(toNote)) : null;
                        if (!from || !to) return null;
                        return <line key={index} x1={from.x + 112} y1={from.y + 70} x2={to.x + 112} y2={to.y + 70} stroke="#0f172a" strokeWidth="3" markerEnd="url(#arrow)" />;
                      })}
                      <defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#0f172a" /></marker></defs>
                    </svg>
                    {filteredNotes.map(renderCanvasNote)}
                    {filteredNotes.length === 0 && <p className="p-8 text-center text-sm font-black">Tuvale bir not ekleyerek başla.</p>}
                  </div>
                  </div>
                ) : (
                <>
                {pinnedNotes.length > 0 && (
                  <div className="mb-6">
                    <span className="text-xs font-black uppercase text-slate-800 tracking-wider mb-3 block">
                      📌 Sabitlenmiş Notlar
                    </span>

                    <div
                      className={
                        viewMode === "grid"
                          ? `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${cardDensity === "compact" ? "gap-2" : "gap-4"}`
                          : "flex flex-col gap-3"
                      }
                    >
                      {pinnedNotes.map(renderNoteCard)}
                    </div>
                  </div>
                )}

                {unpinnedNotes.length > 0 && (
                  <div>
                    {pinnedNotes.length > 0 && (
                      <span className="text-xs font-black uppercase text-slate-800 tracking-wider mb-3 block">
                        📋 Diğer Notlar
                      </span>
                    )}

                    <div
                      className={
                        viewMode === "grid"
                          ? `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${cardDensity === "compact" ? "gap-2" : "gap-4"}`
                          : "flex flex-col gap-3"
                      }
                    >
                      {unpinnedNotes.map(renderNoteCard)}
                    </div>
                  </div>
                )}

                {filteredNotes.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-64 border-3 border-dashed border-slate-900 rounded-2xl bg-white/50 p-6 text-center">
                    <Sparkles className="w-8 h-8 text-slate-900 mb-2" />

                    <p className="font-black text-sm text-slate-900">
                      Hiç not bulunamadı!
                    </p>

                    <p className="text-xs font-semibold text-slate-600 mt-1">
                      Aramayı değiştirmeyi veya yeni bir not eklemeyi deneyin.
                    </p>
                  </div>
                )}
                </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
