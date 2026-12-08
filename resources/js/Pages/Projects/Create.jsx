import { useState } from "react";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import ProjectCreatedModal from "@/Components/ProjectCreatedModal";
import ProfileDropdown from "@/Components/ProfileDropdown";
import {
    ArrowLeft,
    ArrowRight,
    Check,
    CheckCircle2,
    ChevronRight,
    Clock,
    CloudLightning,
    Hash,
    KeyRound,
    LayoutGrid,
    MonitorSmartphone,
    PlusCircle,
    Search,
    ShieldCheck,
    Sparkles,
} from "lucide-react";

export default function Create() {
    const [createdProject, setCreatedProject] = useState(null);
    const [autoJoinCode, setAutoJoinCode] = useState(true);

    const { data, setData, post, processing, errors } = useForm({
        name: "",
        description: "",
        deadline: "2026-12-22",
    });

    const maxNameLength = 60;

    const handleNameChange = (e) => {
        const value = e.target.value;
        if (value.length <= maxNameLength) {
            setData("name", value);
        }
    };

    const submit = (e) => {
    e.preventDefault();
    post("/projects", {
        preserveScroll: true,
        onSuccess: (page) => {
            const serverProject = page?.props?.flash?.createdProject;
            if (serverProject) {
                setCreatedProject(serverProject);
            }
        },
    });
};

    return (
        <>
            <Head title="Buat Proyek Baru — TaskFlow" />

            <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-700">
                {/* =========================================================
                    TOPBAR DESKTOP (md ke atas)
                   ========================================================= */}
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
                                    href="/dashboard#daftar-proyek"
                                    className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium transition"
                                >
                                    Papan Tugas
                                </Link>
                                <Link
                                    href="/dashboard#kolaborasi-instan"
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
                                    placeholder="Cari tugas, tim..."
                                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1] outline-none transition"
                                />
                            </div>

                            <ProfileDropdown />
                        </div>
                    </div>
                </header>

                {/* =========================================================
                    TOPBAR MOBILE (< md)
                   ========================================================= */}
                <header className="md:hidden sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 h-14 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/dashboard"
                            aria-label="Kembali ke Dashboard"
                            className="p-1.5 -ml-1.5 rounded-lg text-slate-700 hover:bg-slate-100 transition"
                        >
                            <ArrowLeft className="w-4 h-4" />
                        </Link>
                        <span className="text-sm font-bold text-slate-900">
                            Buat Proyek Baru
                        </span>
                    </div>

                    <ProfileDropdown />
                </header>

                {/* =========================================================
                    KONTEN UTAMA
                   ========================================================= */}
                <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 md:pt-8 pb-12">
                    {/* Breadcrumb (Desktop) */}
                    <nav
                        aria-label="Breadcrumb"
                        className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 mb-3"
                    >
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-1 hover:text-slate-700 transition"
                        >
                            <LayoutGrid className="w-3.5 h-3.5" />
                            <span>Dashboard</span>
                        </Link>
                        <ChevronRight className="w-3.5 h-3.5" />
                        <span className="font-semibold text-slate-700">
                            Tambah Proyek Baru
                        </span>
                    </nav>

                    {/* Header Judul Desktop */}
                    <div className="hidden md:flex items-start justify-between gap-4 mb-5">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                Buat Proyek Baru
                            </h1>
                            <p className="mt-1 text-xs text-slate-500">
                                Atur ruang kerja tim, tentukan tenggat waktu
                                (deadline), dan kelola alur tugas sprint
                                bersama.
                            </p>
                        </div>

                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[11px] font-semibold text-[#3B30D1] shrink-0">
                            <Sparkles className="w-3 h-3" />
                            <span>Peran: Project Owner</span>
                        </span>
                    </div>

                    {/* Header Judul & Progress Line Mobile */}
                    <div className="md:hidden mb-5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[10px] font-semibold text-[#3B30D1] mb-3">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Status: Otomatis Project Owner</span>
                        </span>

                        <h1 className="text-lg font-bold text-slate-900">
                            Detail Ruang Kerja Baru
                        </h1>
                        <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                            Mulai ruang kerja kolaborasi dan atur alur kerja
                            tugas tim.
                        </p>

                        {/* Garis indikator progres form mobile */}
                        <div className="mt-4 w-full h-1 rounded-full bg-slate-200/80 overflow-hidden">
                            <div className="w-1/2 h-full rounded-full bg-[#3B30D1]" />
                        </div>
                    </div>

                    {/* Banner Otoritas Penuh (Desktop) */}
                    <div className="hidden md:flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3.5 mb-6">
                        <ShieldCheck className="w-4 h-4 text-[#3B30D1] shrink-0 mt-0.5" />
                        <p className="text-xs text-slate-600 leading-relaxed">
                            <strong className="font-semibold text-slate-800">
                                Otoritas Penuh:
                            </strong>{" "}
                            Sebagai pemilik proyek, Anda memiliki kendali total
                            atas penyuntingan workflow, integrasi modul,
                            pengelolaan izin anggota, serta pembagian kode akses
                            tim.
                        </p>
                    </div>

                    {/* =========================================================
                        FORM UTAMA
                       ========================================================= */}
                    <form
                        onSubmit={submit}
                        className="md:rounded-2xl md:border md:border-slate-200/80 md:bg-white md:p-7 md:shadow-[0_2px_12px_rgba(15,23,42,0.02)] space-y-5"
                    >
                        {/* Input 1: Nama Proyek */}
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label
                                    htmlFor="project_name"
                                    className="text-xs font-bold text-slate-800"
                                >
                                    <span className="md:hidden">
                                        Nama Proyek
                                    </span>
                                    <span className="hidden md:inline">
                                        Nama Proyek / Workspace
                                    </span>{" "}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <span className="text-[11px] font-medium text-slate-400">
                                    {data.name.length}/{maxNameLength}
                                </span>
                            </div>

                            <input
                                id="project_name"
                                type="text"
                                required
                                value={data.name}
                                onChange={handleNameChange}
                                placeholder="cth: Revamp Portal E-Commerce V2"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white md:bg-slate-50/40 focus:bg-white focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1] text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none transition"
                            />

                            <p className="hidden md:block mt-1.5 text-[11px] text-slate-400">
                                Gunakan nama yang ringkas dan mudah dikenali
                                oleh seluruh tim lintas divisi.
                            </p>

                            {errors.name && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Input 2: Deskripsi Proyek */}
                        <div>
                            <label
                                htmlFor="project_description"
                                className="block text-xs font-bold text-slate-800 mb-1.5"
                            >
                                <span className="md:hidden">
                                    Deskripsi Proyek
                                </span>
                                <span className="hidden md:inline">
                                    Deskripsi Singkat Proyek
                                </span>
                            </label>

                            <textarea
                                id="project_description"
                                rows={3}
                                value={data.description}
                                onChange={(e) =>
                                    setData("description", e.target.value)
                                }
                                placeholder="Jelaskan tujuan utama sprint, cakupan pekerjaan, atau deliverable penting..."
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white md:bg-slate-50/40 focus:bg-white focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1] text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none transition"
                            />

                            <p className="hidden md:block mt-1.5 text-[11px] text-slate-400">
                                Opsional namun sangat disarankan untuk
                                memberikan konteks objektif awal kepada rekan
                                satu tim.
                            </p>

                            {errors.description && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        {/* Input 3: Tenggat Waktu (Deadline) */}
                        <div>
                            <label
                                htmlFor="project_deadline"
                                className="block text-xs font-bold text-slate-800 mb-1.5"
                            >
                                <span className="md:hidden">
                                    Tenggat Waktu (Deadline)
                                </span>
                                <span className="hidden md:inline">
                                    Tenggat Waktu (Deadline Proyek)
                                </span>{" "}
                                <span className="text-rose-500">*</span>
                            </label>

                            <div className="w-full md:w-64">
                                <input
                                    id="project_deadline"
                                    type="date"
                                    required
                                    value={data.deadline}
                                    onChange={(e) =>
                                        setData("deadline", e.target.value)
                                    }
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white md:bg-slate-50/40 focus:bg-white focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1] text-xs sm:text-sm text-slate-800 outline-none transition"
                                />
                            </div>

                            <p className="hidden md:block mt-1.5 text-[11px] text-slate-400">
                                Batas waktu acuan sprint tim. Seluruh kartu
                                tugas akan merujuk pada target tanggal ini.
                            </p>

                            {errors.deadline && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.deadline}
                                </p>
                            )}
                        </div>

                        {/* Preview Alur Papan Tugas / Kolom Kanban Default */}
                        <div className="pt-1">
                            <div className="flex items-center justify-between mb-1.5">
                                <h2 className="text-xs font-bold text-slate-800">
                                    <span className="md:hidden">
                                        Pengaturan Kolom Kanban Default
                                    </span>
                                    <span className="hidden md:inline">
                                        Alur Papan Tugas Standar
                                    </span>
                                </h2>
                                <span className="md:hidden inline-flex items-center gap-1 text-[10px] font-semibold text-[#3B30D1]">
                                    <LayoutGrid className="w-3 h-3" />
                                    <span>3 Alur</span>
                                </span>
                            </div>

                            <p className="hidden md:block text-[11px] text-slate-400 mb-3">
                                Struktur Kanban standar akan disiapkan secara
                                otomatis untuk mempercepat proses onboarding
                                sprint.
                            </p>

                            {/* Preview 3 Kolom (Mobile Compact) */}
                            <div className="grid grid-cols-3 gap-2 md:hidden rounded-xl border border-slate-200/80 bg-slate-50/70 p-2">
                                <div className="rounded-lg bg-white border border-slate-200/70 py-2.5 px-2 text-center">
                                    <span className="w-2 h-2 rounded-full bg-slate-500 inline-block mb-1" />
                                    <p className="text-[11px] font-bold text-slate-800">
                                        To Do
                                    </p>
                                </div>

                                <div className="rounded-lg bg-white border border-slate-200/70 py-2.5 px-2 text-center">
                                    <span className="w-2 h-2 rounded-full bg-[#3B30D1] inline-block mb-1" />
                                    <p className="text-[11px] font-bold text-slate-800">
                                        In Progress
                                    </p>
                                </div>

                                <div className="rounded-lg bg-white border border-slate-200/70 py-2.5 px-2 text-center">
                                    <span className="w-2 h-2 rounded-full bg-amber-700 inline-block mb-1" />
                                    <p className="text-[11px] font-bold text-slate-800">
                                        Done
                                    </p>
                                </div>
                            </div>

                            <p className="md:hidden mt-2 text-[11px] text-slate-400 leading-relaxed">
                                Kolom tugas standar akan dibuatkan otomatis
                                untuk papan proyek ini.
                            </p>

                            {/* Preview 3 Kolom (Desktop Detailed) */}
                            <div className="hidden md:grid grid-cols-3 gap-3 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3">
                                <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                                            <span className="w-2 h-2 rounded-full bg-slate-500" />
                                            <span>To Do</span>
                                        </span>
                                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-500">
                                            0
                                        </span>
                                    </div>
                                    <div className="rounded-md bg-slate-50 py-2 px-2.5 text-center text-[11px] text-slate-400">
                                        Antrean Tugas
                                    </div>
                                </div>

                                <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                                            <span className="w-2 h-2 rounded-full bg-[#3B30D1]" />
                                            <span>In Progress</span>
                                        </span>
                                        <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-[10px] font-semibold text-[#3B30D1]">
                                            0
                                        </span>
                                    </div>
                                    <div className="rounded-md bg-slate-50 py-2 px-2.5 text-center text-[11px] text-slate-400">
                                        Sedang Dikerjakan
                                    </div>
                                </div>

                                <div className="rounded-lg border border-slate-200/80 bg-white p-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                            <span>Done</span>
                                        </span>
                                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-[10px] font-semibold text-emerald-600">
                                            0
                                        </span>
                                    </div>
                                    <div className="rounded-md bg-slate-50 py-2 px-2.5 text-center text-[11px] text-slate-400">
                                        Selesai &amp; Direview
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Blok Akses Kode Undangan Otomatis */}
                        <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 flex items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                                <span className="w-8 h-8 rounded-lg bg-indigo-100/80 text-[#3B30D1] flex items-center justify-center shrink-0 mt-0.5">
                                    <KeyRound className="w-4 h-4 hidden md:block" />
                                    <Hash className="w-4 h-4 md:hidden" />
                                </span>

                                <div>
                                    <h3 className="text-xs font-bold text-slate-900">
                                        <span className="md:hidden">
                                            Buat kode undangan tim instan
                                        </span>
                                        <span className="hidden md:inline">
                                            Akses Kode Undangan Otomatis
                                        </span>
                                    </h3>
                                    <p className="mt-0.5 text-[11px] text-slate-500 leading-relaxed md:hidden">
                                        Anggota dapat langsung bergabung via
                                        Join Code
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-slate-500 leading-relaxed hidden md:block">
                                        Sistem akan otomatis menghasilkan
                                        6-digit Join Code unik (seperti{" "}
                                        <span className="font-mono font-semibold text-[#3B30D1]">
                                            TF-XXXXX
                                        </span>
                                        ) setelah proyek dibuat, yang dapat Anda
                                        bagikan ke anggota tim.
                                    </p>
                                </div>
                            </div>

                            {/* Pill Status Desktop */}
                            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-600 shrink-0">
                                <Clock className="w-3.5 h-3.5 text-[#3B30D1]" />
                                <span>Siap Dibuat</span>
                            </span>

                            {/* Pill Toggle Mobile */}
                            <button
                                type="button"
                                onClick={() => setAutoJoinCode((prev) => !prev)}
                                className={`md:hidden px-3 py-1 rounded-lg text-[11px] font-semibold border shrink-0 transition ${
                                    autoJoinCode
                                        ? "bg-indigo-100/80 border-indigo-200 text-[#3B30D1]"
                                        : "bg-white border-slate-200 text-slate-500"
                                }`}
                            >
                                {autoJoinCode ? "Aktif" : "Nonaktif"}
                            </button>
                        </div>

                        {/* Tombol Aksi Bawah */}
                        <div className="pt-3 md:pt-4 md:border-t md:border-slate-100 flex flex-col md:flex-row md:items-center md:justify-end gap-2.5">
                            {/* Urutan Mobile: Buat Proyek Baru di atas, Batal di bawah */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="md:order-2 w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 md:py-2.5 rounded-xl md:rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
                            >
                                <PlusCircle className="w-4 h-4 md:hidden" />
                                <span className="md:hidden">
                                    {processing
                                        ? "Menyimpan..."
                                        : "Buat Proyek Baru"}
                                </span>
                                <span className="hidden md:inline">
                                    {processing
                                        ? "Menyimpan..."
                                        : "Buat Proyek & Mulai Kerja"}
                                </span>
                                <ArrowRight className="w-4 h-4 hidden md:inline" />
                            </button>

                            <Link
                                href="/dashboard"
                                className="md:order-1 w-full md:w-auto inline-flex items-center justify-center px-4 py-2.5 rounded-lg md:border md:border-slate-200 bg-transparent md:bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 transition"
                            >
                                Batal
                            </Link>
                        </div>
                    </form>

                    {/* Trust Badges Bawah (Desktop) */}
                    <div className="hidden md:flex items-center justify-center gap-6 mt-6 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#3B30D1]" />
                            <span>Privasi terenkripsi</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <CloudLightning className="w-3.5 h-3.5 text-[#3B30D1]" />
                            <span>Sinkronisasi instan</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <MonitorSmartphone className="w-3.5 h-3.5 text-[#3B30D1]" />
                            <span>Akses multi-perangkat</span>
                        </span>
                    </div>
                </main>

                {/* =========================================================
                    FOOTER DESKTOP (md ke atas)
                   ========================================================= */}
                <footer className="hidden md:block border-t border-slate-200/70 bg-white mt-auto">
                    <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between text-[11px] text-slate-400">
                        <span>© 2025 TaskFlow SaaS. Hak cipta dilindungi.</span>
                        <div className="flex items-center gap-5">
                            <a
                                href="#"
                                className="hover:text-slate-600 transition"
                            >
                                Privasi
                            </a>
                            <a
                                href="#"
                                className="hover:text-slate-600 transition"
                            >
                                Ketentuan
                            </a>
                            <Link
                                href="/documentation"
                                className="hover:text-slate-600 transition"
                            >
                                Bantuan
                            </Link>
                        </div>
                    </div>
                </footer>
            </div>

            <ProjectCreatedModal
                open={Boolean(createdProject)}
                onClose={() => setCreatedProject(null)}
                project={createdProject}
            />
        </>
    );
}
