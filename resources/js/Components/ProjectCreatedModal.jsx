import { useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    Check,
    CheckSquare,
    Copy,
    Folder,
    X,
} from 'lucide-react';

export default function ProjectCreatedModal({
    open,
    onClose,
    project,
}) {
    const [copied, setCopied] = useState(false);

    if (!open || !project) return null;

    const joinCode = project.join_code || 'TF-94K2L';
    const projectName = project.name || 'Revamp Portal E-Commerce V2';
    const deadlineText = project.deadline_formatted || project.deadline || '15 Des 2026';
    const boardHref = project.board_url || '/dashboard';

    const handleCopyCode = () => {
        navigator.clipboard.writeText(joinCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-created-title"
            className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
            <div className="relative w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-slate-200/90 px-5 sm:px-7 pt-7 pb-6 shadow-2xl">
                {/* Tombol Tutup (X) */}
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup modal"
                    className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                >
                    <X className="w-4 h-4" />
                </button>

                {/* Header Ikon & Judul */}
                <div className="flex flex-col items-center text-center">
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 text-[#3B30D1] flex items-center justify-center mb-3.5">
                        <CheckSquare className="w-5 h-5" />
                    </div>

                    <h2
                        id="project-created-title"
                        className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight"
                    >
                        Proyek Berhasil Dibuat!
                    </h2>

                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed max-w-xs md:hidden">
                        Ruang kerja baru Anda telah aktif dan Anda otomatis bertindak sebagai{' '}
                        <strong className="font-semibold text-slate-700">Project Owner</strong>.
                    </p>

                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed max-w-xs hidden md:block">
                        Ruang kerja proyek Anda telah siap digunakan. Anda secara otomatis menjadi{' '}
                        <strong className="font-semibold text-slate-700">Project Owner</strong>.
                    </p>
                </div>

                {/* Ringkasan Proyek Mobile (< md) */}
                <div className="mt-5 md:hidden rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                        <Folder className="w-3.5 h-3.5 text-[#3B30D1] shrink-0" />
                        <span className="font-bold text-slate-800 truncate">
                            {projectName}
                        </span>
                    </div>
                    <div className="inline-flex items-center gap-1 text-[11px] text-slate-500 shrink-0">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{deadlineText}</span>
                    </div>
                </div>

                {/* Kotak Detail & Join Code Desktop (md ke atas) */}
                <div className="mt-5 hidden md:block rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <span className="block text-[10px] font-medium text-slate-400">
                                Nama Proyek
                            </span>
                            <p className="text-xs font-bold text-slate-900 mt-0.5">
                                {projectName}
                            </p>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100 text-[10px] font-bold text-[#3B30D1]">
                            {project.status || 'Aktif'}
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                        <span className="text-[11px] text-slate-400">Tenggat Waktu:</span>
                        <span className="font-semibold text-slate-700">{deadlineText}</span>
                    </div>
                </div>

                {/* Kotak Kode Undangan Tim (Join Code) */}
                <div className="mt-3.5 rounded-xl border border-slate-200/80 bg-slate-50/40 md:bg-slate-50/70 p-3.5 sm:p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-bold text-slate-800">
                            Kode Undangan Tim (Join Code)
                        </span>

                        <span className="md:hidden px-2 py-0.5 rounded bg-indigo-50 text-[#3B30D1] text-[10px] font-bold">
                            Aktif
                        </span>
                        <span className="hidden md:inline-block px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100 text-[#3B30D1] text-[10px] font-semibold">
                            6 Digit Unik
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="flex-1 rounded-lg border border-indigo-100 bg-white px-3 py-2 text-center font-mono text-sm font-bold tracking-wider text-[#3B30D1]">
                            {joinCode}
                        </div>

                        <button
                            type="button"
                            onClick={handleCopyCode}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition shrink-0 bg-indigo-50/80 md:bg-white text-[#3B30D1] md:text-slate-700 border border-indigo-100 md:border-slate-200 hover:bg-indigo-100/70 md:hover:bg-slate-50"
                        >
                            {copied ? (
                                <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    <span className="text-emerald-600">Tersalin</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Salin Kode</span>
                                </>
                            )}
                        </button>
                    </div>

                    <p className="mt-2 text-[10px] text-slate-400 leading-relaxed md:hidden">
                        Bagikan 6 digit kode ini ke rekan tim untuk bergabung ke ruang kerja.
                    </p>
                    <p className="mt-2 text-[10px] text-slate-400 leading-relaxed hidden md:block">
                        Bagikan kode ini ke anggota tim agar mereka dapat langsung bergabung.
                    </p>
                </div>

                {/* Tombol Aksi */}
                <div className="mt-5 space-y-2.5 text-center">
                    <Link
                        href={boardHref}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl md:rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs sm:text-sm font-semibold shadow-sm transition"
                    >
                        <span className="md:hidden">Masuk ke Papan Tugas</span>
                        <span className="hidden md:inline">Buka Papan Kanban Proyek</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>

                    <div>
                        <Link
                            href="/dashboard"
                            onClick={onClose}
                            className="inline-block py-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 transition"
                        >
                            <span className="md:hidden">Nanti Saja, ke Dashboard</span>
                            <span className="hidden md:inline">Kembali ke Dashboard</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}