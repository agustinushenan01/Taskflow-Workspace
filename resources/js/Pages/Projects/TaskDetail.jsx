import { useEffect, useRef, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import ProfileDropdown from "@/Components/ProfileDropdown";
import {
    AlignLeft,
    AtSign,
    Bookmark,
    Calendar,
    Check,
    ChevronDown,
    Code2,
    Download,
    FileText,
    LayoutGrid,
    ListChecks,
    MessageSquare,
    MoreHorizontal,
    Paperclip,
    Plus,
    Search,
    Send,
    Share2,
    Trash2,
    Upload,
    X,
} from "lucide-react";

export default function TaskDetail({
    project = null,
    task = null,
    subtasks = [],
    comments = [],
    attachments = [],
    currentUser = null,
}) {
    const { props } = usePage();
    const user = currentUser || props?.auth?.user || { name: "Pengguna" };

    const [subtaskInput, setSubtaskInput] = useState("");
    const [showSubtaskForm, setShowSubtaskForm] = useState(false);
    const [savingSubtask, setSavingSubtask] = useState(false);

    const [commentBody, setCommentBody] = useState("");
    const [sendingComment, setSendingComment] = useState(false);

    const [uploadingFile, setUploadingFile] = useState(false);
    const [savedBookmark, setSavedBookmark] = useState(false);
    const [copiedLink, setCopiedLink] = useState(false);
    const [feedback, setFeedback] = useState("");

    const fileInputRef = useRef(null);
    const commentTextareaRef = useRef(null);

    useEffect(() => {
        if (!feedback) return;
        const timer = setTimeout(() => setFeedback(""), 3000);
        return () => clearTimeout(timer);
    }, [feedback]);

    if (!project || !task) {
        return null;
    }

    const totalSubtasks = Array.isArray(subtasks) ? subtasks.length : 0;
    const doneSubtasks = Array.isArray(subtasks)
        ? subtasks.filter((s) => Boolean(s.is_completed)).length
        : 0;
    const subtaskPercent =
        totalSubtasks > 0
            ? Math.round((doneSubtasks / totalSubtasks) * 100)
            : 0;

    const assignees = Array.isArray(task.assignees) ? task.assignees : [];
    const availableMembers = Array.isArray(project.members)
        ? project.members
        : [];
    const unassignedMembers = availableMembers.filter(
        (m) => !assignees.some((a) => a.initials === m.initials),
    );

    const handleColumnChange = (nextColumn) => {
        router.patch(
            `/projects/${project.id}/tasks/${task.id}/column`,
            { column: nextColumn },
            { preserveScroll: true },
        );
    };

    const handleAddSubtask = (e) => {
        e.preventDefault();
        const title = subtaskInput.trim();
        if (!title) return;

        setSavingSubtask(true);
        router.post(
            `/projects/${project.id}/tasks/${task.id}/subtasks`,
            { title },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSubtaskInput("");
                    setShowSubtaskForm(false);
                    setSavingSubtask(false);
                },
                onError: () => setSavingSubtask(false),
            },
        );
    };

    const handleToggleSubtask = (subtaskId) => {
        router.patch(
            `/projects/${project.id}/tasks/${task.id}/subtasks/${subtaskId}`,
            {},
            { preserveScroll: true },
        );
    };

    const handleDestroySubtask = (subtaskId) => {
        router.delete(
            `/projects/${project.id}/tasks/${task.id}/subtasks/${subtaskId}`,
            { preserveScroll: true },
        );
    };

    const handleSendComment = (e) => {
        e.preventDefault();
        const body = commentBody.trim();
        if (!body) return;

        setSendingComment(true);
        router.post(
            `/projects/${project.id}/tasks/${task.id}/comments`,
            { body },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCommentBody("");
                    setSendingComment(false);
                },
                onError: () => setSendingComment(false),
            },
        );
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files?.[0];
        if (!selectedFile) return;

        setUploadingFile(true);
        router.post(
            `/projects/${project.id}/tasks/${task.id}/attachments`,
            { file: selectedFile },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setUploadingFile(false);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                    setFeedback(
                        `File "${selectedFile.name}" berhasil diunggah.`,
                    );
                },
                onError: (errs) => {
                    setUploadingFile(false);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                    setFeedback(errs?.file || "Gagal mengunggah lampiran.");
                },
            },
        );
    };

    const handleDeleteAttachment = (attachmentId) => {
        router.delete(
            `/projects/${project.id}/tasks/${task.id}/attachments/${attachmentId}`,
            {
                preserveScroll: true,
                onSuccess: () => setFeedback("Lampiran berhasil dihapus."),
            },
        );
    };

    const handleAddAssignee = (memberInitials) => {
        if (!memberInitials) return;
        router.post(
            `/projects/${project.id}/tasks/${task.id}/assignees`,
            { member_initials: memberInitials },
            { preserveScroll: true },
        );
    };

    const handleRemoveAssignee = (member) => {
        const key = member.id != null ? String(member.id) : member.initials;
        router.delete(
            `/projects/${project.id}/tasks/${task.id}/assignees/${encodeURIComponent(key)}`,
            { preserveScroll: true },
        );
    };

    const handleShare = () => {
        navigator.clipboard?.writeText(window.location.href);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
    };

    const insertSnippet = (snippet) => {
        setCommentBody((prev) => (prev ? `${prev} ${snippet}` : snippet));
        commentTextareaRef.current?.focus();
    };

    const statusBadgeStyle =
        task.column === "done"
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : task.column === "todo"
              ? "bg-slate-100 text-slate-700 border-slate-200"
              : "bg-indigo-50/90 text-[#3B30D1] border-indigo-200";

    const priorityBadgeStyle =
        task.priority === "Tinggi"
            ? "bg-rose-50 text-rose-600 border-rose-200"
            : task.priority === "Rendah"
              ? "bg-slate-100 text-slate-600 border-slate-200"
              : "bg-amber-50 text-amber-700 border-amber-200";

    const userWords = (user.name || "ME").trim().split(/\s+/);
    const currentUserInitials =
        userWords.length >= 2
            ? `${userWords[0][0]}${userWords[1][0]}`.toUpperCase()
            : (user.name || "ME").slice(0, 2).toUpperCase();

    return (
        <>
            <Head title={`${task.code} — ${task.title}`} />

            <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
                {/* TOPBAR */}
                <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-6 sm:gap-8">
                            <Link
                                href="/dashboard"
                                className="flex items-center gap-2 font-bold text-base text-slate-900 shrink-0"
                            >
                                <span className="w-7 h-7 rounded-lg bg-[#3B30D1] text-white flex items-center justify-center">
                                    <LayoutGrid className="w-4 h-4" />
                                </span>
                                <span>TaskFlow</span>
                            </Link>

                            <nav className="hidden sm:flex items-center gap-2 text-sm">
                                <Link
                                    href="/dashboard"
                                    className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium transition"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href={`/projects/${project.id}/board`}
                                    className="px-3.5 py-1.5 rounded-lg bg-indigo-50/90 text-[#3B30D1] font-semibold"
                                >
                                    Papan Tugas
                                </Link>
                                <Link
                                    href={`/projects/${project.id}/team`}
                                    className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium transition"
                                >
                                    Tim &amp; Undangan
                                </Link>
                            </nav>
                        </div>

                        <div className="flex items-center gap-2.5 sm:gap-3">
                            <div className="relative hidden md:block w-56">
                                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Cari tugas, tim..."
                                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-[#3B30D1] outline-none transition"
                                />
                            </div>

                            <Link
                                href="/projects/create"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Proyek</span>
                            </Link>

                            <ProfileDropdown />
                        </div>
                    </div>
                </header>

                {/* KONTEN UTAMA */}
                <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 pb-10 space-y-4">
                    {/* BREADCRUMB & AKSI ATAS */}
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2 text-slate-500 flex-wrap">
                            <Link
                                href={`/projects/${project.id}/board`}
                                className="hover:text-slate-900 font-medium"
                            >
                                {project.title}
                            </Link>
                            <span>&gt;</span>
                            <Link
                                href={`/projects/${project.id}/board`}
                                className="hover:text-slate-900"
                            >
                                Papan Tugas
                            </Link>
                            <span>&gt;</span>
                            <span className="font-semibold text-slate-800">
                                {task.code}
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleShare}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition"
                            >
                                {copiedLink ? (
                                    <>
                                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                                        <span>Tersalin</span>
                                    </>
                                ) : (
                                    <>
                                        <Share2 className="w-3.5 h-3.5 text-slate-500" />
                                        <span>Bagikan</span>
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => setSavedBookmark((v) => !v)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
                                    savedBookmark
                                        ? "border-indigo-200 bg-indigo-50 text-[#3B30D1]"
                                        : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                                }`}
                            >
                                <Bookmark className="w-3.5 h-3.5" />
                                <span>
                                    {savedBookmark ? "Tersimpan" : "Simpan"}
                                </span>
                            </button>

                            <Link
                                href={`/projects/${project.id}/board`}
                                aria-label="Kembali ke papan tugas"
                                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500"
                            >
                                <MoreHorizontal className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>

                    {feedback && (
                        <div className="rounded-xl border border-indigo-200 bg-indigo-50/90 px-4 py-2 text-xs text-indigo-900 flex items-center justify-between">
                            <span>{feedback}</span>
                            <button
                                type="button"
                                onClick={() => setFeedback("")}
                                aria-label="Tutup pesan"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}

                    {/* KARTU BESAR DETAIL TUGAS */}
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-[0_2px_10px_rgba(15,23,42,0.02)]">
                        {/* HEADER JUDUL & BADGE STATUS */}
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-6 border-b border-slate-100">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-[#3B30D1] mb-1.5">
                                    {task.category_label}
                                </p>
                                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                                    {task.title}
                                </h1>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap shrink-0">
                                <div className="relative">
                                    <select
                                        aria-label="Status kolom tugas"
                                        value={task.column}
                                        onChange={(e) =>
                                            handleColumnChange(e.target.value)
                                        }
                                        className={`appearance-none pl-3 pr-7 py-1 rounded-lg border text-xs font-semibold outline-none cursor-pointer ${statusBadgeStyle}`}
                                    >
                                        <option value="todo">To Do</option>
                                        <option value="in_progress">
                                            In Progress
                                        </option>
                                        <option value="done">Done</option>
                                    </select>
                                    <ChevronDown className="w-3.5 h-3.5 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 opacity-75" />
                                </div>

                                <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold ${priorityBadgeStyle}`}
                                >
                                    <span>!</span>
                                    <span>{task.priority}</span>
                                </span>

                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-700">
                                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                    <span>{task.due_date_label}</span>
                                </span>
                            </div>
                        </div>

                        {/* LAYOUT 2 KOLOM: KIRI (DESKRIPSI, SUBTUGAS, KOMENTAR) & KANAN (SIDEBAR METADATA) */}
                        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* KOLOM KIRI */}
                            <div className="lg:col-span-8 space-y-6">
                                {/* DESKRIPSI */}
                                <section className="space-y-2">
                                    <h2 className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                                        <AlignLeft className="w-3.5 h-3.5 text-slate-400" />
                                        <span>Deskripsi</span>
                                    </h2>
                                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                        {task.description}
                                    </p>
                                </section>

                                {/* BLOK SUBTUGAS */}
                                <section className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5 space-y-3.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <h2 className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                                            <ListChecks className="w-4 h-4 text-[#3B30D1]" />
                                            <span>Subtugas</span>
                                        </h2>
                                        <span className="text-[11px] text-slate-500">
                                            {doneSubtasks} dari {totalSubtasks}{" "}
                                            selesai ({subtaskPercent}%)
                                        </span>
                                    </div>

                                    <div className="w-full h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-[#3B30D1] transition-all duration-300"
                                            style={{
                                                width: `${subtaskPercent}%`,
                                            }}
                                        />
                                    </div>

                                    {totalSubtasks === 0 ? (
                                        <div className="py-6 text-center text-slate-400">
                                            <ListChecks className="w-5 h-5 mx-auto mb-1.5 opacity-70" />
                                            <p className="text-xs">
                                                Belum ada subtugas
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2 pt-1">
                                            {subtasks.map((st) => (
                                                <div
                                                    key={st.id}
                                                    className="group flex items-center justify-between gap-2 py-1"
                                                >
                                                    <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                                                        <input
                                                            type="checkbox"
                                                            checked={Boolean(
                                                                st.is_completed,
                                                            )}
                                                            onChange={() =>
                                                                handleToggleSubtask(
                                                                    st.id,
                                                                )
                                                            }
                                                            className="w-4 h-4 rounded border-slate-300 text-[#3B30D1] focus:ring-[#3B30D1]"
                                                        />
                                                        <span
                                                            className={`text-xs ${
                                                                st.is_completed
                                                                    ? "line-through text-slate-400"
                                                                    : "text-slate-700 font-medium"
                                                            }`}
                                                        >
                                                            {st.title}
                                                        </span>
                                                    </label>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDestroySubtask(
                                                                st.id,
                                                            )
                                                        }
                                                        aria-label={`Hapus subtugas ${st.title}`}
                                                        className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-400 hover:text-rose-600 transition"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {showSubtaskForm ? (
                                        <form
                                            onSubmit={handleAddSubtask}
                                            className="flex items-center gap-2 pt-1"
                                        >
                                            <input
                                                type="text"
                                                autoFocus
                                                value={subtaskInput}
                                                onChange={(e) =>
                                                    setSubtaskInput(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Nama subtugas baru..."
                                                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:border-[#3B30D1]"
                                            />
                                            <button
                                                type="submit"
                                                disabled={savingSubtask}
                                                className="px-3 py-1.5 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold transition"
                                            >
                                                Simpan
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setShowSubtaskForm(false);
                                                    setSubtaskInput("");
                                                }}
                                                className="px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:text-slate-800"
                                            >
                                                Batal
                                            </button>
                                        </form>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowSubtaskForm(true)
                                            }
                                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B30D1] hover:underline pt-1"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                            <span>Tambah subtugas baru</span>
                                        </button>
                                    )}
                                </section>

                                {/* BLOK CATATAN PROGRES & KOMENTAR */}
                                <section className="space-y-3.5 pt-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <h2 className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                                            <MessageSquare className="w-3.5 h-3.5 text-[#3B30D1]" />
                                            <span>
                                                Catatan Progres &amp; Komentar
                                            </span>
                                        </h2>
                                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                            {comments.length} tanggapan
                                        </span>
                                    </div>

                                    {comments.length === 0 ? (
                                        <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 py-7 px-4 text-center text-slate-400">
                                            <MessageSquare className="w-5 h-5 mx-auto mb-1.5 opacity-70" />
                                            <p className="text-xs">
                                                Belum ada catatan progres atau
                                                komentar
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2.5">
                                            {comments.map((c) => (
                                                <div
                                                    key={c.id}
                                                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 flex items-start gap-3"
                                                >
                                                    <span className="w-7 h-7 rounded-full bg-indigo-100 text-[#3B30D1] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                                        {c.initials}
                                                    </span>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="text-xs font-bold text-slate-900">
                                                                {c.author_name}
                                                            </span>
                                                            <span className="text-[10px] text-slate-400">
                                                                {c.time_label}
                                                            </span>
                                                        </div>
                                                        <p className="mt-1 text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                                                            {c.body}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* FORM INPUT KOMENTAR */}
                                    <form
                                        onSubmit={handleSendComment}
                                        className="flex items-start gap-3 pt-1"
                                    >
                                        <span className="w-7 h-7 rounded-full bg-[#3B30D1] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-1">
                                            {currentUserInitials}
                                        </span>

                                        <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 focus-within:bg-white focus-within:border-[#3B30D1] transition p-3">
                                            <textarea
                                                ref={commentTextareaRef}
                                                rows={3}
                                                value={commentBody}
                                                onChange={(e) =>
                                                    setCommentBody(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Tulis catatan progres atau komentar..."
                                                className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none resize-none"
                                            />

                                            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2 text-slate-400">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            fileInputRef.current?.click()
                                                        }
                                                        aria-label="Lampirkan file"
                                                        className="p-1 rounded hover:text-slate-700"
                                                    >
                                                        <Paperclip className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            insertSnippet("@")
                                                        }
                                                        aria-label="Mention anggota"
                                                        className="p-1 rounded hover:text-slate-700"
                                                    >
                                                        <AtSign className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            insertSnippet(
                                                                "`kode`",
                                                            )
                                                        }
                                                        aria-label="Sisipkan kode"
                                                        className="p-1 rounded hover:text-slate-700"
                                                    >
                                                        <Code2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>

                                                <button
                                                    type="submit"
                                                    disabled={sendingComment}
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] disabled:opacity-60 text-white text-xs font-semibold transition"
                                                >
                                                    <span>
                                                        {sendingComment
                                                            ? "Mengirim..."
                                                            : "Kirim Catatan"}
                                                    </span>
                                                    <Send className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                </section>
                            </div>

                            {/* SIDEBAR KANAN */}
                            <aside className="lg:col-span-4 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 sm:p-5 space-y-5">
                                {/* PROYEK TERKAIT */}
                                <div>
                                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                                        PROYEK TERKAIT
                                    </span>
                                    <div className="flex items-center gap-2.5">
                                        <span className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 text-[#3B30D1] text-xs font-bold flex items-center justify-center shrink-0">
                                            {(project.title || "TF")
                                                .slice(0, 2)
                                                .toUpperCase()}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="text-xs font-bold text-slate-900 truncate">
                                                {project.title}
                                            </div>
                                            <div className="text-[11px] text-slate-400 truncate">
                                                {project.subtitle}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* PENANGGUNG JAWAB */}
                                <div className="pt-4 border-t border-slate-200/70">
                                    <div className="flex items-center justify-between mb-2.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            PENANGGUNG JAWAB
                                        </span>

                                        {unassignedMembers.length > 0 && (
                                            <div className="relative">
                                                <select
                                                    aria-label="Tambah penanggung jawab"
                                                    value=""
                                                    onChange={(e) =>
                                                        handleAddAssignee(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="appearance-none bg-transparent pr-3 text-[11px] font-semibold text-[#3B30D1] cursor-pointer outline-none"
                                                >
                                                    <option value="">
                                                        + Tambah
                                                    </option>
                                                    {unassignedMembers.map(
                                                        (m) => (
                                                            <option
                                                                key={m.initials}
                                                                value={
                                                                    m.initials
                                                                }
                                                            >
                                                                {m.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>
                                        )}
                                    </div>

                                    {assignees.length === 0 ? (
                                        <p className="text-xs text-slate-400">
                                            Belum ada penanggung jawab
                                        </p>
                                    ) : (
                                        <div className="space-y-2.5">
                                            {assignees.map((member, idx) => (
                                                <div
                                                    key={`${member.initials}-${idx}`}
                                                    className="flex items-center justify-between gap-2"
                                                >
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                        <span
                                                            className={`w-7 h-7 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                                                member.color ||
                                                                "bg-indigo-100 text-[#3B30D1]"
                                                            }`}
                                                        >
                                                            {member.initials}
                                                        </span>
                                                        <div className="min-w-0">
                                                            <div className="text-xs font-bold text-slate-900 truncate">
                                                                {member.name}
                                                            </div>
                                                            <div className="text-[10px] text-slate-400 truncate">
                                                                Anggota Tim
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleRemoveAssignee(
                                                                member,
                                                            )
                                                        }
                                                        aria-label={`Hapus ${member.name}`}
                                                        className="text-slate-400 hover:text-rose-600 text-xs px-1"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* LAMPIRAN FILE */}
                                <div className="pt-4 border-t border-slate-200/70">
                                    <div className="flex items-center justify-between mb-2.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            LAMPIRAN ({attachments.length})
                                        </span>

                                        <button
                                            type="button"
                                            disabled={uploadingFile}
                                            onClick={() =>
                                                fileInputRef.current?.click()
                                            }
                                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B30D1] hover:underline"
                                        >
                                            <Upload className="w-3 h-3" />
                                            <span>
                                                {uploadingFile
                                                    ? "Mengunggah..."
                                                    : "Unggah"}
                                            </span>
                                        </button>

                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            onChange={handleFileChange}
                                            className="hidden"
                                        />
                                    </div>

                                    {attachments.length === 0 ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                fileInputRef.current?.click()
                                            }
                                            className="w-full rounded-xl border border-slate-200/90 bg-white hover:border-indigo-300 py-6 px-3 text-center text-slate-400 transition"
                                        >
                                            <Paperclip className="w-4 h-4 mx-auto mb-1.5 opacity-75" />
                                            <p className="text-xs">
                                                Belum ada lampiran
                                            </p>
                                        </button>
                                    ) : (
                                        <div className="space-y-2">
                                            {attachments.map((att) => (
                                                <div
                                                    key={att.id}
                                                    className="rounded-xl border border-slate-200/90 bg-white p-2.5 flex items-center justify-between gap-2"
                                                >
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                        <span className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                                                            <FileText className="w-3.5 h-3.5" />
                                                        </span>
                                                        <div className="min-w-0">
                                                            <div className="text-xs font-bold text-slate-900 truncate">
                                                                {att.file_name}
                                                            </div>
                                                            <div className="text-[10px] text-slate-400 truncate">
                                                                {att.meta_label}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-1 shrink-0">
                                                        <a
                                                            href={
                                                                att.download_url
                                                            }
                                                            aria-label={`Unduh ${att.file_name}`}
                                                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                                                        >
                                                            <Download className="w-3.5 h-3.5" />
                                                        </a>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeleteAttachment(
                                                                    att.id,
                                                                )
                                                            }
                                                            aria-label={`Hapus ${att.file_name}`}
                                                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* DIBUAT & TERAKHIR DIUBAH DARI DB */}
                                <div className="pt-4 border-t border-slate-200/70 space-y-1.5 text-[11px]">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-slate-400">
                                            Dibuat:
                                        </span>
                                        <span className="font-semibold text-slate-700 text-right">
                                            {task.created_at_label}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-slate-400">
                                            Terakhir diubah:
                                        </span>
                                        <span className="font-semibold text-slate-700 text-right">
                                            {task.updated_at_label}
                                        </span>
                                    </div>
                                </div>
                            </aside>
                        </div>
                    </div>
                </main>

                {/* FOOTER */}
                <footer className="border-t border-slate-200/70 bg-white mt-auto">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between text-[11px] text-slate-400">
                        <span>© 2025 TaskFlow. All rights reserved.</span>
                        <div className="flex items-center gap-5">
                            <Link
                                href="/documentation"
                                className="hover:text-slate-600 transition"
                            >
                                Dokumentasi
                            </Link>
                            <a
                                href="#daftar-proyek"
                                className="hover:text-slate-600 transition"
                            >
                                Kebijakan Privasi
                            </a>
                            <a
                                href="#kolaborasi-instan"
                                className="hover:text-slate-600 transition"
                            >
                                Pusat Bantuan
                            </a>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
