import { useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import ProfileDropdown from "@/Components/ProfileDropdown";
import {
    ArrowLeft,
    ArrowRight,
    Check,
    Copy,
    KeyRound,
    LayoutGrid,
    Plus,
    Search,
    ShieldCheck,
} from "lucide-react";

export default function Edit({ project }) {
    const [copied, setCopied] = useState(false);

    const { data, setData, put, processing, errors } = useForm({
        name: project?.name || "",
        description: project?.description || "",
        deadline: project?.deadline || "",
        status: project?.status || "Aktif",
    });

    const joinCode = project?.join_code || "-";

    const handleCopy = () => {
        if (!joinCode || joinCode === "-") return;
        navigator.clipboard?.writeText(joinCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const submit = (e) => {
        e.preventDefault();
        put(`/projects/${project.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title={`Edit Proyek — ${data.name || "TaskFlow"}`} />

            <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
                {/* TOPBAR */}
                <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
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

                            <nav className="hidden md:flex items-center gap-2 text-sm">
                                <Link
                                    href="/dashboard"
                                    className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium transition"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href={`/projects/${project.id}/board`}
                                    className="px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-medium transition"
                                >
                                    Papan Tugas
                                </Link>
                            </nav>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="hidden sm:block relative w-56">
                                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Cari tugas, tim..."
                                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50/60 outline-none"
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

                {/* KONTEN UTAMA */}
                <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-7 space-y-5">
                    {/* Breadcrumb */}
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                        <div className="flex items-center gap-2">
                            <Link
                                href="/dashboard"
                                className="hover:text-slate-700 transition"
                            >
                                Dashboard
                            </Link>
                            <span>&gt;</span>
                            <span className="text-slate-700 font-semibold">
                                Edit Proyek
                            </span>
                        </div>

                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 font-medium"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>Kembali</span>
                        </Link>
                    </div>

                    {/* Judul & Badge Peran */}
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                Edit Proyek
                            </h1>
                            <p className="mt-1 text-xs sm:text-sm text-slate-500">
                                Perbarui informasi ruang kerja, tenggat waktu (deadline), dan status proyek.
                            </p>
                        </div>

                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[#3B30D1] text-[11px] font-semibold">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Peran: Project Owner</span>
                        </span>
                    </div>

                    {/* Banner Otoritas Penuh */}
                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-600">
                        <ShieldCheck className="w-4 h-4 text-[#3B30D1] shrink-0 mt-0.5" />
                        <p>
                            <strong className="font-bold text-slate-800">
                                Otoritas Penuh:
                            </strong>{" "}
                            Sebagai pemilik proyek, Anda dapat mengubah detail proyek, memantau kode undangan tim, dan mengelola papan Kanban.
                        </p>
                    </div>

                    {/* Form Edit */}
                    <form
                        onSubmit={submit}
                        className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-[0_2px_10px_rgba(15,23,42,0.02)] space-y-5"
                    >
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label
                                    htmlFor="project_name"
                                    className="text-xs font-bold text-slate-800"
                                >
                                    Nama Proyek / Workspace{" "}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <span className="text-[11px] text-slate-400">
                                    {data.name.length}/60
                                </span>
                            </div>
                            <input
                                id="project_name"
                                type="text"
                                maxLength={60}
                                required
                                value={data.name}
                                onChange={(e) =>
                                    setData("name", e.target.value)
                                }
                                placeholder="cth: Revamp Portal E-Commerce V2"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm outline-none focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1]"
                            />
                            <p className="mt-1 text-[11px] text-slate-400">
                                Gunakan nama yang ringkas dan mudah dikenali oleh seluruh tim lintas divisi.
                            </p>
                            {errors.name && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="project_description"
                                className="block text-xs font-bold text-slate-800 mb-1.5"
                            >
                                Deskripsi Singkat Proyek
                            </label>
                            <textarea
                                id="project_description"
                                rows={3}
                                maxLength={1000}
                                value={data.description}
                                onChange={(e) =>
                                    setData("description", e.target.value)
                                }
                                placeholder="Jelaskan tujuan utama sprint, cakupan pekerjaan, atau deliverable penting..."
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm outline-none focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1]"
                            />
                            <p className="mt-1 text-[11px] text-slate-400">
                                Opsional namun sangat disarankan untuk memberikan konteks objektif awal kepada rekan satu tim.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="project_deadline"
                                    className="block text-xs font-bold text-slate-800 mb-1.5"
                                >
                                    Tenggat Waktu (Deadline Proyek){" "}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    id="project_deadline"
                                    type="date"
                                    required
                                    value={data.deadline}
                                    onChange={(e) =>
                                        setData("deadline", e.target.value)
                                    }
                                    className="w-full sm:w-56 px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm outline-none focus:border-[#3B30D1] focus:ring-1 focus:ring-[#3B30D1]"
                                />
                                {errors.deadline && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.deadline}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="project_status"
                                    className="block text-xs font-bold text-slate-800 mb-1.5"
                                >
                                    Status Proyek
                                </label>
                                <select
                                    id="project_status"
                                    value={data.status}
                                    onChange={(e) =>
                                        setData("status", e.target.value)
                                    }
                                    className="w-full sm:w-48 px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-white outline-none focus:border-[#3B30D1]"
                                >
                                    <option value="Aktif">Aktif</option>
                                    <option value="Review">Review</option>
                                    <option value="Rencana">Rencana</option>
                                </select>
                            </div>
                        </div>

                        {/* Bagian Akses Kode Undangan Otomatis -> Tampilkan Kode Proyek Terpilih */}
                        <div className="rounded-xl border border-indigo-100 bg-indigo-50/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                                <span className="w-8 h-8 rounded-lg bg-white border border-indigo-100 text-[#3B30D1] flex items-center justify-center shrink-0 mt-0.5">
                                    <KeyRound className="w-4 h-4" />
                                </span>
                                <div>
                                    <p className="text-xs font-bold text-slate-800">
                                        Akses Kode Undangan Otomatis
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-slate-500">
                                        Kode undangan unik untuk proyek{" "}
                                        <strong className="text-slate-700">
                                            {data.name || project?.name}
                                        </strong>{" "}
                                        yang dapat dibagikan ke anggota tim.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <span className="px-3 py-1.5 rounded-lg border border-indigo-200 bg-white font-mono text-xs font-bold tracking-wider text-[#3B30D1]">
                                    {joinCode}
                                </span>
                                <button
                                    type="button"
                                    onClick={handleCopy}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 transition"
                                >
                                    {copied ? (
                                        <>
                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                            <span className="text-emerald-600">
                                                Tersalin
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-3.5 h-3.5 text-slate-500" />
                                            <span>Salin</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Tombol Aksi */}
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                            <Link
                                href="/dashboard"
                                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3B30D1] hover:bg-[#3126B5] disabled:opacity-60 text-white text-xs font-semibold shadow-2xs transition"
                            >
                                <span>
                                    {processing
                                        ? "Menyimpan..."
                                        : "Simpan Perubahan"}
                                </span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </form>
                </main>
            </div>
        </>
    );
}