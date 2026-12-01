import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Flag,
  ListTodo,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../services/firebase";

const CATEGORIES = ["Kişisel", "İş", "Ders", "Sağlık", "Diğer"];
const PRIORITIES = ["Düşük", "Orta", "Yüksek"];
const VIEWS = [
  { id: "day", label: "Gün" },
  { id: "week", label: "Hafta" },
  { id: "month", label: "Ay" },
  { id: "all", label: "Tüm planlar" },
  { id: "completed", label: "Tamamlanan" },
];

const toDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const fromDateKey = (dateKey) => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const shiftDate = (date, amount) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);

const startOfWeek = (date) => {
  const mondayOffset = (date.getDay() + 6) % 7;
  return shiftDate(date, -mondayOffset);
};

const formatDate = (date, options) =>
  new Intl.DateTimeFormat("tr-TR", options).format(date);

const readLocalTasks = (storageKey) => {
  try {
    const saved = localStorage.getItem(storageKey);
    const tasks = saved ? JSON.parse(saved) : [];
    return Array.isArray(tasks) ? tasks : [];
  } catch (error) {
    console.error("Planlar yerel depolamadan okunamadı:", error);
    return [];
  }
};

const createEmptyTask = () => ({
  id: "",
  title: "",
  details: "",
  date: toDateKey(new Date()),
  time: "",
  category: CATEGORIES[0],
  priority: "Orta",
});

