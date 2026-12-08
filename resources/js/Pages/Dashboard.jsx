import { useMemo, useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import {
    Bell,
    Calendar,
    CheckCircle2,
    FolderKanban,
    KeyRound,
    LayoutGrid,
    MoreVertical,
    Plus,
    Search,
    SquareKanban,
    User,
    Users,
    X,
} from "lucide-react";
import ProfileDropdown from "@/Components/ProfileDropdown";

const INITIAL_PROJECTS = [
    {
        id: 1,
        title: "Revamp Portal E-Commerce",
        description:
            "Penyegaran antarmuka transaksi kasir, sistem checkout multi-tahap, dan perbaikan performa katalog produk.",
        shortDescription: "Peningkatan konversi checkout mobile dan migrasi...",
        status: "Aktif",
        tag: "Prioritas Tinggi",
        progressLabel: "Progress sprint",
        progress: 68,
        deadline: "25 Des 2025",
        joinCode: "TF9204",
        members: [
            { initials: "SR", color: "bg-indigo-100 text-indigo-700" },
            { initials: "AR", color: "bg-emerald-100 text-emerald-700" },
            { initials: "BK", color: "bg-amber-100 text-amber-700" },
        ],
        extraCount: "+3",
    },
    {
        id: 2,
        title: "Aplikasi Mobile Kasir Pintar",
        description:
            "Aplikasi tablet untuk pencatatan struk instan, sinkronisasi offline-first, dan manajemen meja restoran.",
        shortDescription:
            "Sinkronisasi transaksi offline dan modul printer str...",
        status: "Aktif",
        tag: "Sprint #3",
        progressLabel: "Progress sprint",
        progress: 42,
        deadline: "15 Jan 2026",
        joinCode: "TF8410",
        members: [
            { initials: "SR", color: "bg-indigo-100 text-indigo-700" },
            { initials: "MF", color: "bg-sky-100 text-sky-700" },
        ],
        extraCount: "+1",
    },
    {
        id: 3,
        title: "Integrasi Payment Gateway QRIS",
        description:
            "Uji coba settlement otomatis, verifikasi webhook transaksi instan, dan penanganan status timeout pembayaran.",
        shortDescription: "Pengujian endpoint webhook dinamis dan verifikas...",
        status: "Review",
        tag: "Quality Assurance",
        progressLabel: "Progress verifikasi",
        progress: 90,
        deadline: "28 Nov 2025",
        joinCode: "TF5129",
        members: [
            { initials: "SR", color: "bg-slate-200 text-slate-700" },
            { initials: "BK", color: "bg-amber-100 text-amber-700" },
        ],
        extraCount: null,
    },
    {
        id: 4,
        title: "Sistem Inventaris Gudang",
        description:
            "Perencanaan arsitektur pemindaian barcode batch, alur transfer antar-depo logistik, serta batas stok darurat.",
        shortDescription:
            "Desain arsitektur database multi-lokasi dan otoma...",
        status: "Rencana",
        tag: "Drafting",
        progressLabel: "Progress",
        progress: 15,
        deadline: "10 Feb 2026",
        joinCode: "TF3308",
        members: [
            { initials: "AR", color: "bg-emerald-100 text-emerald-700" },
            { initials: "MF", color: "bg-sky-100 text-sky-700" },
        ],
        extraCount: "+2",
    },
];

export default function Dashboard() {
    const { props } = usePage();
    const userName = props?.auth?.user?.name || "Siti Rahma";

    const [projects, setProjects] = useState(INITIAL_PROJECTS);
    const [activeFilter, setActiveFilter] = useState("Semua");
    const [searchQuery, setSearchQuery] = useState("");
    const [joinCodeInput, setJoinCodeInput] = useState("");
    const [feedbackMessage, setFeedbackMessage] = useState("");
    const [mobileBottomTab, setMobileBottomTab] = useState("dashboard");

    // Modal state untuk Buat Proyek Baru
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [newProjectTitle, setNewProjectTitle] = useState("");
    const [newProjectDesc, setNewProjectDesc] = useState("");
    const [newProjectDeadline, setNewProjectDeadline] = useState("30 Mar 2026");

    const filteredProjects = useMemo(() => {
        return projects.filter((project) => {
            const matchesFilter =
                activeFilter === "Semua" || project.status === activeFilter;
            const query = searchQuery.trim().toLowerCase();
            const matchesSearch =
                !query ||
                project.title.toLowerCase().includes(query) ||
                project.description.toLowerCase().includes(query) ||
                project.tag.toLowerCase().includes(query);
            return matchesFilter && matchesSearch;
        });
    }, [projects, activeFilter, searchQuery]);

    const activeProjectsCount = projects.filter(
        (p) => p.status === "Aktif",
    ).length;

    const handleCreateProject = (e) => {
        e.preventDefault();
        if (!newProjectTitle.trim()) return;

        const randomCode = `TF${Math.floor(1000 + Math.random() * 9000)}`;
        const created = {
            id: Date.now(),
            title: newProjectTitle.trim(),
            description:
                newProjectDesc.trim() ||
                "Ruang kerja proyek baru yang dibuat langsung dari dashboard TaskFlow.",
            shortDescription:
                newProjectDesc.trim() ||
                "Ruang kerja proyek baru di dashboard...",
            status: "Aktif",
            tag: "Sprint #1",
            progressLabel: "Progress sprint",
            progress: 10,
            deadline: newProjectDeadline || "30 Mar 2026",
            joinCode: randomCode,
            members: [
                {
                    initials: userName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase(),
                    color: "bg-indigo-100 text-indigo-700",
                },
            ],
            extraCount: null,
        };

        setProjects((prev) => [created, ...prev]);
        setNewProjectTitle("");
        setNewProjectDesc("");
        setIsCreateModalOpen(false);
        setFeedbackMessage(
            `Proyek "${created.title}" berhasil dibuat dengan kode ${created.joinCode}.`,
        );
    };

    const handleJoinByCode = (e) => {
        e.preventDefault();
        const cleaned = joinCodeInput.trim().toUpperCase();
        if (!cleaned) {
            setFeedbackMessage(
                "Masukkan kode undangan proyek terlebih dahulu.",
            );
            return;
        }

        const matched = projects.find(
            (p) => p.joinCode.replace("-", "") === cleaned.replace("-", ""),
        );

        if (matched) {
            setFeedbackMessage(
                `Berhasil terhubung ke ruang kerja "${matched.title}" (${matched.joinCode}).`,
            );
        } else {
            const joinedProject = {
                id: Date.now(),
                title: `Proyek Tim (${cleaned})`,
                description:
                    "Ruang kerja kolaborasi tim yang diikuti melalui kode undangan.",
                shortDescription:
                    "Ruang kerja tim yang diikuti via kode undangan...",
                status: "Aktif",
                tag: "Tim Kolaborasi",
                progressLabel: "Progress sprint",
                progress: 25,
                deadline: "15 Apr 2026",
                joinCode: cleaned,
                members: [
                    { initials: "SR", color: "bg-indigo-100 text-indigo-700" },
                ],
                extraCount: "+2",
            };
            setProjects((prev) => [joinedProject, ...prev]);
            setFeedbackMessage(
                `Berhasil bergabung ke proyek dengan kode ${cleaned}.`,
            );
        }

        setJoinCodeInput("");
    };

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

    return (
        <>
            <Head title="Dashboard — TaskFlow" />

            <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col pb-20 md:pb-0">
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
                                <a
                                    href="#daftar-proyek"
                                    className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium transition"
                                >
                                    Papan Tugas
                                </a>
                                <a
                                    href="#kolaborasi-instan"
                                    className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium transition"
                                >
                                    Tim &amp; Undangan
                                </a>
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

                            <button
                                type="button"
                                onClick={() => setIsCreateModalOpen(true)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Proyek</span>
                            </button>

                            <ProfileDropdown />
                        </div>
                    </div>
                </header>

                {/* =========================================================
                    KONTEN UTAMA
                   ========================================================= */}
                <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 md:pt-8 pb-8 space-y-6">
                    {/* Notifikasi Feedback Singkat */}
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

                            {/* Ikon Gelombang Sapaan di Mobile */}
                            <div className="md:hidden w-10 h-10 rounded-xl bg-indigo-50 text-[#3B30D1] flex items-center justify-center shrink-0">
                                <span className="text-base">👋</span>
                            </div>
                        </div>

                        {/* Tombol Aksi Mobile (2 kolom berdampingan) */}
                        <div className="grid grid-cols-2 gap-2.5 md:hidden">
                            <button
                                type="button"
                                onClick={() => setIsCreateModalOpen(true)}
                                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold shadow-2xs transition"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Proyek Baru</span>
                            </button>

                            <a
                                href="#kolaborasi-instan"
                                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                            >
                                <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                                <span>Join Code</span>
                            </a>
                        </div>

                        {/* Tombol Aksi Desktop */}
                        <div className="hidden md:flex items-center gap-2.5 shrink-0">
                            <a
                                href="#kolaborasi-instan"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                            >
                                <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                                <span>Masukkan Kode Undangan</span>
                            </a>

                            <button
                                type="button"
                                onClick={() => setIsCreateModalOpen(true)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold shadow-2xs transition"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Buat Proyek Baru</span>
                            </button>
                        </div>
                    </section>

                    {/* =========================================================
                        KARTU STATISTIK RINGKAS
                       ========================================================= */}
                    <section className="grid grid-cols-3 gap-2.5 md:gap-0 md:rounded-xl md:border md:border-slate-200/80 md:bg-white md:divide-x md:divide-slate-100">
                        {/* Stat 1: Proyek Aktif */}
                        <div className="rounded-xl border border-slate-200/80 bg-white md:border-0 md:rounded-none p-3 md:p-5">
                            <div className="flex items-center justify-between gap-1 mb-2 md:mb-1">
                                <span className="md:hidden w-7 h-7 rounded-lg bg-indigo-50 text-[#3B30D1] flex items-center justify-center">
                                    <FolderKanban className="w-3.5 h-3.5" />
                                </span>
                                <span className="hidden md:inline text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    PROYEK AKTIF
                                </span>
                                <span className="md:hidden px-1.5 py-0.5 rounded bg-indigo-50 text-[#3B30D1] text-[10px] font-bold">
                                    +2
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

                        {/* Stat 2: Tugas Berjalan */}
                        <div className="rounded-xl border border-slate-200/80 bg-white md:border-0 md:rounded-none p-3 md:p-5">
                            <div className="flex items-center justify-between gap-1 mb-2 md:mb-1">
                                <span className="md:hidden w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                </span>
                                <span className="hidden md:inline text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    TUGAS BERJALAN
                                </span>
                                <span className="md:hidden px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[10px] font-semibold">
                                    Aktif
                                </span>
                            </div>

                            <div className="flex items-baseline gap-1.5 mt-1">
                                <span className="text-2xl md:text-3xl font-bold text-slate-900">
                                    18
                                </span>
                                <span className="hidden md:inline text-xs text-slate-400">
                                    sedang diproses
                                </span>
                            </div>

                            <p className="md:hidden mt-1 text-[11px] text-slate-500 truncate">
                                Tugas Berjalan
                            </p>
                        </div>

                        {/* Stat 3: Anggota Tim */}
                        <div className="rounded-xl border border-slate-200/80 bg-white md:border-0 md:rounded-none p-3 md:p-5">
                            <div className="flex items-center justify-between gap-1 mb-2 md:mb-1">
                                <span className="md:hidden w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                                    <Users className="w-3.5 h-3.5" />
                                </span>
                                <span className="hidden md:inline text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    ANGGOTA TIM
                                </span>
                                <span className="md:hidden px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                    Tim
                                </span>
                            </div>

                            <div className="flex items-baseline gap-1.5 mt-1">
                                <span className="text-2xl md:text-3xl font-bold text-slate-900">
                                    5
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

                    {/* =========================================================
                        HEADER DAFTAR PROYEK & FILTER TAB
                       ========================================================= */}
                    <section id="daftar-proyek" className="space-y-4">
                        {/* Header Desktop */}
                        <div className="hidden md:flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2.5">
                                <h2 className="text-base font-bold text-slate-900">
                                    Daftar Proyek
                                </h2>
                                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">
                                    {filteredProjects.length} Total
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

                        {/* Filter Tab Mobile (Full width 3 tab) */}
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

                        {/* Grid Kartu Proyek */}
                        {filteredProjects.length === 0 ? (
                            <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center">
                                <p className="text-sm font-semibold text-slate-800">
                                    Belum ada proyek pada filter ini.
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Coba ganti tab filter atau buat proyek baru.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {filteredProjects.map((project) => (
                                    <article
                                        key={project.id}
                                        className="rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.02)] hover:border-slate-300 transition flex flex-col justify-between"
                                    >
                                        <div>
                                            {/* Baris Atas: Badge Status & Opsi */}
                                            <div className="flex items-center justify-between gap-2 mb-3">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span
                                                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadgeStyle(
                                                            project.status,
                                                        )}`}
                                                    >
                                                        {project.status}
                                                    </span>
                                                    <span className="md:hidden text-[11px] text-slate-400">
                                                        {project.tag}
                                                    </span>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setFeedbackMessage(
                                                            `${project.title} — Kode Join: ${project.joinCode}`,
                                                        )
                                                    }
                                                    aria-label={`Opsi proyek ${project.title}`}
                                                    className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                                                >
                                                    <MoreVertical className="w-4 h-4" />
                                                </button>
                                            </div>

                                            {/* Judul & Deskripsi */}
                                            <h3 className="text-sm sm:text-base font-bold text-slate-900">
                                                {project.title}
                                            </h3>
                                            <p className="mt-1 text-xs text-slate-500 leading-relaxed md:hidden">
                                                {project.shortDescription}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500 leading-relaxed hidden md:block">
                                                {project.description}
                                            </p>
                                        </div>

                                        {/* Progress Bar & Footer Kartu */}
                                        <div className="mt-5">
                                            <div className="flex items-center justify-between text-[11px] mb-1.5">
                                                <span className="text-slate-400 md:hidden">
                                                    {project.progressLabel}
                                                </span>
                                                <span className="text-slate-500 hidden md:inline">
                                                    Kemajuan
                                                </span>
                                                <span className="font-bold text-slate-800">
                                                    {project.progress}%
                                                </span>
                                            </div>

                                            <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-300 ${getProgressBarColor(
                                                        project.status,
                                                    )}`}
                                                    style={{
                                                        width: `${project.progress}%`,
                                                    }}
                                                />
                                            </div>

                                            {/* Avatar Anggota & Tenggat */}
                                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                                                <div className="flex items-center -space-x-1.5">
                                                    {project.members.map(
                                                        (member, idx) => (
                                                            <span
                                                                key={`${project.id}-${member.initials}-${idx}`}
                                                                className={`w-6 h-6 rounded-full ring-2 ring-white text-[10px] font-bold flex items-center justify-center ${member.color}`}
                                                            >
                                                                {
                                                                    member.initials
                                                                }
                                                            </span>
                                                        ),
                                                    )}
                                                    {project.extraCount && (
                                                        <span className="w-6 h-6 rounded-full ring-2 ring-white bg-indigo-50 text-[#3B30D1] text-[10px] font-bold flex items-center justify-center">
                                                            {project.extraCount}
                                                        </span>
                                                    )}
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

                    {/* =========================================================
                        BLOK JOIN KODE UNDANGAN PROYEK
                       ========================================================= */}
                    <section
                        id="kolaborasi-instan"
                        className="rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5"
                    >
                        <form
                            onSubmit={handleJoinByCode}
                            className="flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                            <div className="flex items-start gap-3">
                                <div className="md:hidden w-9 h-9 rounded-lg bg-indigo-50 text-[#3B30D1] flex items-center justify-center shrink-0 mt-0.5">
                                    <KeyRound className="w-4 h-4" />
                                </div>
                                <div>
                                    <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                        <Users className="w-3 h-3" />
                                        <span>Kolaborasi Instan</span>
                                    </span>
                                    <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                                        Punya Kode Undangan Proyek?
                                    </h3>
                                    <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 md:hidden">
                                        Masukkan 6 digit kode yang dibagikan
                                        admin tim
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500 hidden md:block">
                                        Masukkan token akses 6-karakter yang
                                        dibagikan oleh manajer proyek untuk
                                        langsung terhubung dengan workspace.
                                    </p>
                                </div>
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

                {/* =========================================================
                    FOOTER DESKTOP (md ke atas)
                   ========================================================= */}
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

                {/* =========================================================
                    BOTTOM NAVIGATION BAR MOBILE (< md)
                   ========================================================= */}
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

                        <a
                            href="#daftar-proyek"
                            onClick={() => setMobileBottomTab("papan")}
                            className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium transition ${
                                mobileBottomTab === "papan"
                                    ? "text-[#3B30D1] font-semibold"
                                    : "text-slate-500"
                            }`}
                        >
                            <SquareKanban className="w-4 h-4 mb-0.5" />
                            <span>Papan</span>
                        </a>

                        <a
                            href="#kolaborasi-instan"
                            onClick={() => setMobileBottomTab("tim")}
                            className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium transition ${
                                mobileBottomTab === "tim"
                                    ? "text-[#3B30D1] font-semibold"
                                    : "text-slate-500"
                            }`}
                        >
                            <Users className="w-4 h-4 mb-0.5" />
                            <span>Tim</span>
                        </a>

                        <Link
                            href="/profile"
                            className="flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium text-slate-500 hover:text-slate-900 transition"
                        >
                            <User className="w-4 h-4 mb-0.5" />
                            <span>Profil</span>
                        </Link>
                    </div>
                </nav>

                {/* =========================================================
                    MODAL BUAT PROYEK BARU
                   ========================================================= */}
                {isCreateModalOpen && (
                    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
                        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-xl">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-base font-bold text-slate-900">
                                    Buat Proyek Baru
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <form
                                onSubmit={handleCreateProject}
                                className="space-y-4"
                            >
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Nama Proyek
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={newProjectTitle}
                                        onChange={(e) =>
                                            setNewProjectTitle(e.target.value)
                                        }
                                        placeholder="Contoh: Redesign Landing Page"
                                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1] outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Deskripsi Singkat
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={newProjectDesc}
                                        onChange={(e) =>
                                            setNewProjectDesc(e.target.value)
                                        }
                                        placeholder="Ringkasan tujuan dan ruang lingkup proyek..."
                                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1] outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Tenggat Waktu (Deadline)
                                    </label>
                                    <input
                                        type="text"
                                        value={newProjectDeadline}
                                        onChange={(e) =>
                                            setNewProjectDeadline(
                                                e.target.value,
                                            )
                                        }
                                        placeholder="30 Mar 2026"
                                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1] outline-none"
                                    />
                                </div>

                                <div className="pt-2 flex items-center justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setIsCreateModalOpen(false)
                                        }
                                        className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold"
                                    >
                                        Simpan Proyek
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
