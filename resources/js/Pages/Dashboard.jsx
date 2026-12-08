import { useEffect, useMemo, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    Bell,
    Calendar,
    CheckCircle2,
    Folder,
    FolderKanban,
    KeyRound,
    LayoutGrid,
    Lock,
    MoreVertical,
    Pencil,
    Plus,
    Search,
    SquareKanban,
    Trash2,
    User,
    Users,
    X,
} from "lucide-react";
import ProfileDropdown from "@/Components/ProfileDropdown";
import JoinProjectModal from "@/Components/JoinProjectModal";

export default function Dashboard({
    initialProjects = [],
    dashboardStats = null,
}) {
    const { props } = usePage();
    const userName = props?.auth?.user?.name || "Siti Rahma";

    const [projects, setProjects] = useState(
        Array.isArray(initialProjects) ? initialProjects : [],
    );
    const [activeFilter, setActiveFilter] = useState("Semua");
    const [searchQuery, setSearchQuery] = useState("");
    const [joinCodeInput, setJoinCodeInput] = useState("");
    const [feedbackMessage, setFeedbackMessage] = useState("");
    const [mobileBottomTab, setMobileBottomTab] = useState("dashboard");
    const [joinModalOpen, setJoinModalOpen] = useState(false);
    const [openMenuProjectId, setOpenMenuProjectId] = useState(null);
    const [joinProcessing, setJoinProcessing] = useState(false);
    const [joinError, setJoinError] = useState("");
    const [deniedProject, setDeniedProject] = useState(null);

    const handleEditProjectClick = (project) => {
        setOpenMenuProjectId(null);
        if (project?.is_owner) {
            router.visit(`/projects/${project.id}/edit`);
            return;
        }
        setDeniedProject(project);
    };

    useEffect(() => {
        if (Array.isArray(initialProjects)) {
            setProjects(initialProjects);
        }
    }, [initialProjects]);

    const activeProjectsCount =
        dashboardStats?.activeProjects ??
        projects.filter((p) => p.status === "Aktif").length;

    const inProgressTasksCount = useMemo(() => {
        if (typeof dashboardStats?.inProgressTasks === "number") {
            return dashboardStats.inProgressTasks;
        }
        return projects.reduce(
            (sum, p) => sum + (Number(p.inProgressTasksCount) || 0),
            0,
        );
    }, [dashboardStats?.inProgressTasks, projects]);

    const teamMembersCount = useMemo(() => {
        if (typeof dashboardStats?.teamMembers === "number") {
            return dashboardStats.teamMembers;
        }
        const ids = new Set();
        projects.forEach((p) => {
            (p.members || []).forEach((m) => {
                if (m?.id != null) ids.add(String(m.id));
                else if (m?.name) ids.add(m.name.trim().toLowerCase());
            });
        });
        return ids.size;
    }, [dashboardStats?.teamMembers, projects]);

    const handleOpenJoinModalWithCode = (e) => {
        e.preventDefault();
        setJoinError("");
        setJoinModalOpen(true);
    };

    const handleConfirmJoinProject = (code) => {
        setJoinError("");
        setJoinProcessing(true);

        router.post(
            "/projects/join",
            { join_code: code },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setJoinProcessing(false);
                    setJoinModalOpen(false);
                    setJoinCodeInput("");
                },
                onError: (errs) => {
                    setJoinProcessing(false);
                    setJoinError(
                        errs?.join_code ||
                            "Kode undangan tidak valid atau tidak ditemukan.",
                    );
                },
            },
        );
    };

    const handleDeleteProject = (project) => {
        setOpenMenuProjectId(null);
        if (!window.confirm(`Hapus proyek "${project.title}"?`)) return;

        router.delete(`/projects/${project.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setProjects((prev) => prev.filter((p) => p.id !== project.id));
                setFeedbackMessage(
                    `Proyek "${project.title}" berhasil dihapus.`,
                );
            },
        });
    };

    const filteredProjects = useMemo(() => {
        return projects.filter((project) => {
            const matchesFilter =
                activeFilter === "Semua" || project.status === activeFilter;
            const query = searchQuery.trim().toLowerCase();
            const matchesSearch =
                !query ||
                project.title.toLowerCase().includes(query) ||
                project.description.toLowerCase().includes(query) ||
                (project.tag || "").toLowerCase().includes(query);
            return matchesFilter && matchesSearch;
        });
    }, [projects, activeFilter, searchQuery]);

    const getStatusBadgeStyle = (status) => {
        if (status === "Aktif") {
            return "bg-indigo-50 text-[#3B30D1] border-indigo-100";
        }
        if (status === "Review") {
            return "bg-amber-50 text-amber-700 border-amber-100";
        }
        return "bg-slate-100 text-slate-600 border-slate-200/70";
    };

    const getProgressBarColor = (status) => {
        if (status === "Review") return "bg-amber-700";
        if (status === "Rencana") return "bg-slate-600";
        return "bg-[#3B30D1]";
    };

    const hasAnyProjects = projects.length > 0;

    return (
        <>
            {deniedProject && (
                <div
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setDeniedProject(null);
                        }
                    }}
                    className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
                >
                    <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200/90 p-6 shadow-2xl text-center">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3.5">
                            <Lock className="w-5 h-5" />
                        </div>

                        <h2 className="text-base font-bold text-slate-900">
                            Akses Dibatasi
                        </h2>
                        <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                            Maaf, Anda tidak memiliki izin untuk mengedit proyek
                            ini. Hanya pemilik (Owner) proyek yang dapat
                            mengubah detail atau pengaturan proyek.
                        </p>

                        <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-left space-y-1.5 text-xs">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-slate-500">
                                    Peran Anda:
                                </span>
                                <span className="font-bold text-slate-900">
                                    Anggota (Member)
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-slate-500">
                                    Akses Diperlukan:
                                </span>
                                <span className="font-bold text-slate-900">
                                    Owner Proyek
                                </span>
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setDeniedProject(null)}
                                className="px-4 py-2 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold transition"
                            >
                                Mengerti
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <Head title="Dashboard — TaskFlow" />

            <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col pb-20 md:pb-0">
                {/* TOPBAR DESKTOP */}
                <header className="hidden md:block sticky top-0 z-30 bg-white border-b border-slate-200/80">
                    <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-8">
                            <Link
                                href="/"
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
                                    className="px-3.5 py-1.5 rounded-lg bg-indigo-50/90 text-[#3B30D1] font-semibold"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href="/board"
                                    className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium transition"
                                >
                                    Papan Tugas
                                </Link>
                                <Link
                                    href="/team"
                                    className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium transition"
                                >
                                    Tim &amp; Undangan
                                </Link>
                            </nav>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="relative w-60">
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
                                Dashboard
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() =>
                                setFeedbackMessage(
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
                <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 md:pt-8 pb-8 space-y-6">
                    {feedbackMessage && (
                        <div className="rounded-xl border border-indigo-200 bg-indigo-50/90 px-4 py-3 flex items-center justify-between gap-3 text-xs text-indigo-900">
                            <span>{feedbackMessage}</span>
                            <button
                                type="button"
                                onClick={() => setFeedbackMessage("")}
                                className="text-indigo-600 hover:text-indigo-900"
                                aria-label="Tutup pesan"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {/* Greeting & Tombol Aksi Utama */}
                    <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="hidden md:block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
                                    IKHTISAR RUANG KERJA
                                </p>
                                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
                                    Halo, {userName}
                                </h1>
                                <p className="mt-1 text-xs md:text-sm text-slate-500">
                                    Pilih proyek atau buat ruang kerja baru
                                    <span className="hidden md:inline">
                                        {" "}
                                        untuk mulai berkolaborasi.
                                    </span>
                                </p>
                            </div>

                            <div className="md:hidden w-10 h-10 rounded-xl bg-indigo-50 text-[#3B30D1] flex items-center justify-center shrink-0">
                                <span className="text-base">👋</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 md:hidden">
                            <Link
                                href="/projects/create"
                                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold shadow-2xs transition"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Proyek Baru</span>
                            </Link>

                            <button
                                type="button"
                                onClick={() => setJoinModalOpen(true)}
                                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                            >
                                <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                                <span>Join Code</span>
                            </button>
                        </div>

                        <div className="hidden md:flex items-center gap-2.5 shrink-0">
                            <button
                                type="button"
                                onClick={() => {
                                    setJoinError("");
                                    setJoinModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                            >
                                <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                                <span>Masukkan Kode Undangan</span>
                            </button>

                            <Link
                                href="/projects/create"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold shadow-2xs transition"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Buat Proyek Baru</span>
                            </Link>
                        </div>
                    </section>

                    {/* Kartu Statistik Ringkas */}
                    <section className="grid grid-cols-3 gap-2.5 md:gap-0 md:rounded-xl md:border md:border-slate-200/80 md:bg-white md:divide-x md:divide-slate-100">
                        <div className="rounded-xl border border-slate-200/80 bg-white md:border-0 md:rounded-none p-3 md:p-5">
                            <div className="flex items-center justify-between gap-1 mb-2 md:mb-1">
                                <span className="md:hidden w-7 h-7 rounded-lg bg-indigo-50 text-[#3B30D1] flex items-center justify-center">
                                    <FolderKanban className="w-3.5 h-3.5" />
                                </span>
                                <span className="hidden md:inline text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    PROYEK AKTIF
                                </span>
                                <span className="md:hidden px-1.5 py-0.5 rounded bg-indigo-50 text-[#3B30D1] text-[10px] font-bold">
                                    {activeProjectsCount}
                                </span>
                            </div>

                            <div className="flex items-baseline gap-1.5 mt-1">
                                <span className="text-2xl md:text-3xl font-bold text-slate-900">
                                    {activeProjectsCount}
                                </span>
                                <span className="hidden md:inline text-xs text-slate-400">
                                    ruang aktif
                                </span>
                            </div>

                            <p className="md:hidden mt-1 text-[11px] text-slate-500 truncate">
                                Proyek Aktif
                            </p>
                        </div>

                        {/* KARTU TUGAS BERJALAN */}
                        <div className="rounded-xl border border-slate-200/80 bg-white md:border-0 md:rounded-none p-3 md:p-5">
                            <div className="flex items-center justify-between gap-1 mb-2 md:mb-1">
                                <span className="md:hidden w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                </span>
                                <span className="hidden md:inline text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    TUGAS BERJALAN
                                </span>
                                <span className="md:hidden px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[10px] font-semibold">
                                    {inProgressTasksCount}
                                </span>
                            </div>

                            <div className="flex items-baseline gap-1.5 mt-1">
                                <span className="text-2xl md:text-3xl font-bold text-slate-900">
                                    {inProgressTasksCount}
                                </span>
                                <span className="hidden md:inline text-xs text-slate-400">
                                    sedang diproses
                                </span>
                            </div>

                            <p className="md:hidden mt-1 text-[11px] text-slate-500 truncate">
                                Tugas Berjalan
                            </p>
                        </div>

                        {/* KARTU ANGGOTA TIM */}
                        <div className="rounded-xl border border-slate-200/80 bg-white md:border-0 md:rounded-none p-3 md:p-5">
                            <div className="flex items-center justify-between gap-1 mb-2 md:mb-1">
                                <span className="md:hidden w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                                    <Users className="w-3.5 h-3.5" />
                                </span>
                                <span className="hidden md:inline text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    ANGGOTA TIM
                                </span>
                                <span className="md:hidden px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                    {teamMembersCount}
                                </span>
                            </div>

                            <div className="flex items-baseline gap-1.5 mt-1">
                                <span className="text-2xl md:text-3xl font-bold text-slate-900">
                                    {teamMembersCount}
                                </span>
                                <span className="hidden md:inline text-xs text-slate-400">
                                    rekan aktif
                                </span>
                            </div>

                            <p className="md:hidden mt-1 text-[11px] text-slate-500 truncate">
                                Anggota Tim
                            </p>
                        </div>
                    </section>

                    {/* Daftar Proyek atau Empty State */}
                    {!hasAnyProjects ? (
                        <section
                            id="daftar-proyek"
                            className="rounded-2xl border border-slate-200/80 bg-white py-14 px-6 text-center shadow-[0_2px_10px_rgba(15,23,42,0.02)]"
                        >
                            <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-[#3B30D1] flex items-center justify-center mx-auto mb-4">
                                <Folder className="w-6 h-6" />
                            </div>

                            <h2 className="text-base sm:text-lg font-bold text-slate-900">
                                Belum ada proyek yang diikuti
                            </h2>

                            <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                                Mulai dengan membuat proyek baru sebagai Project
                                Owner, atau masukkan 6-digit Join Code untuk
                                bergabung ke ruang kerja tim Anda.
                            </p>

                            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                                <Link
                                    href="/projects/create"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold shadow-2xs transition"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span> Buat Proyek Baru</span>
                                </Link>

                                <button
                                    type="button"
                                    onClick={() => setJoinModalOpen(true)}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                                >
                                    <span>Masukkan Join Code</span>
                                </button>
                            </div>
                        </section>
                    ) : (
                        <section id="daftar-proyek" className="space-y-4">
                            <div className="hidden md:flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2.5">
                                    <h2 className="text-base font-bold text-slate-900">
                                        Daftar Proyek
                                    </h2>
                                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">
                                        {projects.length} Total
                                    </span>
                                </div>

                                <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
                                    {["Semua", "Aktif", "Review"].map((tab) => (
                                        <button
                                            key={tab}
                                            type="button"
                                            onClick={() => setActiveFilter(tab)}
                                            className={`px-3 py-1 rounded-md font-medium transition ${
                                                activeFilter === tab
                                                    ? "bg-slate-100 text-slate-900 font-semibold"
                                                    : "text-slate-500 hover:text-slate-800"
                                            }`}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-3 md:hidden rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 text-xs">
                                {["Semua", "Aktif", "Review"].map((tab) => (
                                    <button
                                        key={tab}
                                        type="button"
                                        onClick={() => setActiveFilter(tab)}
                                        className={`py-2 rounded-lg font-medium transition ${
                                            activeFilter === tab
                                                ? "bg-white text-slate-900 font-semibold shadow-2xs"
                                                : "text-slate-500"
                                        }`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </div>

                            {filteredProjects.length === 0 ? (
                                <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center">
                                    <p className="text-sm font-semibold text-slate-800">
                                        Belum ada proyek pada filter ini.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {filteredProjects.map((project) => (
                                        <article
                                            key={project.id}
                                            onClick={() =>
                                                router.visit(
                                                    `/projects/${project.id}/board`,
                                                )
                                            }
                                            className="relative cursor-pointer rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.02)] hover:border-indigo-300 transition flex flex-col justify-between"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2 mb-3">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span
                                                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadgeStyle(
                                                                project.status,
                                                            )}`}
                                                        >
                                                            {project.status}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                router.visit(
                                                                    `/team/${encodeURIComponent(project.joinCode)}`,
                                                                );
                                                            }}
                                                            title="Kelola Tim & Undangan proyek ini"
                                                            className="px-2 py-0.5 rounded bg-indigo-50/70 hover:bg-indigo-100 text-[#3B30D1] font-mono text-[10px] font-semibold transition"
                                                        >
                                                            {project.joinCode}
                                                        </button>
                                                    </div>

                                                    <div
                                                        className="relative"
                                                        onClick={(e) =>
                                                            e.stopPropagation()
                                                        }
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setOpenMenuProjectId(
                                                                    (prev) =>
                                                                        prev ===
                                                                        project.id
                                                                            ? null
                                                                            : project.id,
                                                                )
                                                            }
                                                            aria-label={`Opsi proyek ${project.title}`}
                                                            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                                                        >
                                                            <MoreVertical className="w-4 h-4" />
                                                        </button>

                                                        {openMenuProjectId ===
                                                            project.id && (
                                                            <div className="absolute right-0 mt-1 w-32 rounded-xl border border-slate-200 bg-white py-1 shadow-lg z-20 text-xs">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleEditProjectClick(
                                                                            project,
                                                                        )
                                                                    }
                                                                    className="w-full flex items-center gap-2 px-3 py-1.5 text-slate-700 hover:bg-slate-50 font-medium text-left"
                                                                >
                                                                    <Pencil className="w-3.5 h-3.5 text-slate-500" />
                                                                    <span>
                                                                        Edit
                                                                    </span>
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleDeleteProject(
                                                                            project,
                                                                        )
                                                                    }
                                                                    className="w-full flex items-center gap-2 px-3 py-1.5 text-rose-600 hover:bg-rose-50 font-medium text-left"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" />
                                                                    <span>
                                                                        Hapus
                                                                    </span>
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                                                    {project.title}
                                                </h3>
                                                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                                                    {project.description}
                                                </p>
                                            </div>

                                            <div className="mt-5">
                                                <div className="flex items-center justify-between text-[11px] mb-1.5">
                                                    <span className="text-slate-500">
                                                        Kemajuan
                                                    </span>
                                                    <span className="font-bold text-slate-800">
                                                        {project.progress ?? 0}%
                                                    </span>
                                                </div>

                                                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full transition-all duration-300 ${getProgressBarColor(
                                                            project.status,
                                                        )}`}
                                                        style={{
                                                            width: `${project.progress ?? 0}%`,
                                                        }}
                                                    />
                                                </div>

                                                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                                                    <div className="flex items-center -space-x-1.5">
                                                        {(
                                                            project.members ||
                                                            []
                                                        ).map((member, idx) => (
                                                            <span
                                                                key={`${project.id}-${member.initials}-${idx}`}
                                                                className={`w-6 h-6 rounded-full ring-2 ring-white text-[10px] font-bold flex items-center justify-center ${member.color}`}
                                                            >
                                                                {
                                                                    member.initials
                                                                }
                                                            </span>
                                                        ))}
                                                    </div>

                                                    <div className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                                                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                                        <span>
                                                            {project.deadline}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {/* BLOK JOIN KODE UNDANGAN PROYEK */}
                    <section
                        id="kolaborasi-instan"
                        className="rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5"
                    >
                        <form
                            onSubmit={handleOpenJoinModalWithCode}
                            className="flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                            <div>
                                <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                    <Users className="w-3 h-3" />
                                    <span>Kolaborasi Instan</span>
                                </span>
                                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                                    Punya Kode Undangan Proyek?
                                </h3>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Masukkan token akses 6-karakter yang
                                    dibagikan oleh manajer proyek untuk langsung
                                    terhubung dengan workspace.
                                </p>
                            </div>

                            <div className="flex items-center gap-2 w-full md:w-auto">
                                <input
                                    type="text"
                                    value={joinCodeInput}
                                    onChange={(e) =>
                                        setJoinCodeInput(e.target.value)
                                    }
                                    placeholder="CTH: TF9204"
                                    className="flex-1 md:w-44 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1] text-xs font-mono uppercase tracking-wider outline-none transition"
                                />
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold shrink-0 transition"
                                >
                                    Gabung
                                </button>
                            </div>
                        </form>
                    </section>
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
                        <button
                            type="button"
                            onClick={() => setMobileBottomTab("dashboard")}
                            className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium transition ${
                                mobileBottomTab === "dashboard"
                                    ? "text-[#3B30D1] font-semibold"
                                    : "text-slate-500"
                            }`}
                        >
                            <LayoutGrid className="w-4 h-4 mb-0.5" />
                            <span>Dashboard</span>
                        </button>

                        <Link
                            href="/board"
                            onClick={() => setMobileBottomTab("papan")}
                            className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium transition ${
                                mobileBottomTab === "papan"
                                    ? "text-[#3B30D1] font-semibold"
                                    : "text-slate-500"
                            }`}
                        >
                            <SquareKanban className="w-4 h-4 mb-0.5" />
                            <span>Papan</span>
                        </Link>

                        <Link
                            href="/team"
                            onClick={() => setMobileBottomTab("tim")}
                            className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium transition ${
                                mobileBottomTab === "tim"
                                    ? "text-[#3B30D1] font-semibold"
                                    : "text-slate-500"
                            }`}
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

                <JoinProjectModal
                    open={joinModalOpen}
                    onClose={() => {
                        setJoinModalOpen(false);
                        setJoinError("");
                    }}
                    initialCode={joinCodeInput}
                    processing={joinProcessing}
                    errorMessage={joinError}
                    onSubmitCode={handleConfirmJoinProject}
                />
            </div>
        </>
    );
}
