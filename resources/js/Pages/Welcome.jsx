import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Columns3,
    KeyRound,
    UserCheck,
    Users,
} from 'lucide-react';

export default function Welcome({ auth, canLogin = true, canRegister = true }) {
    return (
        <>
            <Head title="TaskFlow — Kelola Proyek Tim Tanpa Kompleksitas Berlebihan" />

            <div className="min-h-screen bg-white text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-700">
                {/* Navbar Atas */}
                <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-100">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-8">
                            <Link href="/" className="flex items-center gap-2.5 font-bold text-base text-slate-900">
                                <span className="w-7 h-7 rounded-lg bg-[#3B30D1] text-white flex items-center justify-center text-sm font-extrabold">
                                    T
                                </span>
                                <span>TaskFlow</span>
                            </Link>

                            <nav className="hidden sm:flex items-center gap-6 text-sm">
                                <Link
                                    href="/"
                                    className="font-semibold text-[#3B30D1]"
                                >
                                    Home
                                </Link>
                                <Link
                                    href={route('documentation')}
                                    className="text-slate-500 hover:text-slate-900 transition"
                                >
                                    Documentation
                                </Link>
                            </nav>
                        </div>

                        <div className="flex items-center gap-2.5">
                            {auth?.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="px-4 py-2 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-sm font-semibold transition"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    {canLogin && (
                                        <Link
                                            href={route('login')}
                                            className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-xs sm:text-sm font-medium text-slate-700 transition"
                                        >
                                            Login
                                        </Link>
                                    )}
                                    {canRegister && (
                                        <Link
                                            href={route('register')}
                                            className="px-3.5 py-1.5 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs sm:text-sm font-semibold transition"
                                        >
                                            Register
                                        </Link>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Konten Utama */}
                <main className="flex-1">
                    {/* Hero Section */}
                    <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-10 text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50/80 border border-indigo-100 text-[11px] font-medium text-[#3B30D1] mb-5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#3B30D1]" />
                            <span>Manajemen Proyek Kolaboratif Minimalis</span>
                        </div>

                        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.15] max-w-3xl mx-auto">
                            Kelola Proyek Tim Tanpa Kompleksitas Berlebihan
                        </h1>

                        <p className="mt-4 text-sm sm:text-base text-slate-500 max-w-xl mx-auto leading-relaxed">
                            Atur ruang kerja, bagikan 6-digit Join Code, dan pantau progres tugas dalam papan Kanban 3 kolom yang bersih dan intuitif.
                        </p>

                        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                            <Link
                                href={canRegister ? route('register') : (canLogin ? route('login') : '#')}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-sm font-semibold shadow-sm transition"
                            >
                                <span>Mulai Gratis</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>

                            <a
                                href="#fitur"
                                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium transition"
                            >
                                Pelajari Dokumentasi
                            </a>
                        </div>
                    </section>

                    {/* Preview Papan Kanban */}
                    <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16">
                        <div className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_8px_30px_rgb(15,23,42,0.04)] p-4 sm:p-6">
                            {/* Header Proyek Preview */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h2 className="text-sm sm:text-base font-bold text-slate-900">
                                        Sprint Q2 — Peluncuran Produk
                                    </h2>
                                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-[#3B30D1] text-[11px] font-semibold tracking-wide">
                                        Join Code: TF-94K2L
                                    </span>
                                </div>

                                <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                                    <Users className="w-3.5 h-3.5 text-slate-400" />
                                    <span>4 Anggota</span>
                                </div>
                            </div>

                            {/* 3 Kolom Kanban */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {/* Kolom TO DO */}
                                <div className="rounded-xl bg-slate-50/80 border border-slate-100 p-3.5">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            TO DO
                                        </span>
                                        <span className="w-5 h-5 rounded-full bg-slate-200/80 text-slate-600 text-[11px] font-semibold flex items-center justify-center">
                                            2
                                        </span>
                                    </div>

                                    <div className="space-y-2.5">
                                        <div className="rounded-lg bg-white border border-slate-200/80 p-3 shadow-2xs">
                                            <div className="flex items-center justify-between gap-2 mb-2">
                                                <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-semibold">
                                                    Prioritas Tinggi
                                                </span>
                                                <span className="text-[11px] text-slate-400">Besok</span>
                                            </div>
                                            <p className="text-xs font-semibold text-slate-800">
                                                Finalisasi copywriting halaman utama
                                            </p>
                                            <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                                                Revisi bagian hero dan deskripsi fitur inti.
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-white border border-slate-200/80 p-3 shadow-2xs">
                                            <div className="flex items-center justify-between gap-2 mb-2">
                                                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                                    Normal
                                                </span>
                                                <span className="text-[11px] text-slate-400">18 Mei</span>
                                            </div>
                                            <p className="text-xs font-semibold text-slate-800">
                                                Siapkan panduan onboarding tim
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Kolom IN PROGRESS */}
                                <div className="rounded-xl bg-slate-50/80 border border-slate-100 p-3.5">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B30D1]">
                                            IN PROGRESS
                                        </span>
                                        <span className="w-5 h-5 rounded-full bg-indigo-100 text-[#3B30D1] text-[11px] font-semibold flex items-center justify-center">
                                            1
                                        </span>
                                    </div>

                                    <div className="rounded-lg bg-white border border-slate-200/80 p-3 shadow-2xs">
                                        <div className="flex items-center justify-between gap-2 mb-2">
                                            <span className="px-2 py-0.5 rounded bg-indigo-50 text-[#3B30D1] text-[10px] font-semibold">
                                                Desain UI
                                            </span>
                                            <span className="text-[11px] text-slate-400">Hari Ini</span>
                                        </div>
                                        <p className="text-xs font-semibold text-slate-800">
                                            Integrasi sistem Join Code 6-digit
                                        </p>
                                        <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                                            Validasi kode otomatis saat anggota bergabung.
                                        </p>
                                    </div>
                                </div>

                                {/* Kolom DONE */}
                                <div className="rounded-xl bg-slate-50/80 border border-slate-100 p-3.5">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                            DONE
                                        </span>
                                        <span className="w-5 h-5 rounded-full bg-slate-200/80 text-slate-600 text-[11px] font-semibold flex items-center justify-center">
                                            1
                                        </span>
                                    </div>

                                    <div className="rounded-lg bg-white border border-slate-200/80 p-3 shadow-2xs">
                                        <div className="flex items-center justify-between gap-2 mb-2">
                                            <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-600 text-[10px] font-semibold">
                                                Selesai
                                            </span>
                                            <span className="text-[11px] text-slate-400">12 Mei</span>
                                        </div>
                                        <p className="text-xs font-semibold text-slate-800">
                                            Buat ruang kerja & struktur proyek
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <div className="border-t border-slate-100" />

                    {/* 3 Kartu Fitur */}
                    <section id="fitur" className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <div className="rounded-xl border border-slate-200/80 bg-white p-6">
                                <div className="w-9 h-9 rounded-lg bg-indigo-50 text-[#3B30D1] flex items-center justify-center mb-4">
                                    <Columns3 className="w-4 h-4" />
                                </div>
                                <h3 className="text-sm font-bold text-slate-900">
                                    Papan Kanban 3 Kolom
                                </h3>
                                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                                    Alur kerja standar To Do, In Progress, dan Done dengan indikator prioritas dan tenggat waktu yang jelas.
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200/80 bg-white p-6">
                                <div className="w-9 h-9 rounded-lg bg-indigo-50 text-[#3B30D1] flex items-center justify-center mb-4">
                                    <KeyRound className="w-4 h-4" />
                                </div>
                                <h3 className="text-sm font-bold text-slate-900">
                                    Onboarding Instan via Join Code
                                </h3>
                                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                                    Undang anggota tim cukup dengan 6-digit kode unik (seperti TF-94K2L) tanpa persetujuan manual yang rumit.
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200/80 bg-white p-6">
                                <div className="w-9 h-9 rounded-lg bg-indigo-50 text-[#3B30D1] flex items-center justify-center mb-4">
                                    <UserCheck className="w-4 h-4" />
                                </div>
                                <h3 className="text-sm font-bold text-slate-900">
                                    Peran Dinamis Otomatis
                                </h3>
                                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                                    Buat proyek untuk otomatis menjadi Project Owner, atau gabung via kode untuk otomatis menjadi Anggota Tim.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* CTA Section */}
                    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-16">
                        <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 px-6 py-10 text-center">
                            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                                Siap merapikan alur kerja tim Anda?
                            </h2>
                            <p className="mt-2 text-xs sm:text-sm text-slate-500">
                                Mulai dalam hitungan detik tanpa pengaturan rumit. Gratis untuk tim Anda.
                            </p>

                            <div className="mt-6">
                                <Link
                                    href={canRegister ? route('register') : (canLogin ? route('login') : '#')}
                                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-xs sm:text-sm font-semibold shadow-sm transition"
                                >
                                    Daftar Sekarang
                                </Link>
                            </div>
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="border-t border-slate-100 bg-white">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
                        <span>© 2025 TaskFlow. All rights reserved.</span>
                        <div className="flex items-center gap-5">
                            <Link href="/" className="hover:text-slate-600 transition">Home</Link>
                            <a href="#fitur" className="hover:text-slate-600 transition">Documentation</a>
                            {canLogin && (
                                <Link href={route('login')} className="hover:text-slate-600 transition">Login</Link>
                            )}
                            {canRegister && (
                                <Link href={route('register')} className="hover:text-slate-600 transition">Register</Link>
                            )}
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}