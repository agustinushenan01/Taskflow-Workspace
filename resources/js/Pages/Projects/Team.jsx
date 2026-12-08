import { useEffect, useMemo, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import ProfileDropdown from "@/Components/ProfileDropdown";
import {
    AlertTriangle,
    Bell,
    Check,
    ChevronDown,
    Clock,
    Copy,
    Folder,
    Info,
    KeyRound,
    LayoutGrid,
    Link2,
    Lock,
    Mail,
    MoreVertical,
    Plus,
    RefreshCw,
    Search,
    Send,
    SquareKanban,
    Trash2,
    User,
    UserPlus,
    Users,
    X,
} from "lucide-react";

const ROLE_OPTIONS_DESKTOP = [
    "Anggota (Editor)",
    "Administrator",
    "Anggota (Viewer)",
];

const ROLE_OPTIONS_MOBILE = [
    "Anggota (Mengupdate Tugas)",
    "Anggota (Melihat & Mengupdate Tugas)",
    "Administrator",
];

export default function Team({ activeProject = null, projects = [] }) {
    const { props } = usePage();
    const flashSuccess = props?.flash?.success || "";

    const [copiedCode, setCopiedCode] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [memberFilter, setMemberFilter] = useState("all"); // all | online | owner
    const [inviteIdentifier, setInviteIdentifier] = useState("");
    const [inviteRoleDesktop, setInviteRoleDesktop] =
        useState("Anggota (Editor)");
    const [inviteRoleMobile, setInviteRoleMobile] = useState(
        "Anggota (Melihat & Mengupdate Tugas)",
    );
    const [submittingInvite, setSubmittingInvite] = useState(false);
    const [resettingCode, setResettingCode] = useState(false);
    const [feedback, setFeedback] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [openMemberMenuId, setOpenMemberMenuId] = useState(null);
    const [memberToRemove, setMemberToRemove] = useState(null);
    const [removingMember, setRemovingMember] = useState(false);

    useEffect(() => {
        if (flashSuccess) {
            setFeedback(flashSuccess);
            setErrorMsg("");
        }
    }, [flashSuccess]);

    useEffect(() => {
        if (!openMemberMenuId) return;
        const closeMenu = () => setOpenMemberMenuId(null);
        document.addEventListener("click", closeMenu);
        return () => document.removeEventListener("click", closeMenu);
    }, [openMemberMenuId]);

    const handleRemoveMember = (member) => {
        setOpenMemberMenuId(null);
        if (!activeProject?.id || member.is_owner_row) return;
        setMemberToRemove(member);
    };

    const confirmRemoveMember = () => {
        if (
            !activeProject?.id ||
            !memberToRemove ||
            memberToRemove.is_owner_row
        ) {
            return;
        }

        setRemovingMember(true);
        router.delete(
            `/projects/${activeProject.id}/members/${memberToRemove.id}`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    setRemovingMember(false);
                    setMemberToRemove(null);
                },
                onError: () => {
                    setRemovingMember(false);
                },
            },
        );
    };

    const joinCode = activeProject?.join_code || "TF-94K2L";
    const isOwner = Boolean(activeProject?.is_owner);
    const members = useMemo(
        () =>
            Array.isArray(activeProject?.members) ? activeProject.members : [],
        [activeProject?.members],
    );
    const invitations = useMemo(
        () =>
            Array.isArray(activeProject?.invitations)
                ? activeProject.invitations
                : [],
        [activeProject?.invitations],
    );

    const handleCopyCode = () => {
        navigator.clipboard?.writeText(joinCode);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
    };

    const handleResetCode = () => {
        if (!activeProject?.id) return;
        if (!isOwner) {
            setErrorMsg("Hanya Owner proyek yang dapat mereset kode undangan.");
            return;
        }
        setResettingCode(true);
        setErrorMsg("");
        router.post(
            `/projects/${activeProject.id}/reset-code`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setResettingCode(false),
            },
        );
    };

    const handleInviteSubmit = (e, roleValue) => {
        e.preventDefault();
        if (!activeProject?.id) return;
        const trimmed = inviteIdentifier.trim();
        if (!trimmed) {
            setErrorMsg("Masukkan email atau username terlebih dahulu.");
            return;
        }
        if (!isOwner) {
            setErrorMsg("Hanya Owner proyek yang dapat mengirim undangan.");
            return;
        }

        setSubmittingInvite(true);
        setErrorMsg("");

        router.post(
            `/projects/${activeProject.id}/invite`,
            {
                identifier: trimmed,
                role: roleValue,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setInviteIdentifier("");
                    setSubmittingInvite(false);
                },
                onError: (errs) => {
                    setSubmittingInvite(false);
                    setErrorMsg(errs?.identifier || "Gagal mengirim undangan.");
                },
            },
        );
    };

    const handleResendInvitation = (invitationId) => {
        if (!activeProject?.id) return;
        router.post(
            `/projects/${activeProject.id}/invitations/${invitationId}/resend`,
            {},
            { preserveScroll: true },
        );
    };

    const handleCancelInvitation = (invitationId) => {
        if (!activeProject?.id) return;
        router.delete(
            `/projects/${activeProject.id}/invitations/${invitationId}`,
            { preserveScroll: true },
        );
    };

    const filteredMembers = useMemo(() => {
        return members.filter((m) => {
            if (memberFilter === "online" && !m.is_online) return false;
            if (memberFilter === "owner" && !m.is_owner_row) return false;

            const q = searchQuery.trim().toLowerCase();
            if (!q) return true;
            return (
                (m.name || "").toLowerCase().includes(q) ||
                (m.email || "").toLowerCase().includes(q) ||
                (m.role_badge || "").toLowerCase().includes(q)
            );
        });
    }, [members, memberFilter, searchQuery]);

    const cycleMemberFilter = () => {
        setMemberFilter((prev) =>
            prev === "all" ? "online" : prev === "online" ? "owner" : "all",
        );
    };

    return (
        <>
            <Head title="Tim & Undangan — TaskFlow" />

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
                                    href={
                                        activeProject?.id
                                            ? `/projects/${activeProject.id}/board`
                                            : "/board"
                                    }
                                    className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium transition"
                                >
                                    Papan Tugas
                                </Link>
                                <Link
                                    href="/team"
                                    className="px-3.5 py-1.5 rounded-lg bg-indigo-50/90 text-[#3B30D1] font-semibold"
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
                                Tim
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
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
                    {(feedback || errorMsg) && (
                        <div
                            className={`rounded-xl border px-4 py-2.5 flex items-center justify-between gap-3 text-xs ${
                                errorMsg
                                    ? "border-rose-200 bg-rose-50 text-rose-800"
                                    : "border-indigo-200 bg-indigo-50/90 text-indigo-900"
                            }`}
                        >
                            <span>{errorMsg || feedback}</span>
                            <button
                                type="button"
                                onClick={() => {
                                    setFeedback("");
                                    setErrorMsg("");
                                }}
                                aria-label="Tutup pesan"
                                className="opacity-70 hover:opacity-100"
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
                                Belum ada proyek aktif
                            </h1>
                            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                                Buat proyek baru untuk mengelola anggota tim dan
                                kode undangan.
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
                            {/* HEADER HALAMAN */}
                            <section className="space-y-2.5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emerald-200/80 bg-emerald-50/70 text-emerald-700 text-[11px] font-semibold">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                        <span>
                                            Paket Tim Aktif:{" "}
                                            <strong className="md:hidden font-bold">
                                                Enterprise
                                            </strong>
                                            <span className="hidden md:inline">
                                                Enterprise Workspace
                                            </span>
                                        </span>
                                    </span>

                                    <div className="flex items-center gap-2">
                                        <span className="md:hidden text-[11px] font-semibold text-slate-400">
                                            {members.length} dari 20 Kursi
                                        </span>

                                        {projects.length > 1 && (
                                            <div className="relative">
                                                <select
                                                    aria-label="Pilih proyek"
                                                    value={activeProject.id}
                                                    onChange={(e) =>
                                                        router.visit(
                                                            `/projects/${e.target.value}/team`,
                                                        )
                                                    }
                                                    className="appearance-none pl-2.5 pr-7 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-medium text-slate-700 outline-none cursor-pointer"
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
                                </div>

                                <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
                                    <div>
                                        <p className="hidden md:block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
                                            WORKSPACE GOVERNANCE
                                        </p>
                                        <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
                                            Anggota Tim &amp; Akses
                                        </h1>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            Kelola kolaborator dan bagikan kode
                                            undangan proyek secara instan.
                                        </p>
                                    </div>

                                    <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                        <span>
                                            Paket Tim Aktif: Enterprise
                                            Workspace
                                        </span>
                                    </span>
                                </div>
                            </section>

                            {/* GRID 2 KOLOM DESKTOP: KODE UNDANGAN & UNDANG VIA EMAIL */}
                            <section className="hidden md:grid grid-cols-2 gap-4">
                                <div className="rounded-xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-3">
                                            <h2 className="text-xs font-bold text-slate-900">
                                                Kode Undangan Proyek (Join Code)
                                            </h2>
                                            <Link2 className="w-3.5 h-3.5 text-slate-400" />
                                        </div>

                                        <div className="flex items-center gap-2.5">
                                            <span className="font-mono text-2xl font-extrabold tracking-tight text-slate-900">
                                                {joinCode}
                                            </span>
                                            <span className="px-2 py-0.5 rounded bg-indigo-50 text-[#3B30D1] text-[10px] font-bold">
                                                Berlaku
                                            </span>
                                        </div>

                                        <p className="mt-2 text-[11px] text-slate-500 leading-relaxed">
                                            Anggota dapat memasukkan kode ini
                                            pada menu pencarian proyek untuk
                                            langsung bergabung.
                                        </p>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between gap-3">
                                        <button
                                            type="button"
                                            onClick={handleCopyCode}
                                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold transition"
                                        >
                                            {copiedCode ? (
                                                <>
                                                    <Check className="w-3.5 h-3.5" />
                                                    <span>Tersalin</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="w-3.5 h-3.5" />
                                                    <span>Salin Kode</span>
                                                </>
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleResetCode}
                                            disabled={resettingCode}
                                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 transition"
                                        >
                                            <RefreshCw
                                                className={`w-3 h-3 ${
                                                    resettingCode
                                                        ? "animate-spin"
                                                        : ""
                                                }`}
                                            />
                                            <span>Reset Kode</span>
                                        </button>
                                    </div>
                                </div>

                                <div className="rounded-xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <h2 className="text-xs font-bold text-slate-900">
                                                Undang via Email / Username
                                            </h2>
                                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                                        </div>

                                        <p className="text-[11px] text-slate-500 mb-4">
                                            Tautan undangan aman akan dikirimkan
                                            langsung ke kotak masuk penerima.
                                        </p>

                                        <form
                                            onSubmit={(e) =>
                                                handleInviteSubmit(
                                                    e,
                                                    inviteRoleDesktop,
                                                )
                                            }
                                            className="flex items-center gap-2"
                                        >
                                            <div className="relative flex-1 min-w-0">
                                                <span className="text-slate-400 text-xs font-medium absolute left-3 top-1/2 -translate-y-1/2">
                                                    @
                                                </span>
                                                <input
                                                    type="text"
                                                    value={inviteIdentifier}
                                                    onChange={(e) =>
                                                        setInviteIdentifier(
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="nama@organisasi.id"
                                                    className="w-full pl-7 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1]"
                                                />
                                            </div>

                                            <div className="relative shrink-0">
                                                <select
                                                    aria-label="Pilih peran undangan"
                                                    value={inviteRoleDesktop}
                                                    onChange={(e) =>
                                                        setInviteRoleDesktop(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="appearance-none pl-2.5 pr-7 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 outline-none cursor-pointer"
                                                >
                                                    {ROLE_OPTIONS_DESKTOP.map(
                                                        (r) => (
                                                            <option
                                                                key={r}
                                                                value={r}
                                                            >
                                                                {r}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={submittingInvite}
                                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] disabled:opacity-60 text-white text-xs font-semibold shrink-0 transition"
                                            >
                                                <Send className="w-3 h-3" />
                                                <span>
                                                    {submittingInvite
                                                        ? "Mengirim..."
                                                        : "Kirim"}
                                                </span>
                                            </button>
                                        </form>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-400">
                                        <Lock className="w-3 h-3 shrink-0" />
                                        <span>
                                            Hanya Administrator yang memiliki
                                            akses mengubah izin ruang kerja.
                                        </span>
                                    </div>
                                </div>
                            </section>

                            {/* KARTU KODE AKSES INSTAN & UNDANG CEPAT MOBILE */}
                            <section className="md:hidden space-y-4">
                                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                                            <KeyRound className="w-3.5 h-3.5 text-[#3B30D1]" />
                                            <span>Kode Akses Instan</span>
                                        </span>
                                        <span className="px-2 py-0.5 rounded bg-indigo-50 text-[#3B30D1] text-[10px] font-bold">
                                            Berlaku
                                        </span>
                                    </div>

                                    <div className="rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 py-4 px-3 text-center">
                                        <span className="block text-[9px] font-bold uppercase tracking-widest text-slate-400">
                                            KODE BERGABUNG TIM
                                        </span>
                                        <span className="mt-1 block font-mono text-2xl font-extrabold tracking-wider text-[#3B30D1]">
                                            {joinCode}
                                        </span>
                                        <span className="mt-1 block text-[10px] text-slate-500">
                                            Beri tahu anggota untuk memasukkan
                                            kode ini di aplikasi
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            type="button"
                                            onClick={handleCopyCode}
                                            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs font-semibold transition"
                                        >
                                            {copiedCode ? (
                                                <>
                                                    <Check className="w-3.5 h-3.5" />
                                                    <span>Tersalin</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="w-3.5 h-3.5" />
                                                    <span>Salin Kode</span>
                                                </>
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleResetCode}
                                            disabled={resettingCode}
                                            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                                        >
                                            <RefreshCw
                                                className={`w-3.5 h-3.5 ${
                                                    resettingCode
                                                        ? "animate-spin"
                                                        : ""
                                                }`}
                                            />
                                            <span>Reset Kode</span>
                                        </button>
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 mb-3">
                                        <UserPlus className="w-3.5 h-3.5 text-[#3B30D1]" />
                                        <span>Undang Cepat Anggota</span>
                                    </div>

                                    <form
                                        onSubmit={(e) =>
                                            handleInviteSubmit(
                                                e,
                                                inviteRoleMobile,
                                            )
                                        }
                                        className="space-y-3"
                                    >
                                        <div>
                                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                                Email atau Username
                                            </label>
                                            <div className="relative">
                                                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                                <input
                                                    type="text"
                                                    value={inviteIdentifier}
                                                    onChange={(e) =>
                                                        setInviteIdentifier(
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="nama@perusahaan.com"
                                                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#3B30D1]"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                                Peran Akses
                                            </label>
                                            <div className="relative">
                                                <select
                                                    value={inviteRoleMobile}
                                                    onChange={(e) =>
                                                        setInviteRoleMobile(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 outline-none"
                                                >
                                                    {ROLE_OPTIONS_MOBILE.map(
                                                        (r) => (
                                                            <option
                                                                key={r}
                                                                value={r}
                                                            >
                                                                {r}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={submittingInvite}
                                            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#3B30D1] hover:bg-[#3126B5] disabled:opacity-60 text-white text-xs font-semibold transition"
                                        >
                                            <Send className="w-3.5 h-3.5" />
                                            <span>
                                                {submittingInvite
                                                    ? "Mengirim..."
                                                    : "Kirim Undangan"}
                                            </span>
                                        </button>
                                    </form>
                                </div>
                            </section>

                            {/* DAFTAR ANGGOTA PROYEK DESKTOP (TABEL) */}
                            <section className="hidden md:block rounded-xl border border-slate-200/80 bg-white overflow-hidden">
                                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-xs font-bold text-slate-900">
                                            Daftar Anggota Proyek
                                        </h2>
                                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-[#3B30D1] text-[10px] font-bold">
                                            {members.length} Orang
                                        </span>
                                    </div>

                                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                                        <Info className="w-3.5 h-3.5" />
                                        <span>
                                            Role Owner memegang wewenang
                                            penagihan dan otoritas penuh
                                        </span>
                                    </span>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/40">
                                                <th className="py-3 px-5">
                                                    PENGGUNA
                                                </th>
                                                <th className="py-3 px-4">
                                                    PERAN / JABATAN
                                                </th>
                                                <th className="py-3 px-4">
                                                    BEBAN TUGAS
                                                </th>
                                                <th className="py-3 px-4">
                                                    STATUS AKSES
                                                </th>
                                                <th className="py-3 px-5 text-right">
                                                    AKSI
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-xs">
                                            {filteredMembers.map((member) => (
                                                <tr
                                                    key={member.id}
                                                    className="hover:bg-slate-50/60 transition"
                                                >
                                                    <td className="py-3.5 px-5">
                                                        <div className="flex items-center gap-3">
                                                            <span
                                                                className={`w-8 h-8 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${member.color}`}
                                                            >
                                                                {
                                                                    member.initials
                                                                }
                                                            </span>
                                                            <div>
                                                                <div className="font-bold text-slate-900">
                                                                    {
                                                                        member.name
                                                                    }
                                                                </div>
                                                                <div className="text-[11px] text-slate-400">
                                                                    {
                                                                        member.email
                                                                    }
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="py-3.5 px-4">
                                                        {member.is_owner_row ? (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-indigo-50 text-[#3B30D1] text-[10px] font-bold">
                                                                {
                                                                    member.role_badge
                                                                }
                                                            </span>
                                                        ) : (
                                                            <span className="text-slate-600 font-medium">
                                                                {
                                                                    member.role_badge
                                                                }
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="py-3.5 px-4">
                                                        <div className="flex items-center gap-2.5">
                                                            <span className="text-slate-700 font-medium whitespace-nowrap">
                                                                {
                                                                    member.active_tasks_count
                                                                }{" "}
                                                                Tugas Aktif
                                                            </span>
                                                            <div className="w-14 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                                                                <div
                                                                    className="h-full rounded-full bg-[#3B30D1]"
                                                                    style={{
                                                                        width: `${member.load_percent}%`,
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="py-3.5 px-4">
                                                        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                                                            <span
                                                                className={`w-1.5 h-1.5 rounded-full ${
                                                                    member.is_online
                                                                        ? "bg-emerald-500"
                                                                        : "bg-slate-300"
                                                                }`}
                                                            />
                                                            <span
                                                                className={
                                                                    member.is_online
                                                                        ? "text-emerald-700 font-medium"
                                                                        : ""
                                                                }
                                                            >
                                                                {
                                                                    member.status_text
                                                                }
                                                            </span>
                                                        </span>
                                                    </td>

                                                    <td className="py-3.5 px-5 text-right">
                                                        {member.is_owner_row ? (
                                                            <span className="text-[11px] text-slate-400">
                                                                Owner Utama
                                                            </span>
                                                        ) : isOwner ? (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleRemoveMember(
                                                                        member,
                                                                    )
                                                                }
                                                                className="text-[11px] font-medium text-rose-600 hover:underline"
                                                            >
                                                                Keluarkan
                                                            </button>
                                                        ) : (
                                                            <span className="text-[11px] text-slate-400">
                                                                Anggota
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>

                            {/* ANGGOTA AKTIF MOBILE (LIST KARTU) */}
                            <section className="md:hidden space-y-2.5">
                                <div className="flex items-center justify-between px-0.5">
                                    <div className="flex items-center gap-1.5">
                                        <h2 className="text-xs font-bold text-slate-900">
                                            Anggota Aktif
                                        </h2>
                                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-[#3B30D1] text-[10px] font-bold">
                                            {filteredMembers.length}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={cycleMemberFilter}
                                        className="text-[11px] font-semibold text-[#3B30D1]"
                                    >
                                        Filter
                                        {memberFilter !== "all"
                                            ? ` (${memberFilter})`
                                            : ""}
                                    </button>
                                </div>

                                <div className="rounded-2xl border border-slate-200/80 bg-white divide-y divide-slate-100">
                                    {filteredMembers.map((member) => (
                                        <div
                                            key={member.id}
                                            className="p-3.5 flex items-center justify-between gap-3"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="relative shrink-0">
                                                    <span
                                                        className={`w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center ${member.color}`}
                                                    >
                                                        {member.initials}
                                                    </span>
                                                    <span
                                                        className={`w-2.5 h-2.5 rounded-full ring-2 ring-white absolute -bottom-0.5 -right-0.5 ${
                                                            member.is_online
                                                                ? "bg-emerald-500"
                                                                : "bg-slate-300"
                                                        }`}
                                                    />
                                                </div>

                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span className="text-xs font-bold text-slate-900 truncate">
                                                            {member.name}
                                                        </span>
                                                        {member.is_owner_row && (
                                                            <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-[#3B30D1] text-[9px] font-bold">
                                                                Owner
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                                                        {member.role_label} •{" "}
                                                        {
                                                            member.active_tasks_count
                                                        }{" "}
                                                        Tugas Aktif
                                                    </p>
                                                </div>
                                            </div>

                                            {!member.is_owner_row &&
                                                isOwner && (
                                                    <div
                                                        className="relative shrink-0"
                                                        onClick={(e) =>
                                                            e.stopPropagation()
                                                        }
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setOpenMemberMenuId(
                                                                    (prev) =>
                                                                        prev ===
                                                                        member.id
                                                                            ? null
                                                                            : member.id,
                                                                )
                                                            }
                                                            aria-label={`Opsi ${member.name}`}
                                                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                                                        >
                                                            <MoreVertical className="w-4 h-4" />
                                                        </button>

                                                        {openMemberMenuId ===
                                                            member.id && (
                                                            <div className="absolute right-0 mt-1 w-32 rounded-xl border border-slate-200 bg-white py-1 shadow-lg z-20 text-xs">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleRemoveMember(
                                                                            member,
                                                                        )
                                                                    }
                                                                    className="w-full flex items-center gap-2 px-3 py-1.5 text-rose-600 hover:bg-rose-50 font-medium text-left"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" />
                                                                    <span>
                                                                        Keluarkan
                                                                    </span>
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* UNDANGAN MENUNGGU KONFIRMASI (WEB & MOBILE) */}
                            <section className="rounded-2xl md:rounded-xl border border-slate-200/80 bg-white p-4 md:p-5">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-1 mb-3.5">
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-xs font-bold text-slate-900">
                                            Menunggu Konfirmasi
                                        </h2>
                                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-bold">
                                            {invitations.length} Menunggu
                                        </span>
                                    </div>
                                    <span className="hidden md:inline text-[11px] text-slate-400">
                                        Kedaluwarsa otomatis dalam 7 hari kerja
                                    </span>
                                </div>

                                {invitations.length === 0 ? (
                                    <p className="text-xs text-slate-400 py-3">
                                        Tidak ada undangan yang menunggu
                                        konfirmasi saat ini.
                                    </p>
                                ) : (
                                    <div className="divide-y divide-slate-100">
                                        {invitations.map((inv) => (
                                            <div
                                                key={inv.id}
                                                className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                            >
                                                <div className="flex items-start sm:items-center gap-3 min-w-0">
                                                    <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                                                        <Mail className="w-4 h-4" />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="text-xs font-bold text-slate-900 truncate">
                                                                {inv.identifier}
                                                            </span>
                                                            <Clock className="w-3 h-3 text-amber-500 shrink-0 sm:hidden" />
                                                        </div>
                                                        <p className="text-[11px] text-slate-400">
                                                            Peran: {inv.role} •{" "}
                                                            {inv.time_label}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-end gap-2 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleResendInvitation(
                                                                inv.id,
                                                            )
                                                        }
                                                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 transition"
                                                    >
                                                        Kirim Ulang
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleCancelInvitation(
                                                                inv.id,
                                                            )
                                                        }
                                                        className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50/50 hover:bg-rose-50 text-[11px] font-semibold text-rose-600 transition"
                                                    >
                                                        Batalkan
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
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
                            href={
                                activeProject?.id
                                    ? `/projects/${activeProject.id}/board`
                                    : "/board"
                            }
                            className="flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium text-slate-500 hover:text-slate-900 transition"
                        >
                            <SquareKanban className="w-4 h-4 mb-0.5" />
                            <span>Papan</span>
                        </Link>

                        <Link
                            href="/team"
                            className="flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-semibold text-[#3B30D1]"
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

                {/* MODAL KONFIRMASI HAPUS ANGGOTA */}
                {memberToRemove && (
                    <div
                        onClick={(e) => {
                            if (
                                e.target === e.currentTarget &&
                                !removingMember
                            ) {
                                setMemberToRemove(null);
                            }
                        }}
                        className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="remove-member-title"
                            className="w-full max-w-md rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-2xl"
                        >
                            <div className="flex items-start gap-3.5">
                                <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                                    <AlertTriangle className="w-4 h-4" />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h2
                                        id="remove-member-title"
                                        className="text-sm sm:text-base font-bold text-slate-900"
                                    >
                                        Hapus Anggota dari Proyek?
                                    </h2>
                                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                        Apakah Anda yakin ingin menghapus{" "}
                                        <strong className="font-semibold text-slate-800">
                                            {memberToRemove.name}
                                        </strong>
                                        {memberToRemove.email ? (
                                            <>
                                                {" "}
                                                (
                                                <span className="text-slate-600">
                                                    {memberToRemove.email}
                                                </span>
                                                )
                                            </>
                                        ) : null}{" "}
                                        dari proyek ini? Anggota yang dihapus
                                        akan kehilangan akses ke papan tugas dan
                                        diskusi tim.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 flex items-center justify-end gap-2.5">
                                <button
                                    type="button"
                                    disabled={removingMember}
                                    onClick={() => setMemberToRemove(null)}
                                    className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-60 text-xs font-semibold text-slate-700 transition"
                                >
                                    Batal
                                </button>
                                <button
                                    type="button"
                                    disabled={removingMember}
                                    onClick={confirmRemoveMember}
                                    className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-semibold shadow-2xs transition"
                                >
                                    {removingMember
                                        ? "Menghapus..."
                                        : "Ya, Hapus Anggota"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