const Planner = () => {
  const userId = auth.currentUser?.uid || auth.currentUser?.email || "guest";
  const storageKey = `zozis_planner_${userId}`;
  const todayKey = toDateKey(new Date());
  const [tasks, setTasks] = useState(() => readLocalTasks(storageKey));
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [activeView, setActiveView] = useState("day");
  const [categoryFilter, setCategoryFilter] = useState("Tümü");
  const [search, setSearch] = useState("");
  const [taskForm, setTaskForm] = useState(createEmptyTask);
  const [showForm, setShowForm] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [syncError, setSyncError] = useState("");
  const [saveState, setSaveState] = useState("saving");

  const selectedDateValue = useMemo(
    () => fromDateKey(selectedDate),
    [selectedDate],
  );
  const weekStart = useMemo(
    () => startOfWeek(selectedDateValue),
    [selectedDateValue],
  );
  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, index) => shiftDate(weekStart, index)),
    [weekStart],
  );
  const monthDates = useMemo(() => {
    const firstOfMonth = new Date(
      selectedDateValue.getFullYear(),
      selectedDateValue.getMonth(),
      1,
    );
    const calendarStart = startOfWeek(firstOfMonth);
    return Array.from({ length: 42 }, (_, index) =>
      shiftDate(calendarStart, index),
    );
  }, [selectedDateValue]);
  const activeTasks = tasks.filter((task) => !task.completed);
  const completedTasks = tasks.filter((task) => task.completed);
  const overdueTasks = activeTasks.filter((task) => task.date < todayKey);

  useEffect(() => {
    let cancelled = false;

    const loadTasks = async () => {
      try {
        const snapshot = await getDoc(doc(db, "users", userId, "app", "planner"));
        if (cancelled) return;
        const cloudTasks = snapshot.exists() ? snapshot.data().tasks : null;
        if (Array.isArray(cloudTasks)) setTasks(cloudTasks);
      } catch (error) {
        console.error("Planlar buluttan yüklenemedi:", error);
        if (!cancelled) {
          setSyncError("Bulut planları yüklenemedi. Yerel kayıtların kullanılacak.");
        }
      } finally {
        if (!cancelled) setCloudReady(true);
      }
    };

    loadTasks();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    if (!cloudReady) return undefined;

    let localSaveError = "";
    try {
      localStorage.setItem(storageKey, JSON.stringify(tasks));
    } catch (error) {
      console.error("Planlar yerel depolamaya kaydedilemedi:", error);
      localSaveError = "Planlar bu cihazda kaydedilemedi.";
    }

    const timeout = window.setTimeout(async () => {
      setSaveState("saving");
      try {
        await setDoc(doc(db, "users", userId, "app", "planner"), { tasks }, { merge: true });
        setSaveState(localSaveError ? "error" : "saved");
        setSyncError(localSaveError);
      } catch (error) {
        console.error("Planlar buluta kaydedilemedi:", error);
        setSaveState("error");
        setSyncError(localSaveError || "Planlar buluta kaydedilemedi; internet bağlantını kontrol et.");
      }
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [cloudReady, storageKey, tasks, userId]);

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("tr-TR");
    return tasks
      .filter((task) => {
        if (activeView === "completed" && !task.completed) return false;
        if (activeView !== "completed" && task.completed) return false;
        if (activeView === "day" && task.date !== selectedDate) return false;
        if (
          activeView === "week" &&
          (task.date < toDateKey(weekStart) ||
            task.date > toDateKey(shiftDate(weekStart, 6)))
        ) {
          return false;
        }
        if (activeView === "month" && task.date.slice(0, 7) !== selectedDate.slice(0, 7)) {
          return false;
        }
        if (categoryFilter !== "Tümü" && task.category !== categoryFilter) return false;
        if (
          query &&
          !`${task.title} ${task.details} ${task.category}`
            .toLocaleLowerCase("tr-TR")
            .includes(query)
        ) {
          return false;
        }
        return true;
      })
      .sort((first, second) =>
        `${first.date} ${first.time || "23:59"}`.localeCompare(
          `${second.date} ${second.time || "23:59"}`,
        ),
      );
  }, [activeView, categoryFilter, search, selectedDate, tasks, weekStart]);
  const displayedTasks = activeView === "month"
    ? visibleTasks.filter((task) => task.date === selectedDate)
    : visibleTasks;

  const moveCalendar = (amount) => {
    setSelectedDate(
      toDateKey(
        activeView === "month"
          ? new Date(
              selectedDateValue.getFullYear(),
              selectedDateValue.getMonth() + amount,
              1,
            )
          : shiftDate(selectedDateValue, amount * 7),
      ),
    );
  };

  const openNewTask = () => {
    setTaskForm(createEmptyTask());
    setShowForm(true);
  };

  const openEditTask = (task) => {
    setTaskForm({ ...task });
    setShowForm(true);
  };

  const saveTask = (event) => {
    event.preventDefault();
    const title = taskForm.title.trim();
    if (!title) return;

    if (taskForm.id) {
      setTasks((current) =>
        current.map((task) =>
          task.id === taskForm.id ? { ...task, ...taskForm, title } : task,
        ),
      );
    } else {
      const newTask = {
        ...taskForm,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTasks((current) => [...current, newTask]);
      setSelectedDate(newTask.date);
      setActiveView("day");
    }

    setShowForm(false);
    setTaskForm(createEmptyTask());
  };

  const toggleTask = (taskId) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const deleteTask = (taskId) => {
    setTasks((current) => current.filter((task) => task.id !== taskId));
  };

  const dayTaskCount = (dateKey) =>
    tasks.filter((task) => task.date === dateKey && !task.completed).length;

  const saveLabel = {
    saving: "Kaydediliyor...",
    saved: "Buluta kaydedildi",
    error: "Kayıt sorunu",
  }[saveState];

  return (
    <main
      className="min-h-[calc(100vh-90px)] px-4 py-7 text-slate-900 md:px-8 md:py-10"
      style={{ backgroundColor: "var(--zozis-theme-main, #a3e6cd)" }}
    >
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-black text-slate-700">
              <CalendarDays className="h-4 w-4" />
              PLANLAMA ALANI
            </div>
            <h1 className="text-3xl font-black tracking-tight md:text-4xl">Planlayıcım</h1>
            <p className="mt-2 text-sm font-semibold text-slate-700">
              Gününü düzenle, önceliklerini belirle ve ilerlemeni takip et.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-700" role="status">
              {saveLabel}
            </span>
            <button
              type="button"
              onClick={openNewTask}
              className="theme-accent-button flex items-center gap-2 rounded-xl border-2 border-slate-900 px-4 py-2.5 text-sm font-black shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
            >
              <Plus className="h-4 w-4" />
              Yeni plan
            </button>
          </div>
        </header>

        {syncError && (
          <p
            role="alert"
            className="mb-5 rounded-xl border-2 border-amber-800 bg-amber-100 px-4 py-3 text-sm font-bold text-amber-950"
          >
            {syncError}
          </p>
        )}

        <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { label: "Açık plan", value: activeTasks.length, icon: ListTodo },
            { label: "Tamamlandı", value: completedTasks.length, icon: Check },
            { label: "Geciken", value: overdueTasks.length, icon: Flag },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex items-center gap-4 rounded-2xl border-2 border-slate-900 bg-white p-4 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: "var(--zozis-theme-header)" }}>
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-2xl font-black leading-none">{value}</p>
                <p className="mt-1 text-xs font-bold text-slate-600">{label}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-3xl border-4 border-slate-900 bg-white shadow-[7px_7px_0px_0px_rgba(15,23,42,1)]">
          <div className="border-b-2 border-slate-900/15 p-4 md:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Plan görünümleri">
                {VIEWS.map((view) => (
                  <button
                    key={view.id}
                    type="button"
                    role="tab"
                    aria-selected={activeView === view.id}
                    onClick={() => setActiveView(view.id)}
                    className={`rounded-xl border-2 px-3 py-2 text-xs font-black transition-colors ${
                      activeView === view.id
                        ? "border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                    style={activeView === view.id ? { backgroundColor: "var(--zozis-theme-header)" } : undefined}
                  >
                    {view.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => moveCalendar(-1)}
                  className="rounded-lg border-2 border-slate-900 bg-white p-2 hover:bg-slate-100"
                  aria-label={activeView === "month" ? "Önceki ay" : "Önceki hafta"}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-32 text-center text-xs font-black capitalize">
                  {formatDate(
                    activeView === "month" ? selectedDateValue : weekStart,
                    { month: "long", year: "numeric" },
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => moveCalendar(1)}
                  className="rounded-lg border-2 border-slate-900 bg-white p-2 hover:bg-slate-100"
                  aria-label={activeView === "month" ? "Sonraki ay" : "Sonraki hafta"}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDate(todayKey)}
                  className="rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-xs font-black hover:bg-slate-100"
                >
                  Bugün
                </button>
              </div>
            </div>

            {activeView === "month" ? (
              <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {weekDates.map((date) => (
                  <div
                    key={formatDate(date, { weekday: "long" })}
                    className="pb-1 text-center text-[9px] font-black uppercase text-slate-600 sm:text-xs"
                  >
                    {formatDate(date, { weekday: "short" })}
                  </div>
                ))}
                {monthDates.map((date) => {
                  const dateKey = toDateKey(date);
                  const selected = dateKey === selectedDate;
                  const inCurrentMonth = date.getMonth() === selectedDateValue.getMonth();
                  const dateTasks = visibleTasks.filter((task) => task.date === dateKey);
                  return (
                    <button
                      key={dateKey}
                      type="button"
                      onClick={() => setSelectedDate(dateKey)}
                      aria-pressed={selected}
                      aria-label={`Tarih seç: ${formatDate(date, {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}${dateTasks.length ? `, ${dateTasks.length} plan` : ""}`}
                      className={`min-h-20 min-w-0 rounded-lg border p-1 text-left transition-colors sm:min-h-28 sm:rounded-xl sm:p-2 ${
                        selected
                          ? "border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                          : "border-slate-200 hover:border-slate-400"
                      } ${inCurrentMonth ? "bg-white" : "bg-slate-50 text-slate-400"}`}
                      style={selected ? { backgroundColor: "var(--zozis-theme-accent)" } : undefined}
                    >
                      <span className="flex items-center justify-between gap-1">
                        <span className={`text-xs font-black sm:text-sm ${!inCurrentMonth ? "text-slate-400" : ""}`}>
                          {date.getDate()}
                        </span>
                        {dateTasks.length > 0 && (
                          <span className="rounded-full bg-slate-900 px-1.5 text-[9px] font-black text-white sm:hidden">
                            {dateTasks.length}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 hidden space-y-1 sm:block">
                        {dateTasks.slice(0, 2).map((task) => (
                          <span
                            key={task.id}
                            title={`${task.time ? `${task.time} ` : ""}${task.title}`}
                            className={`block truncate rounded px-1 py-0.5 text-left text-[10px] font-bold ${
                              task.priority === "Yüksek"
                                ? "bg-rose-100 text-rose-800"
                                : task.priority === "Düşük"
                                  ? "bg-slate-100 text-slate-700"
                                  : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {task.time && `${task.time} `}
                            {task.title}
                          </span>
                        ))}
                        {dateTasks.length > 2 && (
                          <span className="block text-[10px] font-bold text-slate-600">
                            +{dateTasks.length - 2} plan
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-7 gap-2">
                {weekDates.map((date) => {
                  const dateKey = toDateKey(date);
                  const selected = dateKey === selectedDate;
                  return (
                    <button
                      key={dateKey}
                      type="button"
                      onClick={() => setSelectedDate(dateKey)}
                      aria-pressed={selected}
                      className={`min-w-0 rounded-xl border-2 px-1 py-2 text-center transition-colors sm:px-3 ${
                        selected ? "border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]" : "border-transparent hover:border-slate-300"
                      }`}
                      style={selected ? { backgroundColor: "var(--zozis-theme-accent)" } : undefined}
                    >
                      <span className="block text-[10px] font-black uppercase text-slate-700 sm:text-xs">
                        {formatDate(date, { weekday: "short" })}
                      </span>
                      <span className="my-1 block text-base font-black sm:text-lg">
                        {date.getDate()}
                      </span>
                      <span className="mx-auto block h-1.5 w-1.5 rounded-full bg-slate-900" style={{ opacity: dayTaskCount(dateKey) ? 1 : 0 }} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 border-b-2 border-slate-900/15 bg-slate-50/70 p-4 md:flex-row md:items-center md:justify-between md:px-6">
            <h2 className="text-lg font-black">
              {activeView === "day"
                ? formatDate(selectedDateValue, { weekday: "long", day: "numeric", month: "long" })
                : activeView === "week"
                  ? "Haftalık plan"
                  : activeView === "month"
                    ? `Seçili gün: ${formatDate(selectedDateValue, { weekday: "long", day: "numeric", month: "long" })}`
                  : activeView === "completed"
                    ? "Tamamlanan planlar"
                    : "Tüm planlar"}
            </h2>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Planlarda ara"
                  className="w-full rounded-xl border-2 border-slate-900 bg-white py-2 pl-9 pr-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-slate-300 sm:w-52"
                />
              </label>
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                aria-label="Kategoriye göre filtrele"
                className="rounded-xl border-2 border-slate-900 bg-white px-3 py-2 text-sm font-bold"
              >
                <option value="Tümü">Tüm kategoriler</option>
                {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
              </select>
            </div>
          </div>

          {showForm && (
            <form onSubmit={saveTask} className="border-b-2 border-slate-900/15 p-4 md:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-black">{taskForm.id ? "Planı düzenle" : "Yeni plan oluştur"}</h3>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg p-2 hover:bg-slate-100"
                  aria-label="Formu kapat"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-black sm:col-span-2">
                  Plan başlığı
                  <input
                    autoFocus
                    required
                    maxLength={120}
                    value={taskForm.title}
                    onChange={(event) => setTaskForm((form) => ({ ...form, title: event.target.value }))}
                    placeholder="Örn. Sunum taslağını hazırla"
                    className="mt-1.5 w-full rounded-xl border-2 border-slate-900 px-3 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-slate-300"
                  />
                </label>
                <label className="text-xs font-black sm:col-span-2">
                  Açıklama
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={taskForm.details}
                    onChange={(event) => setTaskForm((form) => ({ ...form, details: event.target.value }))}
                    placeholder="Planınla ilgili not ekle..."
                    className="mt-1.5 w-full resize-y rounded-xl border-2 border-slate-900 px-3 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-slate-300"
                  />
                </label>
                <label className="text-xs font-black">
                  Tarih
                  <input
                    type="date"
                    required
                    value={taskForm.date}
                    onChange={(event) => setTaskForm((form) => ({ ...form, date: event.target.value }))}
                    className="mt-1.5 w-full rounded-xl border-2 border-slate-900 bg-white px-3 py-2.5 text-sm font-semibold"
                  />
                </label>
                <label className="text-xs font-black">
                  Saat <span className="font-semibold text-slate-500">(isteğe bağlı)</span>
                  <input
                    type="time"
                    value={taskForm.time}
                    onChange={(event) => setTaskForm((form) => ({ ...form, time: event.target.value }))}
                    className="mt-1.5 w-full rounded-xl border-2 border-slate-900 bg-white px-3 py-2.5 text-sm font-semibold"
                  />
                </label>
                <label className="text-xs font-black">
                  Kategori
                  <select
                    value={taskForm.category}
                    onChange={(event) => setTaskForm((form) => ({ ...form, category: event.target.value }))}
                    className="mt-1.5 w-full rounded-xl border-2 border-slate-900 bg-white px-3 py-2.5 text-sm font-semibold"
                  >
                    {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                  </select>
                </label>
                <label className="text-xs font-black">
                  Öncelik
                  <select
                    value={taskForm.priority}
                    onChange={(event) => setTaskForm((form) => ({ ...form, priority: event.target.value }))}
                    className="mt-1.5 w-full rounded-xl border-2 border-slate-900 bg-white px-3 py-2.5 text-sm font-semibold"
                  >
                    {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
                  </select>
                </label>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border-2 border-slate-900 bg-white px-4 py-2 text-sm font-black"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="theme-accent-button rounded-xl border-2 border-slate-900 px-4 py-2 text-sm font-black shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
                >
                  {taskForm.id ? "Değişiklikleri kaydet" : "Planı ekle"}
                </button>
              </div>
            </form>
          )}

          <div className="divide-y-2 divide-slate-100">
            {displayedTasks.map((task) => {
              const isOverdue = !task.completed && task.date < todayKey;
              const priorityColor = task.priority === "Yüksek"
                ? "bg-rose-100 text-rose-800"
                : task.priority === "Düşük"
                  ? "bg-slate-100 text-slate-700"
                  : "bg-amber-100 text-amber-900";
              return (
                <article key={task.id} className="flex gap-3 p-4 transition-colors hover:bg-slate-50 md:gap-4 md:px-6">
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.completed ? `Tamamlanmadı olarak işaretle: ${task.title}` : `Tamamlandı olarak işaretle: ${task.title}`}
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 border-slate-900 ${
                      task.completed ? "bg-emerald-300" : "bg-white hover:bg-slate-100"
                    }`}
                  >
                    {task.completed && <Check className="h-4 w-4" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className={`font-black ${task.completed ? "text-slate-400 line-through" : ""}`}>
                        {task.title}
                      </h3>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${priorityColor}`}>
                        {task.priority}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-black text-slate-700">
                        {task.category}
                      </span>
                    </div>
                    {task.details && (
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm font-medium text-slate-600">
                        {task.details}
                      </p>
                    )}
                    <div className={`mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold ${isOverdue ? "text-rose-700" : "text-slate-500"}`}>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(fromDateKey(task.date), { day: "numeric", month: "short" })}
                        {isOverdue && " · Gecikti"}
                      </span>
                      {task.time && (
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="h-3.5 w-3.5" />
                          {task.time}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-start gap-1">
                    <button
                      type="button"
                      onClick={() => openEditTask(task)}
                      aria-label={`Düzenle: ${task.title}`}
                      className="rounded-lg p-2 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label={`Sil: ${task.title}`}
                      className="rounded-lg p-2 text-slate-600 hover:bg-rose-100 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
            {displayedTasks.length === 0 && (
              <div className="px-6 py-14 text-center">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: "var(--zozis-theme-header)" }}>
                  <CalendarDays className="h-7 w-7" />
                </div>
                <p className="font-black">Burada henüz plan yok</p>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  Yeni plan ekleyerek gününü düzenlemeye başla.
                </p>
                {!showForm && (
                  <button
                    type="button"
                    onClick={openNewTask}
                    className="theme-accent-button mt-4 inline-flex items-center gap-2 rounded-xl border-2 border-slate-900 px-4 py-2 text-sm font-black"
                  >
                    <Plus className="h-4 w-4" />
                    Plan oluştur
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

export default Planner;
