import { useEffect, useMemo, useState } from "react";
import { Head, Link, router, useForm, usePage } from "@inertiajs/react";
import ProfileDropdown from "@/Components/ProfileDropdown";
import {
    Bell,
    Calendar,
    Check,
    ChevronDown,
    Clock,
    Copy,
    Folder,
    Hash,
    Image as ImageIcon,
    LayoutGrid,
    MessageSquare,
    MoreHorizontal,
    MoreVertical,
    Paperclip,
    Pencil,
    Plus,
    Search,
    Sparkles,
    SquareKanban,
    Trash2,
    User,
    UserPlus,
    Users,
    X,
} from "lucide-react";

const AVAILABLE_TAGS = ["Frontend", "Backend", "UI/UX", "API"];

export default function Board({
    activeProject = null,
    projects = [],
    initialTasks = [],
    latestActivity = null,
}) {
    const { props } = usePage();
    const currentUserId = props?.auth?.user?.id ?? null;
    const currentUserName = props?.auth?.user?.name || "Pengguna";
    const normalizedUserName = (currentUserName || "").trim().toLowerCase();

    const [copiedCode, setCopiedCode] = useState(false);
    const [filterMode, setFilterMode] = useState("Semua");
    const [mobileTab, setMobileTab] = useState("in_progress");
    const [searchQuery, setSearchQuery] = useState("");
    const [feedback, setFeedback] = useState("");

    // State Modal Undang Anggota
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [inviteIdentifier, setInviteIdentifier] = useState("");
    const [inviteSending, setInviteSending] = useState(false);
    const [inviteError, setInviteError] = useState("");

    const [tasks, setTasks] = useState(
        Array.isArray(initialTasks) ? initialTasks : [],
    );
    const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);

    // State menu titik 3 & modal edit berdasarkan task.id
    const [openTaskMenuId, setOpenTaskMenuId] = useState(null);
    const [editingTask, setEditingTask] = useState(null);
    const [editProcessing, setEditProcessing] = useState(false);
    const [editErrors, setEditErrors] = useState({});
    const [editForm, setEditForm] = useState({
        title: "",
        description: "",
        column: "todo",
        priority: "Sedang",
        due_date_label: "",
        assignees: [],
        tags: [],
    });

    const teamMembers = useMemo(() => {
        return Array.isArray(activeProject?.members)
            ? activeProject.members
            : [];
    }, [activeProject?.members]);

    const { data, setData, post, processing, reset, errors } = useForm({
        title: "",
        description: "",
        column: "todo",
        priority: "Sedang",
        due_date_label: "",
        assignees: [],
        tags: [],
    });

    useEffect(() => {
        setTasks(Array.isArray(initialTasks) ? initialTasks : []);
    }, [initialTasks, activeProject?.id]);

    useEffect(() => {
        if (!openTaskMenuId) return;
        const handleCloseMenu = () => setOpenTaskMenuId(null);
        document.addEventListener("click", handleCloseMenu);
        return () => document.removeEventListener("click", handleCloseMenu);
    }, [openTaskMenuId]);

    const joinCode = activeProject?.join_code || "TF-94K2L";
    const projectTitle = activeProject?.title || "Proyek";
    const projectDeadline = activeProject?.deadline || "-";
    const projectStatus = activeProject?.status || "Aktif";

    const handleCopyCode = () => {
        navigator.clipboard?.writeText(joinCode);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
    };

    const openInviteModal = () => {
        setInviteIdentifier("");
        setInviteError("");
        setIsInviteModalOpen(true);
    };

    const handleSendInvite = (e) => {
        e.preventDefault();
        const trimmed = inviteIdentifier.trim();
        if (!trimmed) {
            setInviteError(
                "Masukkan email atau username anggota terlebih dahulu.",
            );
            return;
        }
        if (!activeProject?.id) return;

        setInviteSending(true);
        setInviteError("");

        router.post(
            `/projects/${activeProject.id}/invite`,
            { identifier: trimmed },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setInviteSending(false);
                    setIsInviteModalOpen(false);
                    setInviteIdentifier("");
                    setFeedback(`Undangan berhasil dikirim ke "${trimmed}".`);
                },
                onError: (errs) => {
                    setInviteSending(false);
                    setInviteError(
                        errs?.identifier ||
                            "Gagal mengirim undangan. Periksa email atau username.",
                    );
                },
            },
        );
    };

    const visibleTasks = useMemo(() => {
        return tasks.filter((task) => {
            if (filterMode === "Tugas Saya") {
                const list = Array.isArray(task.assignees)
                    ? task.assignees
                    : [];
                const assignedToCurrentUser = list.some((member) => {
                    const sameId =
                        currentUserId != null &&
                        member?.id != null &&
                        String(member.id) === String(currentUserId);
                    const sameName =
                        normalizedUserName !== "" &&
                        String(member?.name || "")
                            .trim()
                            .toLowerCase() === normalizedUserName;
                    return sameId || sameName;
                });
                if (!assignedToCurrentUser) return false;
            }

            const q = searchQuery.trim().toLowerCase();
            if (!q) return true;
            return (
                task.title.toLowerCase().includes(q) ||
                (task.description || "").toLowerCase().includes(q) ||
                (task.tags || []).some((t) => t.toLowerCase().includes(q))
            );
        });
    }, [tasks, filterMode, searchQuery, currentUserId, normalizedUserName]);

    const todoTasks = visibleTasks.filter((t) => t.column === "todo");
    const inProgressTasks = visibleTasks.filter(
        (t) => t.column === "in_progress",
    );
    const doneTasks = visibleTasks.filter((t) => t.column === "done");

    const totalTasksCount = tasks.length;
    const completedTasksCount = tasks.filter((t) => t.column === "done").length;
    const sprintProgressPercent =
        totalTasksCount > 0
            ? Math.round((completedTasksCount / totalTasksCount) * 1000) / 10
            : 0;

    const openAddTaskModal = (columnKey = "todo") => {
        reset();
        setData({
            title: "",
            description: "",
            column: columnKey,
            priority: columnKey === "done" ? "Selesai" : "Sedang",
            due_date_label: "",
            assignees: [],
            tags: [],
        });
        setIsAddTaskOpen(true);
    };

    const openEditTaskModal = (task) => {
        setOpenTaskMenuId(null);
        setEditErrors({});
        setEditingTask(task);
        setEditForm({
            title: task.title || "",
            description: task.description || "",
            column: task.column || "todo",
            priority:
                task.priority === "Selesai"
                    ? "Sedang"
                    : task.priority || "Sedang",
            due_date_label: task.rawDueDate || "",
            assignees: Array.isArray(task.assignees) ? task.assignees : [],
            tags: Array.isArray(task.tags) ? task.tags : [],
        });
    };

    const toggleEditAssignee = (member) => {
        const exists = editForm.assignees.some(
            (a) => a.initials === member.initials,
        );
        setEditForm((prev) => ({
            ...prev,
            assignees: exists
                ? prev.assignees.filter((a) => a.initials !== member.initials)
                : [...prev.assignees, member],
        }));
    };

    const toggleEditTag = (tagName) => {
        setEditForm((prev) => ({
            ...prev,
            tags: prev.tags.includes(tagName)
                ? prev.tags.filter((t) => t !== tagName)
                : [...prev.tags, tagName],
        }));
    };

    const handleUpdateTask = (e) => {
        e.preventDefault();
        if (!activeProject?.id || !editingTask?.id || !editForm.title.trim()) {
            return;
        }

        setEditProcessing(true);
        setEditErrors({});

        const payload = {
            ...editForm,
            priority:
                editForm.column === "done" ? "Selesai" : editForm.priority,
        };

        router.put(
            `/projects/${activeProject.id}/tasks/${editingTask.id}`,
            payload,
            {
                preserveScroll: true,
                onSuccess: () => {
                    setTasks((prev) =>
                        prev.map((item) =>
                            item.id === editingTask.id
                                ? {
                                      ...item,
                                      title: payload.title,
                                      description: payload.description,
                                      column: payload.column,
                                      priority: payload.priority,
                                      dueDate: payload.due_date_label || "-",
                                      rawDueDate: payload.due_date_label || "",
                                      assignees: payload.assignees,
                                      assigneeInitials:
                                          payload.assignees[0]?.initials || "",
                                      tags: payload.tags,
                                      lastActorName: currentUserName,
                                  }
                                : item,
                        ),
                    );
                    setEditProcessing(false);
                    setEditingTask(null);
                    setFeedback(
                        `Tugas "${payload.title}" berhasil diperbarui.`,
                    );
                },
                onError: (errs) => {
                    setEditProcessing(false);
                    setEditErrors(errs || {});
                },
            },
        );
    };

    const handleDeleteTask = (task) => {
        setOpenTaskMenuId(null);
        if (!activeProject?.id || !task?.id) return;
        if (!window.confirm(`Hapus tugas "${task.title}"?`)) return;

        setTasks((prev) => prev.filter((item) => item.id !== task.id));

        router.delete(`/projects/${activeProject.id}/tasks/${task.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setFeedback(`Tugas "${task.title}" berhasil dihapus.`);
            },
        });
    };

    const toggleAssignee = (member) => {
        const exists = data.assignees.some(
            (a) => a.initials === member.initials,
        );
        if (exists) {
            setData(
                "assignees",
                data.assignees.filter((a) => a.initials !== member.initials),
            );
        } else {
            setData("assignees", [...data.assignees, member]);
        }
    };

    const toggleTag = (tagName) => {
        if (data.tags.includes(tagName)) {
            setData(
                "tags",
                data.tags.filter((t) => t !== tagName),
            );
        } else {
            setData("tags", [...data.tags, tagName]);
        }
    };

    const handleCreateTask = (e) => {
        e.preventDefault();
        if (!activeProject?.id || !data.title.trim()) return;

        post(`/projects/${activeProject.id}/tasks`, {
            preserveScroll: true,
            onSuccess: () => {
                setIsAddTaskOpen(false);
                reset();
                setFeedback("Tugas baru berhasil disimpan ke database.");
            },
        });
    };

    const moveTaskColumn = (taskId, nextColumn) => {
        setTasks((prev) =>
            prev.map((item) =>
                item.id === taskId
                    ? {
                          ...item,
                          column: nextColumn,
                          priority:
                              nextColumn === "done"
                                  ? "Selesai"
                                  : item.priority === "Selesai"
                                    ? "Sedang"
                                    : item.priority,
                          subtasksDone:
                              nextColumn === "done"
                                  ? item.subtasksTotal
                                  : item.subtasksDone,
                      }
                    : item,
            ),
        );

        if (activeProject?.id) {
            router.patch(
                `/projects/${activeProject.id}/tasks/${taskId}/column`,
                { column: nextColumn },
                { preserveScroll: true },
            );
        }
    };

    const renderTaskMenu = (task) => {
        const isOpen = openTaskMenuId === task.id;
        return (
            <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                    type="button"
                    onClick={() =>
                        setOpenTaskMenuId((prev) =>
                            prev === task.id ? null : task.id,
                        )
                    }
                    aria-label={`Opsi tugas ${task.title}`}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                >
                    <MoreVertical className="w-3.5 h-3.5" />
                </button>

                {isOpen && (
                    <div className="absolute right-0 mt-1 w-28 rounded-xl border border-slate-200 bg-white py-1 shadow-lg z-30 text-xs">
                        <button
                            type="button"
                            onClick={() => openEditTaskModal(task)}
                            className="w-full flex items-center gap-2 px-3 py-1.5 text-slate-700 hover:bg-slate-50 font-medium text-left"
                        >
                            <Pencil className="w-3.5 h-3.5 text-slate-500" />
                            <span>Edit</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => handleDeleteTask(task)}
                            className="w-full flex items-center gap-2 px-3 py-1.5 text-rose-600 hover:bg-rose-50 font-medium text-left"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                        </button>
                    </div>
                )}
            </div>
        );
    };

    const getPriorityBadgeStyle = (priority) => {
        if (priority === "Tinggi") {
            return "bg-rose-50 text-rose-600 border-rose-100";
        }
        if (priority === "Sedang") {
            return "bg-amber-50 text-amber-700 border-amber-100";
        }
        if (priority === "Selesai") {
            return "bg-emerald-50 text-emerald-700 border-emerald-100";
        }
        return "bg-slate-100 text-slate-600 border-slate-200";
    };

    const getColumnDotStyle = (col) => {
        if (col === "todo") return "bg-slate-500";
        if (col === "in_progress") return "bg-[#3B30D1]";
        return "bg-amber-800";
    };

    const mobileActiveList =
        mobileTab === "todo"
            ? todoTasks
            : mobileTab === "done"
              ? doneTasks
              : inProgressTasks;

    const mobileActiveLabel =
        mobileTab === "todo"
            ? "To Do"
            : mobileTab === "done"
              ? "Done"
              : "In Progress";

    return (
        <>
            <Head title={`Papan Kanban — ${projectTitle}`} />

            <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col pb-20 md:pb-0">
                {/* TOPBAR DESKTOP */}
                <header className="hidden md:block sticky top-0 z-30 bg-white border-b border-slate-200/80">
                    <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-8">
                            <Link
                                href="/dashboard"
                                className="flex items-center gap-2 font-bold text-base text-slate-900 shrink-0"
                            >
                                <span className="w-7 h-7 rounded-lg bg-[#3B30D1] text-white flex items-center justify-center">
                                    <LayoutGrid className="w-4 h-4" />
                                </span>
                                <span>TaskFlow</span>
                            </Link>

                            <nav className="flex items-center gap-2 text-sm">
                                <Link
                                    href="/dashboard"
                                    className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium transition"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href="/board"
                                    className="px-3.5 py-1.5 rounded-lg bg-indigo-50/90 text-[#3B30D1] font-semibold"
                                >
                                    Papan Tugas
                                </Link>
                                <Link
                                    href={
                                        activeProject?.id
                                            ? `/projects/${activeProject.id}/team`
                                            : "/team"
                                    }
                                    className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium transition"
                                >
                                    Tim &amp; Undangan
                                </Link>
                            </nav>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="relative w-56">
                                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    placeholder="Cari tugas, tim..."
                                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1] outline-none transition"
                                />
                            </div>

                            <Link
                                href="/projects/create"
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Proyek</span>
                            </Link>

                            <ProfileDropdown />
                        </div>
                    </div>
                </header>

                {/* TOPBAR MOBILE */}
                <header className="md:hidden sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-[#3B30D1] text-white flex items-center justify-center">
                            <LayoutGrid className="w-4 h-4" />
                        </span>
                        <div className="leading-tight">
                            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3B30D1]">
                                TASKFLOW
                            </span>
                            <span className="block text-sm font-bold text-slate-900">
                                Papan
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() =>
                                setFeedback(
                                    "Tidak ada notifikasi baru saat ini.",
                                )
                            }
                            aria-label="Notifikasi"
                            className="w-9 h-9 rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center transition"
                        >
                            <Bell className="w-4 h-4" />
                        </button>

                        <ProfileDropdown />
                    </div>
                </header>

                {/* KONTEN UTAMA */}
                <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 md:pt-7 pb-8 space-y-5">
                    {feedback && (
                        <div className="rounded-xl border border-indigo-200 bg-indigo-50/90 px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-indigo-900">
                            <span>{feedback}</span>
                            <button
                                type="button"
                                onClick={() => setFeedback("")}
                                className="text-indigo-600 hover:text-indigo-900"
                                aria-label="Tutup notifikasi"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {!activeProject ? (
                        <section className="rounded-2xl border border-slate-200/80 bg-white py-14 px-6 text-center">
                            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-[#3B30D1] flex items-center justify-center mx-auto mb-3">
                                <Folder className="w-6 h-6" />
                            </div>
                            <h1 className="text-base font-bold text-slate-900">
                                Belum ada proyek di database
                            </h1>
                            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                                Buat proyek baru terlebih dahulu untuk mulai
                                mengelola papan Kanban tugas tim.
                            </p>
                            <Link
                                href="/projects/create"
                                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold transition"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Buat Proyek Baru</span>
                            </Link>
                        </section>
                    ) : (
                        <>
                            {/* HEADER PROYEK DESKTOP */}
                            <section className="hidden md:flex items-start justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                        <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                            {projectTitle}
                                        </h1>
                                        <span className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100 text-[#3B30D1] text-[10px] font-bold">
                                            {projectStatus}
                                        </span>

                                        {projects.length > 1 && (
                                            <div className="relative">
                                                <select
                                                    aria-label="Pilih proyek"
                                                    value={activeProject.id}
                                                    onChange={(e) =>
                                                        router.visit(
                                                            `/projects/${e.target.value}/board`,
                                                        )
                                                    }
                                                    className="appearance-none pl-2.5 pr-7 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-medium text-slate-600 hover:border-slate-300 outline-none cursor-pointer"
                                                >
                                                    {projects.map((p) => (
                                                        <option
                                                            key={p.id}
                                                            value={p.id}
                                                        >
                                                            {p.title}
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-1.5 flex items-center gap-3 text-[11px] text-slate-500 flex-wrap">
                                        <span className="inline-flex items-center gap-1">
                                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                            <span>
                                                Tenggat: {projectDeadline}
                                            </span>
                                        </span>
                                        <span>•</span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <Hash className="w-3.5 h-3.5 text-slate-400" />
                                            <span>Kode:</span>
                                            <strong className="font-mono font-bold text-slate-800">
                                                {joinCode}
                                            </strong>
                                            <button
                                                type="button"
                                                onClick={handleCopyCode}
                                                className="inline-flex items-center gap-1 text-[#3B30D1] hover:underline font-medium ml-0.5"
                                            >
                                                {copiedCode ? (
                                                    <>
                                                        <Check className="w-3 h-3 text-emerald-600" />
                                                        <span className="text-emerald-600">
                                                            Tersalin
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="w-3 h-3" />
                                                        <span>Salin</span>
                                                    </>
                                                )}
                                            </button>
                                        </span>
                                        <span>•</span>
                                        <span className="inline-flex items-center gap-1">
                                            <Users className="w-3.5 h-3.5 text-slate-400" />
                                            <span>
                                                {Math.max(
                                                    1,
                                                    teamMembers.length,
                                                )}{" "}
                                                Kontributor Aktif
                                            </span>
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
                                        {["Semua", "Tugas Saya"].map((mode) => (
                                            <button
                                                key={mode}
                                                type="button"
                                                onClick={() =>
                                                    setFilterMode(mode)
                                                }
                                                className={`px-3 py-1 rounded-md font-medium transition ${
                                                    filterMode === mode
                                                        ? "bg-slate-100 text-slate-900 font-semibold"
                                                        : "text-slate-500 hover:text-slate-800"
                                                }`}
                                            >
                                                {mode}
                                            </button>
                                        ))}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={openInviteModal}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                                    >
                                        <UserPlus className="w-3.5 h-3.5 text-slate-500" />
                                        <span>Undang Anggota</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => openAddTaskModal("todo")}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold shadow-2xs transition"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Tugas Baru</span>
                                    </button>
                                </div>
                            </section>

                            {/* KARTU RINGKASAN & PROGRESS MOBILE */}
                            <section className="md:hidden space-y-3">
                                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                                            <span className="px-2 py-0.5 rounded bg-indigo-50 text-[#3B30D1] font-bold text-[10px]">
                                                {projectStatus}
                                            </span>
                                            <Calendar className="w-3 h-3 text-slate-400" />
                                            <span>{projectDeadline}</span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={handleCopyCode}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-[10px] font-mono font-bold text-slate-800"
                                        >
                                            <span>Kode: {joinCode}</span>
                                            {copiedCode ? (
                                                <Check className="w-3 h-3 text-emerald-600" />
                                            ) : (
                                                <Copy className="w-3 h-3 text-slate-400" />
                                            )}
                                        </button>
                                    </div>

                                    <h1 className="text-base font-bold text-slate-900">
                                        {projectTitle}
                                    </h1>

                                    <div className="flex items-center justify-between pt-1">
                                        <div className="flex items-center gap-2">
                                            <div className="flex items-center -space-x-1.5">
                                                {teamMembers.map((m, i) => (
                                                    <span
                                                        key={i}
                                                        className={`w-6 h-6 rounded-full ring-2 ring-white text-[10px] font-bold flex items-center justify-center ${m.color}`}
                                                    >
                                                        {m.initials}
                                                    </span>
                                                ))}
                                            </div>
                                            <span className="text-[11px] text-slate-500">
                                                {Math.max(
                                                    1,
                                                    teamMembers.length,
                                                )}{" "}
                                                Anggota
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={openInviteModal}
                                            aria-label="Undang anggota"
                                            className="w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 text-slate-600 flex items-center justify-center"
                                        >
                                            <UserPlus className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>

                                <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3">
                                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                                            <Sparkles className="w-3.5 h-3.5 text-[#3B30D1]" />
                                            <span>Progres Sprint</span>
                                        </span>
                                        <span className="text-slate-500">
                                            <strong className="font-bold text-slate-800">
                                                {sprintProgressPercent}% Selesai
                                            </strong>{" "}
                                            ({completedTasksCount}/
                                            {totalTasksCount} Tugas)
                                        </span>
                                    </div>
                                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-[#3B30D1] transition-all duration-300"
                                            style={{
                                                width: `${sprintProgressPercent}%`,
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="flex-1 grid grid-cols-3 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 text-[11px]">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setMobileTab("in_progress")
                                            }
                                            className={`py-1.5 rounded-lg font-medium transition ${
                                                mobileTab === "in_progress"
                                                    ? "bg-white text-slate-900 font-semibold shadow-2xs"
                                                    : "text-slate-500"
                                            }`}
                                        >
                                            In Progress (
                                            {inProgressTasks.length})
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setMobileTab("todo")}
                                            className={`py-1.5 rounded-lg font-medium transition ${
                                                mobileTab === "todo"
                                                    ? "bg-white text-slate-900 font-semibold shadow-2xs"
                                                    : "text-slate-500"
                                            }`}
                                        >
                                            To Do ({todoTasks.length})
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setMobileTab("done")}
                                            className={`py-1.5 rounded-lg font-medium transition ${
                                                mobileTab === "done"
                                                    ? "bg-white text-slate-900 font-semibold shadow-2xs"
                                                    : "text-slate-500"
                                            }`}
                                        >
                                            Done ({doneTasks.length})
                                        </button>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            openAddTaskModal(mobileTab)
                                        }
                                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold shrink-0 transition"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Tugas</span>
                                    </button>
                                </div>
                            </section>

                            {/* GRID 3 KOLOM KANBAN DESKTOP */}
                            <section className="hidden md:grid grid-cols-3 gap-4 items-stretch">
                                {[
                                    {
                                        key: "todo",
                                        title: "To Do",
                                        items: todoTasks,
                                        addLabel: "+ Tambah kartu",
                                    },
                                    {
                                        key: "in_progress",
                                        title: "In Progress",
                                        items: inProgressTasks,
                                        addLabel: "+ Tambah kartu",
                                    },
                                    {
                                        key: "done",
                                        title: "Done",
                                        items: doneTasks,
                                        addLabel: "+ Tambah kartu",
                                    },
                                ].map((col) => (
                                    <div
                                        key={col.key}
                                        className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 flex flex-col justify-between min-h-[270px]"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`w-2 h-2 rounded-full ${getColumnDotStyle(
                                                            col.key,
                                                        )}`}
                                                    />
                                                    <h2 className="text-xs font-bold text-slate-800">
                                                        {col.title}
                                                    </h2>
                                                    <span className="text-[11px] font-semibold text-slate-400">
                                                        {col.items.length}
                                                    </span>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openAddTaskModal(
                                                            col.key,
                                                        )
                                                    }
                                                    aria-label={`Opsi kolom ${col.title}`}
                                                    className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-white transition"
                                                >
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </button>
                                            </div>

                                            {col.items.length === 0 ? (
                                                <div className="py-10 flex flex-col items-center justify-center text-center">
                                                    <ImageIcon className="w-5 h-5 text-slate-300 mb-2" />
                                                    <p className="text-[11px] text-slate-400">
                                                        Belum ada tugas
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="space-y-2.5">
                                                    {col.items.map((task) => {
                                                        const subPct =
                                                            task.subtasksTotal >
                                                            0
                                                                ? Math.round(
                                                                      (task.subtasksDone /
                                                                          task.subtasksTotal) *
                                                                          100,
                                                                  )
                                                                : 0;

                                                        const taskAssignees =
                                                            Array.isArray(
                                                                task.assignees,
                                                            )
                                                                ? task.assignees
                                                                : [];

                                                        return (
                                                            <article
                                                                key={task.id}
                                                                onClick={() => {
                                                                    if (activeProject?.id) {
                                                                        router.visit(
                                                                            `/projects/${activeProject.id}/tasks/${task.id}`,
                                                                        );
                                                                    }
                                                                }}
                                                                className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_4px_rgba(15,23,42,0.02)] hover:border-slate-300 transition space-y-2.5 cursor-pointer"
                                                            >
                                                                <div className="flex items-center justify-between gap-1.5">
                                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                                        <span
                                                                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPriorityBadgeStyle(
                                                                                task.priority,
                                                                            )}`}
                                                                        >
                                                                            {
                                                                                task.priority
                                                                            }
                                                                        </span>
                                                                        {(
                                                                            task.tags ||
                                                                            []
                                                                        ).map(
                                                                            (
                                                                                tag,
                                                                            ) => (
                                                                                <span
                                                                                    key={
                                                                                        tag
                                                                                    }
                                                                                    className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-medium"
                                                                                >
                                                                                    {
                                                                                        tag
                                                                                    }
                                                                                </span>
                                                                            ),
                                                                        )}
                                                                    </div>

                                                                    <div className="flex items-center gap-1 shrink-0">
                                                                        <select
                                                                            aria-label={`Pindahkan ${task.title}`}
                                                                            value={
                                                                                task.column
                                                                            }
                                                                            onClick={(e) =>
                                                                                e.stopPropagation()
                                                                            }
                                                                            onChange={(
                                                                                e,
                                                                            ) =>
                                                                                moveTaskColumn(
                                                                                    task.id,
                                                                                    e
                                                                                        .target
                                                                                        .value,
                                                                                )
                                                                            }
                                                                            className="text-[10px] rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-slate-600 outline-none"
                                                                        >
                                                                            <option value="todo">
                                                                                To
                                                                                Do
                                                                            </option>
                                                                            <option value="in_progress">
                                                                                In
                                                                                Progress
                                                                            </option>
                                                                            <option value="done">
                                                                                Done
                                                                            </option>
                                                                        </select>

                                                                        {renderTaskMenu(
                                                                            task,
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                <div>
                                                                    <h3
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            if (activeProject?.id) {
                                                                                router.visit(
                                                                                    `/projects/${activeProject.id}/tasks/${task.id}`,
                                                                                );
                                                                            }
                                                                        }}
                                                                        className="text-xs font-bold text-slate-900 hover:text-[#3B30D1] cursor-pointer transition"
                                                                    >
                                                                        {
                                                                            task.title
                                                                        }
                                                                    </h3>
                                                                    <p className="mt-1 text-[11px] text-slate-500 leading-relaxed line-clamp-2">
                                                                        {
                                                                            task.description
                                                                        }
                                                                    </p>
                                                                </div>

                                                                {col.key !==
                                                                    "done" &&
                                                                    task.subtasksTotal >
                                                                        0 && (
                                                                        <div className="w-full h-1 rounded-full bg-slate-100 overflow-hidden">
                                                                            <div
                                                                                className="h-full rounded-full bg-[#3B30D1]"
                                                                                style={{
                                                                                    width: `${subPct}%`,
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    )}

                                                                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                                                                    <div className="flex items-center gap-2.5">
                                                                        <span className="inline-flex items-center gap-1">
                                                                            <Clock className="w-3 h-3" />
                                                                            <span>
                                                                                {
                                                                                    task.dueDate
                                                                                }
                                                                            </span>
                                                                        </span>
                                                                        {task.comments >
                                                                            0 && (
                                                                            <span className="inline-flex items-center gap-1">
                                                                                <MessageSquare className="w-3 h-3" />
                                                                                <span>
                                                                                    {
                                                                                        task.comments
                                                                                    }
                                                                                </span>
                                                                            </span>
                                                                        )}
                                                                        {task.attachments >
                                                                            0 && (
                                                                            <span className="inline-flex items-center gap-1">
                                                                                <Paperclip className="w-3 h-3" />
                                                                                <span>
                                                                                    {
                                                                                        task.attachments
                                                                                    }
                                                                                </span>
                                                                            </span>
                                                                        )}
                                                                    </div>

                                                                    {taskAssignees.length >
                                                                        0 && (
                                                                        <div className="flex items-center -space-x-1.5">
                                                                            {taskAssignees.map(
                                                                                (
                                                                                    member,
                                                                                    idx,
                                                                                ) => (
                                                                                    <span
                                                                                        key={`${task.id}-${member.initials}-${idx}`}
                                                                                        title={
                                                                                            member.name ||
                                                                                            member.initials
                                                                                        }
                                                                                        className={`w-6 h-6 rounded-full ring-2 ring-white text-[9px] font-bold flex items-center justify-center ${
                                                                                            member.color ||
                                                                                            "bg-indigo-100 text-[#3B30D1]"
                                                                                        }`}
                                                                                    >
                                                                                        {
                                                                                            member.initials
                                                                                        }
                                                                                    </span>
                                                                                ),
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </article>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                openAddTaskModal(col.key)
                                            }
                                            className="mt-4 w-full py-2 rounded-lg text-[11px] font-medium text-slate-500 hover:text-slate-800 hover:bg-white/80 transition"
                                        >
                                            {col.addLabel}
                                        </button>
                                    </div>
                                ))}
                            </section>

                            {/* DAFTAR KARTU TUGAS MOBILE */}
                            <section className="md:hidden space-y-3">
                                <div className="flex items-center justify-between text-xs px-0.5">
                                    <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                                        <span
                                            className={`w-2 h-2 rounded-full ${getColumnDotStyle(
                                                mobileTab,
                                            )}`}
                                        />
                                        <span>{mobileActiveLabel}</span>
                                    </span>
                                    <span className="text-[11px] font-semibold text-[#3B30D1]">
                                        Lihat Semua ({mobileActiveList.length})
                                    </span>
                                </div>

                                {mobileActiveList.length === 0 ? (
                                    <div className="rounded-2xl border border-slate-200/80 bg-white py-10 px-4 text-center">
                                        <ImageIcon className="w-5 h-5 text-slate-300 mx-auto mb-2" />
                                        <p className="text-xs text-slate-400">
                                            Belum ada tugas di kolom{" "}
                                            {mobileActiveLabel}
                                        </p>
                                    </div>
                                ) : (
                                    mobileActiveList.map((task) => {
                                        const subPct =
                                            task.subtasksTotal > 0
                                                ? Math.round(
                                                      (task.subtasksDone /
                                                          task.subtasksTotal) *
                                                          100,
                                                  )
                                                : 0;

                                        const taskAssignees = Array.isArray(
                                            task.assignees,
                                        )
                                            ? task.assignees
                                            : [];

                                        return (
                                            <article
                                                key={task.id}
                                                onClick={() => {
                                                    if (activeProject?.id) {
                                                        router.visit(
                                                            `/projects/${activeProject.id}/tasks/${task.id}`,
                                                        );
                                                    }
                                                }}
                                                className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-2.5 shadow-[0_1px_4px_rgba(15,23,42,0.02)] cursor-pointer"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span
                                                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPriorityBadgeStyle(
                                                                task.priority,
                                                            )}`}
                                                        >
                                                            {task.priority}
                                                        </span>
                                                        {(task.tags || []).map(
                                                            (tag) => (
                                                                <span
                                                                    key={tag}
                                                                    className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-medium"
                                                                >
                                                                    {tag}
                                                                </span>
                                                            ),
                                                        )}
                                                    </div>

                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                moveTaskColumn(
                                                                    task.id,
                                                                    task.column ===
                                                                        "todo"
                                                                        ? "in_progress"
                                                                        : task.column ===
                                                                            "in_progress"
                                                                          ? "done"
                                                                          : "todo",
                                                                );
                                                            }}
                                                            aria-label="Ubah status tugas"
                                                            className="px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-[10px] text-slate-600"
                                                        >
                                                            Pindah
                                                        </button>
                                                        {renderTaskMenu(task)}
                                                    </div>
                                                </div>

                                                <div>
                                                    <h3
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            if (activeProject?.id) {
                                                                router.visit(
                                                                    `/projects/${activeProject.id}/tasks/${task.id}`,
                                                                );
                                                            }
                                                        }}
                                                        className="text-xs font-bold text-slate-900 hover:text-[#3B30D1] cursor-pointer transition"
                                                    >
                                                        {task.title}
                                                    </h3>
                                                    <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                                                        {task.description}
                                                    </p>
                                                </div>

                                                {task.subtasksTotal > 0 && (
                                                    <div className="rounded-lg bg-slate-50 p-2.5 space-y-1.5">
                                                        <div className="flex items-center justify-between text-[10px] text-slate-500">
                                                            <span>
                                                                Subtugas
                                                            </span>
                                                            <span className="font-semibold text-slate-700">
                                                                {
                                                                    task.subtasksDone
                                                                }
                                                                /
                                                                {
                                                                    task.subtasksTotal
                                                                }{" "}
                                                                Selesai (
                                                                {subPct}
                                                                %)
                                                            </span>
                                                        </div>
                                                        <div className="w-full h-1 rounded-full bg-slate-200 overflow-hidden">
                                                            <div
                                                                className="h-full rounded-full bg-[#3B30D1]"
                                                                style={{
                                                                    width: `${subPct}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                                                    <div className="flex items-center gap-3">
                                                        <span className="inline-flex items-center gap-1">
                                                            <Clock className="w-3 h-3" />
                                                            <span>
                                                                {task.dueDate}
                                                            </span>
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <MessageSquare className="w-3 h-3" />
                                                            <span>
                                                                {task.comments}
                                                            </span>
                                                        </span>
                                                    </div>

                                                    {taskAssignees.length >
                                                        0 && (
                                                        <div className="flex items-center -space-x-1.5">
                                                            {taskAssignees.map(
                                                                (
                                                                    member,
                                                                    idx,
                                                                ) => (
                                                                    <span
                                                                        key={`${task.id}-${member.initials}-${idx}`}
                                                                        title={
                                                                            member.name ||
                                                                            member.initials
                                                                        }
                                                                        className={`w-6 h-6 rounded-full ring-2 ring-white text-[10px] font-bold flex items-center justify-center ${
                                                                            member.color ||
                                                                            "bg-indigo-100 text-[#3B30D1]"
                                                                        }`}
                                                                    >
                                                                        {
                                                                            member.initials
                                                                        }
                                                                    </span>
                                                                ),
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </article>
                                        );
                                    })
                                )}

                                <button
                                    type="button"
                                    onClick={() => openAddTaskModal(mobileTab)}
                                    className="w-full py-3 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 transition"
                                >
                                    <Plus className="w-3.5 h-3.5 text-[#3B30D1]" />
                                    <span>Tambah kartu baru</span>
                                </button>
                            </section>

                            {/* BAR LOG AKTIVITAS DESKTOP */}
                            <section className="hidden md:flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-[11px] text-slate-500">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-3.5 h-3.5 text-[#3B30D1]" />
                                    <span>
                                        Progres Sprint:{" "}
                                        <strong className="font-bold text-slate-800">
                                            {sprintProgressPercent}% Selesai
                                        </strong>{" "}
                                        ({completedTasksCount}/{totalTasksCount}{" "}
                                        Tugas)
                                    </span>
                                    <span>•</span>
                                    {!latestActivity ? (
                                        <span>Belum ada aktivitas terbaru</span>
                                    ) : (
                                        <span>
                                            Aktivitas terbaru oleh{" "}
                                            <strong className="font-semibold text-slate-700">
                                                {latestActivity.actor_name}
                                            </strong>
                                        </span>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setFeedback(
                                            latestActivity?.description
                                                ? `Aktivitas terbaru: ${latestActivity.actor_name} ${latestActivity.description}.`
                                                : `Log aktivitas proyek "${projectTitle}" diperbarui.`,
                                        )
                                    }
                                    className="font-semibold text-[#3B30D1] hover:underline"
                                >
                                    Lihat Log Aktivitas
                                </button>
                            </section>
                        </>
                    )}
                </main>

                {/* FOOTER DESKTOP */}
                <footer className="hidden md:block border-t border-slate-200/70 bg-white mt-auto">
                    <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between text-[11px] text-slate-400">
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

                {/* BOTTOM NAVIGATION BAR MOBILE */}
                <nav
                    aria-label="Navigasi bawah mobile"
                    className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200/90 px-2 py-1.5"
                >
                    <div className="grid grid-cols-4 text-center">
                        <Link
                            href="/dashboard"
                            className="flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium text-slate-500 hover:text-slate-900 transition"
                        >
                            <LayoutGrid className="w-4 h-4 mb-0.5" />
                            <span>Dashboard</span>
                        </Link>

                        <Link
                            href="/board"
                            className="flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-semibold text-[#3B30D1]"
                        >
                            <SquareKanban className="w-4 h-4 mb-0.5" />
                            <span>Papan</span>
                        </Link>

                        <Link
                            href={
                                activeProject?.id
                                    ? `/projects/${activeProject.id}/team`
                                    : "/team"
                            }
                            className="flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium text-slate-500 hover:text-slate-900 transition"
                        >
                            <Users className="w-4 h-4 mb-0.5" />
                            <span>Tim</span>
                        </Link>

                        <Link
                            href="/profile"
                            className="flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium text-slate-500 hover:text-slate-900 transition"
                        >
                            <User className="w-4 h-4 mb-0.5" />
                            <span>Profil</span>
                        </Link>
                    </div>
                </nav>

                {/* MODAL UNDANG ANGGOTA */}
                {isInviteModalOpen && (
                    <div
                        onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                setIsInviteModalOpen(false);
                            }
                        }}
                        className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
                    >
                        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-2xl">
                            <div className="flex items-center justify-between mb-5">
                                <h2 className="text-base font-bold text-slate-900">
                                    Undang Anggota
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setIsInviteModalOpen(false)}
                                    aria-label="Tutup modal undang anggota"
                                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <form
                                onSubmit={handleSendInvite}
                                className="space-y-4"
                            >
                                <div>
                                    <label
                                        htmlFor="invite_identifier"
                                        className="block text-xs font-semibold text-slate-800 mb-1.5"
                                    >
                                        Undang via Email atau Username
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            id="invite_identifier"
                                            type="text"
                                            value={inviteIdentifier}
                                            onChange={(e) => {
                                                setInviteIdentifier(
                                                    e.target.value,
                                                );
                                                if (inviteError)
                                                    setInviteError("");
                                            }}
                                            placeholder="Contoh: nama@email.com atau @username"
                                            className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1] transition"
                                        />
                                        <button
                                            type="submit"
                                            disabled={inviteSending}
                                            className="px-3.5 py-2 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] disabled:opacity-60 text-white text-xs font-semibold shrink-0 transition"
                                        >
                                            {inviteSending
                                                ? "Mengirim..."
                                                : "Kirim Undangan"}
                                        </button>
                                    </div>
                                    {inviteError && (
                                        <p className="mt-1.5 text-[11px] text-rose-600">
                                            {inviteError}
                                        </p>
                                    )}
                                </div>

                                <div className="relative flex items-center py-0.5">
                                    <div className="flex-1 border-t border-slate-200/80" />
                                    <span className="px-3 text-[11px] text-slate-400">
                                        atau
                                    </span>
                                    <div className="flex-1 border-t border-slate-200/80" />
                                </div>

                                <div>
                                    <span className="block text-xs font-semibold text-slate-800 mb-1.5">
                                        Kode Undangan Proyek
                                    </span>
                                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
                                        <span className="font-mono text-xs font-bold tracking-wider text-slate-900">
                                            {joinCode}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={handleCopyCode}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 shrink-0 transition"
                                        >
                                            {copiedCode ? (
                                                <>
                                                    <Check className="w-3 h-3 text-emerald-600" />
                                                    <span className="text-emerald-600">
                                                        Tersalin
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="w-3 h-3 text-slate-500" />
                                                    <span>Salin Kode</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    <p className="mt-1.5 text-[11px] text-slate-500">
                                        Bagikan kode ini kepada anggota tim
                                        untuk bergabung melalui Dashboard.
                                    </p>
                                </div>

                                <div className="pt-2 flex items-center justify-end">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setIsInviteModalOpen(false)
                                        }
                                        className="px-4 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                                    >
                                        Tutup
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* MODAL TAMBAH TUGAS BARU */}
                {isAddTaskOpen && (
                    <div
                        onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                setIsAddTaskOpen(false);
                            }
                        }}
                        className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
                    >
                        <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-2xl">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-base font-bold text-slate-900">
                                    Tambah Tugas Baru
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setIsAddTaskOpen(false)}
                                    aria-label="Tutup modal"
                                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <form
                                onSubmit={handleCreateTask}
                                className="space-y-3.5"
                            >
                                <div>
                                    <label
                                        htmlFor="task_title"
                                        className="block text-[11px] font-bold text-slate-800 mb-1"
                                    >
                                        Judul Tugas
                                    </label>
                                    <input
                                        id="task_title"
                                        type="text"
                                        required
                                        value={data.title}
                                        onChange={(e) =>
                                            setData("title", e.target.value)
                                        }
                                        placeholder="Contoh: Integrasi Payment Gateway"
                                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1]"
                                    />
                                    {errors.title && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.title}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="task_description"
                                        className="block text-[11px] font-bold text-slate-800 mb-1"
                                    >
                                        Deskripsi Tugas
                                    </label>
                                    <textarea
                                        id="task_description"
                                        rows={3}
                                        value={data.description}
                                        onChange={(e) =>
                                            setData(
                                                "description",
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Jelaskan detail atau kriteria tugas..."
                                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1]"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="task_column"
                                            className="block text-[11px] font-bold text-slate-800 mb-1"
                                        >
                                            Status Awal
                                        </label>
                                        <select
                                            id="task_column"
                                            value={data.column}
                                            onChange={(e) =>
                                                setData(
                                                    "column",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 outline-none focus:border-[#3B30D1]"
                                        >
                                            <option value="todo">To Do</option>
                                            <option value="in_progress">
                                                In Progress
                                            </option>
                                            <option value="done">Done</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="task_priority"
                                            className="block text-[11px] font-bold text-slate-800 mb-1"
                                        >
                                            Prioritas
                                        </label>
                                        <select
                                            id="task_priority"
                                            value={data.priority}
                                            onChange={(e) =>
                                                setData(
                                                    "priority",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 outline-none focus:border-[#3B30D1]"
                                        >
                                            <option value="Rendah">
                                                Rendah
                                            </option>
                                            <option value="Sedang">
                                                Sedang
                                            </option>
                                            <option value="Tinggi">
                                                Tinggi
                                            </option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="task_due_date"
                                            className="block text-[11px] font-bold text-slate-800 mb-1"
                                        >
                                            Tenggat Waktu
                                        </label>
                                        <input
                                            id="task_due_date"
                                            type="date"
                                            value={data.due_date_label}
                                            onChange={(e) =>
                                                setData(
                                                    "due_date_label",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 outline-none focus:border-[#3B30D1]"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="task_assignees_select"
                                            className="block text-[11px] font-bold text-slate-800 mb-1"
                                        >
                                            Tugaskan ke Anggota
                                        </label>
                                        <select
                                            id="task_assignees_select"
                                            value=""
                                            onChange={(e) => {
                                                const selected =
                                                    teamMembers.find(
                                                        (m) =>
                                                            m.initials ===
                                                            e.target.value,
                                                    );
                                                if (selected)
                                                    toggleAssignee(selected);
                                            }}
                                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 outline-none focus:border-[#3B30D1]"
                                        >
                                            <option value="">
                                                {data.assignees.length > 0
                                                    ? `${data.assignees.length} anggota dipilih...`
                                                    : "Pilih anggota tim..."}
                                            </option>
                                            {teamMembers.map((member) => {
                                                const isSelected =
                                                    data.assignees.some(
                                                        (a) =>
                                                            a.initials ===
                                                            member.initials,
                                                    );
                                                return (
                                                    <option
                                                        key={member.initials}
                                                        value={member.initials}
                                                    >
                                                        {isSelected ? "✓ " : ""}
                                                        {member.name} (
                                                        {member.initials})
                                                    </option>
                                                );
                                            })}
                                        </select>

                                        {data.assignees.length > 0 && (
                                            <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                                                {data.assignees.map(
                                                    (member) => (
                                                        <span
                                                            key={
                                                                member.initials
                                                            }
                                                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-100 text-[#3B30D1] text-[10px] font-semibold"
                                                        >
                                                            <span>
                                                                {member.name}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    toggleAssignee(
                                                                        member,
                                                                    )
                                                                }
                                                                aria-label={`Hapus ${member.name}`}
                                                                className="hover:text-rose-600"
                                                            >
                                                                ×
                                                            </button>
                                                        </span>
                                                    ),
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <span className="block text-[11px] font-bold text-slate-800 mb-1.5">
                                        Label / Tag (Opsional)
                                    </span>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        {AVAILABLE_TAGS.map((tag) => {
                                            const active =
                                                data.tags.includes(tag);
                                            return (
                                                <button
                                                    key={tag}
                                                    type="button"
                                                    onClick={() =>
                                                        toggleTag(tag)
                                                    }
                                                    className={`px-3 py-1 rounded-md text-[11px] font-medium border transition ${
                                                        active
                                                            ? "bg-indigo-50 border-[#3B30D1] text-[#3B30D1] font-semibold"
                                                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                                                    }`}
                                                >
                                                    {tag}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="pt-3 flex items-center justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsAddTaskOpen(false)}
                                        className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="px-4 py-2 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] disabled:opacity-60 text-white text-xs font-semibold shadow-2xs transition"
                                    >
                                        {processing
                                            ? "Menyimpan..."
                                            : "Simpan Tugas"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* MODAL EDIT TUGAS BERDASARKAN ID */}
                {editingTask && (
                    <div
                        onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                setEditingTask(null);
                            }
                        }}
                        className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
                    >
                        <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-2xl">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-base font-bold text-slate-900">
                                    Edit Tugas
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setEditingTask(null)}
                                    aria-label="Tutup modal edit"
                                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <form
                                onSubmit={handleUpdateTask}
                                className="space-y-3.5"
                            >
                                <div>
                                    <label
                                        htmlFor="edit_task_title"
                                        className="block text-[11px] font-bold text-slate-800 mb-1"
                                    >
                                        Judul Tugas
                                    </label>
                                    <input
                                        id="edit_task_title"
                                        type="text"
                                        required
                                        value={editForm.title}
                                        onChange={(e) =>
                                            setEditForm((prev) => ({
                                                ...prev,
                                                title: e.target.value,
                                            }))
                                        }
                                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1]"
                                    />
                                    {editErrors.title && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {editErrors.title}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="edit_task_description"
                                        className="block text-[11px] font-bold text-slate-800 mb-1"
                                    >
                                        Deskripsi Tugas
                                    </label>
                                    <textarea
                                        id="edit_task_description"
                                        rows={3}
                                        value={editForm.description}
                                        onChange={(e) =>
                                            setEditForm((prev) => ({
                                                ...prev,
                                                description: e.target.value,
                                            }))
                                        }
                                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1]"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="edit_task_column"
                                            className="block text-[11px] font-bold text-slate-800 mb-1"
                                        >
                                            Status Kolom
                                        </label>
                                        <select
                                            id="edit_task_column"
                                            value={editForm.column}
                                            onChange={(e) =>
                                                setEditForm((prev) => ({
                                                    ...prev,
                                                    column: e.target.value,
                                                }))
                                            }
                                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 outline-none focus:border-[#3B30D1]"
                                        >
                                            <option value="todo">To Do</option>
                                            <option value="in_progress">
                                                In Progress
                                            </option>
                                            <option value="done">Done</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="edit_task_priority"
                                            className="block text-[11px] font-bold text-slate-800 mb-1"
                                        >
                                            Prioritas
                                        </label>
                                        <select
                                            id="edit_task_priority"
                                            value={editForm.priority}
                                            onChange={(e) =>
                                                setEditForm((prev) => ({
                                                    ...prev,
                                                    priority: e.target.value,
                                                }))
                                            }
                                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 outline-none focus:border-[#3B30D1]"
                                        >
                                            <option value="Rendah">
                                                Rendah
                                            </option>
                                            <option value="Sedang">
                                                Sedang
                                            </option>
                                            <option value="Tinggi">
                                                Tinggi
                                            </option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="edit_task_due_date"
                                            className="block text-[11px] font-bold text-slate-800 mb-1"
                                        >
                                            Tenggat Waktu
                                        </label>
                                        <input
                                            id="edit_task_due_date"
                                            type="date"
                                            value={editForm.due_date_label}
                                            onChange={(e) =>
                                                setEditForm((prev) => ({
                                                    ...prev,
                                                    due_date_label:
                                                        e.target.value,
                                                }))
                                            }
                                            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 outline-none focus:border-[#3B30D1]"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="edit_task_assignees_select"
                                            className="block text-[11px] font-bold text-slate-800 mb-1"
                                        >
                                            Tugaskan ke Anggota
                                        </label>
                                        <select
                                            id="edit_task_assignees_select"
                                            value=""
                                            onChange={(e) => {
                                                const selected =
                                                    teamMembers.find(
                                                        (m) =>
                                                            m.initials ===
                                                            e.target.value,
                                                    );
                                                if (selected)
                                                    toggleEditAssignee(
                                                        selected,
                                                    );
                                            }}
                                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 outline-none focus:border-[#3B30D1]"
                                        >
                                            <option value="">
                                                {editForm.assignees.length > 0
                                                    ? `${editForm.assignees.length} anggota dipilih...`
                                                    : "Pilih anggota tim..."}
                                            </option>
                                            {teamMembers.map((member) => {
                                                const isSelected =
                                                    editForm.assignees.some(
                                                        (a) =>
                                                            a.initials ===
                                                            member.initials,
                                                    );
                                                return (
                                                    <option
                                                        key={member.initials}
                                                        value={member.initials}
                                                    >
                                                        {isSelected ? "✓ " : ""}
                                                        {member.name} (
                                                        {member.initials})
                                                    </option>
                                                );
                                            })}
                                        </select>

                                        {editForm.assignees.length > 0 && (
                                            <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                                                {editForm.assignees.map(
                                                    (member) => (
                                                        <span
                                                            key={
                                                                member.initials
                                                            }
                                                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-100 text-[#3B30D1] text-[10px] font-semibold"
                                                        >
                                                            <span>
                                                                {member.name}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    toggleEditAssignee(
                                                                        member,
                                                                    )
                                                                }
                                                                aria-label={`Hapus ${member.name}`}
                                                                className="hover:text-rose-600"
                                                            >
                                                                ×
                                                            </button>
                                                        </span>
                                                    ),
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <span className="block text-[11px] font-bold text-slate-800 mb-1.5">
                                        Label / Tag (Opsional)
                                    </span>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        {AVAILABLE_TAGS.map((tag) => {
                                            const active =
                                                editForm.tags.includes(tag);
                                            return (
                                                <button
                                                    key={tag}
                                                    type="button"
                                                    onClick={() =>
                                                        toggleEditTag(tag)
                                                    }
                                                    className={`px-3 py-1 rounded-md text-[11px] font-medium border transition ${
                                                        active
                                                            ? "bg-indigo-50 border-[#3B30D1] text-[#3B30D1] font-semibold"
                                                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                                                    }`}
                                                >
                                                    {tag}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="pt-3 flex items-center justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setEditingTask(null)}
                                        className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={editProcessing}
                                        className="px-4 py-2 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] disabled:opacity-60 text-white text-xs font-semibold shadow-2xs transition"
                                    >
                                        {editProcessing
                                            ? "Menyimpan..."
                                            : "Simpan Perubahan"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
