import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    BookOpen,
    Check,
    CheckCircle2,
    Columns3,
    Copy,
    KeyRound,
    UserCheck,
    Zap,
} from 'lucide-react';

export default function Documentation({ auth, canLogin = true, canRegister = true }) {
    const [activeSection, setActiveSection] = useState('mulai-cepat');
    const [copied, setCopied] = useState(false);

    const sampleCode = 'TF-94K2L';

    const handleCopyCode = () => {
        navigator.clipboard.writeText(sampleCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const sidebarGroups = [
        {
            title: 'PENGENALAN',
            items: [
                { id: 'tentang-taskflow', label: 'Tentang TaskFlow' },
                { id: 'mulai-cepat', label: 'Mulai Cepat (< 2 Menit)' },
            ],
        },
        {
            title: 'PANDUAN FITUR',
            items: [
                { id: 'buat-proyek', label: 'Membuat Proyek Baru' },
                { id: 'join-code', label: 'Sistem Join Code' },
                { id: 'papan-kanban', label: 'Papan Kanban 3 Kolom' },
                { id: 'komentar-progres', label: 'Catatan Progres & Komentar' },
            ],
        },
        {
            title: 'PERAN & AKSES',
            items: [
                { id: 'matriks-peran', label: 'Project Owner vs Anggota Tim' },
            ],
        },
    ];

    const roleMatrix = [
        {
            activity: 'Buat proyek, edit detail & deadline',
            owner: 'yes',
            member: 'no',
        },
        {
            activity: 'Reset Join Code, undang/hapus anggota',
            owner: 'yes',
            member: 'no',
        },
        {
            activity: 'Gabung via kode (Join Code)',
            owner: 'auto',
            member: 'yes',
        },
        {
            activity: 'Tambah/edit tugas & ubah status Kanban',
            owner: 'yes',
            member: 'yes',
        },
        {
            activity: 'Tulis komentar progres',
            owner: 'yes',
            member: 'yes',
        },
    ];

    return (
        <>
            <Head title="Dokumentasi TaskFlow — Panduan Pengguna" />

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

                            <nav className="hidden sm:flex items-center gap-6 text-sm h-16">
                                <Link
                                    href="/"
                                    className="text-slate-500 hover:text-slate-900 transition h-full inline-flex items-center"
                                >
                                    Home
                                </Link>
                                <Link
                                    href={route('documentation')}
                                    className="font-semibold text-[#3B30D1] border-b-2 border-[#3B30D1] h-full inline-flex items-center"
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

                {/* Layout Utama: Sidebar Kiri + Konten Dokumentasi */}
                <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10">
                    <div className="flex flex-col lg:flex-row items-start gap-10">
                        {/* Sidebar Navigasi Kiri */}
                        <aside className="w-full lg:w-64 shrink-0 lg:sticky lg:top-24">
                            <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.02)] space-y-5">
                                {sidebarGroups.map((group) => (
                                    <div key={group.title}>
                                        <p className="px-3 text-[10px] font-bold tracking-wider uppercase text-slate-400 mb-2">
                                            {group.title}
                                        </p>
                                        <ul className="space-y-1">
                                            {group.items.map((item) => {
                                                const isActive = activeSection === item.id;
                                                return (
                                                    <li key={item.id}>
                                                        <a
                                                            href={`#${item.id}`}
                                                            onClick={() => setActiveSection(item.id)}
                                                            className={`block px-3 py-2 rounded-lg text-xs transition ${
                                                                isActive
                                                                    ? 'bg-indigo-50/90 text-[#3B30D1] font-semibold'
                                                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                                                            }`}
                                                        >
                                                            {item.label}
                                                        </a>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </aside>

                        {/* Konten Dokumentasi */}
                        <main className="flex-1 min-w-0">
                            {/* Header Dokumentasi */}
                            <section id="tentang-taskflow" className="scroll-mt-24 pb-8 border-b border-slate-100">
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-[#3B30D1] text-[11px] font-semibold mb-4">
                                    <BookOpen className="w-3.5 h-3.5" />
                                    <span>Panduan Pengguna</span>
                                </div>

                                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                                    Dokumentasi TaskFlow
                                </h1>
                                <p className="mt-2.5 text-sm sm:text-base text-slate-500">
                                    Panduan lengkap menggunakan ruang kerja kolaboratif minimalis untuk tim Anda.
                                </p>
                            </section>

                            {/* Bagian 1: Mulai Cepat */}
                            <section id="mulai-cepat" className="scroll-mt-24 py-9 border-b border-slate-100">
                                <div className="flex items-center gap-2.5 mb-2">
                                    <span className="w-7 h-7 rounded-lg bg-indigo-50 text-[#3B30D1] flex items-center justify-center">
                                        <Zap className="w-4 h-4" />
                                    </span>
                                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                                        Mulai Cepat
                                    </h2>
                                </div>
                                <p className="text-xs sm:text-sm text-slate-500 mb-6">
                                    Siapkan ruang kerja tim Anda dalam waktu kurang dari dua menit dengan tiga langkah sederhana berikut:
                                </p>

                                <div id="buat-proyek" className="grid grid-cols-1 md:grid-cols-3 gap-4 scroll-mt-24">
                                    {/* Langkah 1 */}
                                    <div className="rounded-xl border border-slate-200/80 bg-white p-5">
                                        <span className="w-6 h-6 rounded-md bg-[#3B30D1] text-white text-xs font-bold inline-flex items-center justify-center mb-4">
                                            1
                                        </span>
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Daftar akun
                                        </h3>
                                        <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                            Buat akun TaskFlow menggunakan email kerja Anda untuk mengakses ruang kerja.
                                        </p>
                                    </div>

                                    {/* Langkah 2 */}
                                    <div className="rounded-xl border border-slate-200/80 bg-white p-5">
                                        <span className="w-6 h-6 rounded-md bg-[#3B30D1] text-white text-xs font-bold inline-flex items-center justify-center mb-4">
                                            2
                                        </span>
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Buat proyek baru atau masukkan Join Code
                                        </h3>
                                        <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                            Mulai proyek baru sebagai Owner atau gabung ke proyek tim menggunakan kode undangan.
                                        </p>
                                    </div>

                                    {/* Langkah 3 */}
                                    <div className="rounded-xl border border-slate-200/80 bg-white p-5">
                                        <span className="w-6 h-6 rounded-md bg-[#3B30D1] text-white text-xs font-bold inline-flex items-center justify-center mb-4">
                                            3
                                        </span>
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Mulai kelola tugas
                                        </h3>
                                        <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                            Tambahkan kartu tugas, atur prioritas, dan pantau progres tim di papan Kanban.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            {/* Bagian 2: Sistem Join Code */}
                            <section id="join-code" className="scroll-mt-24 py-9 border-b border-slate-100">
                                <div className="flex items-center gap-2.5 mb-2">
                                    <span className="w-7 h-7 rounded-lg bg-indigo-50 text-[#3B30D1] flex items-center justify-center">
                                        <KeyRound className="w-4 h-4" />
                                    </span>
                                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                                        Sistem Join Code (TF-XXXXX)
                                    </h2>
                                </div>
                                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
                                    TaskFlow menggunakan sistem kode unik 6 karakter untuk mempermudah kolaborasi tanpa proses undangan email yang rumit.{' '}
                                    <strong className="font-semibold text-slate-700">Project Owner</strong> cukup membagikan kode proyek dari pengaturan, dan{' '}
                                    <strong className="font-semibold text-slate-700">Anggota Tim</strong> dapat menempelkan kode tersebut pada halaman dasbor untuk langsung bergabung ke dalam ruang kerja.
                                </p>

                                {/* Box Contoh Format Kode Proyek */}
                                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            CONTOH FORMAT KODE PROYEK
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Salin dan tempel kode ini pada kolom &ldquo;Gabung Proyek&rdquo;.
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2.5 self-start sm:self-auto">
                                        <span className="px-4 py-2 rounded-lg bg-indigo-50/90 border border-indigo-100 font-mono text-sm font-bold tracking-wider text-[#3B30D1]">
                                            {sampleCode}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={handleCopyCode}
                                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition shadow-2xs"
                                        >
                                            {copied ? (
                                                <>
                                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                    <span className="text-emerald-600">Tersalin</span>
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
                            </section>

                            {/* Bagian 3: Matriks Peran Dinamis */}
                            <section id="matriks-peran" className="scroll-mt-24 py-9 border-b border-slate-100">
                                <div className="flex items-center gap-2.5 mb-2">
                                    <span className="w-7 h-7 rounded-lg bg-indigo-50 text-[#3B30D1] flex items-center justify-center">
                                        <UserCheck className="w-4 h-4" />
                                    </span>
                                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                                        Matriks Peran Dinamis
                                    </h2>
                                </div>
                                <p className="text-xs sm:text-sm text-slate-500 mb-6">
                                    Setiap proyek memiliki pembagian hak akses yang jelas antara pembuat proyek dan anggota tim yang bergabung.
                                </p>

                                <div className="rounded-xl border border-slate-200/80 overflow-x-auto bg-white">
                                    <table className="w-full text-left border-collapse min-w-[520px]">
                                        <thead>
                                            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-bold">
                                                <th className="py-3.5 px-5 text-slate-700">Hak Akses &amp; Aktivitas</th>
                                                <th className="py-3.5 px-5 text-[#3B30D1]">Project Owner</th>
                                                <th className="py-3.5 px-5 text-slate-700">Anggota Tim</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-xs">
                                            {roleMatrix.map((row) => (
                                                <tr key={row.activity} className="hover:bg-slate-50/50 transition">
                                                    <td className="py-3.5 px-5 text-slate-700 font-medium">
                                                        {row.activity}
                                                    </td>
                                                    <td className="py-3.5 px-5">
                                                        {row.owner === 'yes' && (
                                                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#3B30D1]">
                                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                                <span>Ya</span>
                                                            </span>
                                                        )}
                                                        {row.owner === 'auto' && (
                                                            <span className="text-slate-500">Otomatis</span>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 px-5">
                                                        {row.member === 'yes' ? (
                                                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#3B30D1]">
                                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                                <span>Ya</span>
                                                            </span>
                                                        ) : (
                                                            <span className="text-slate-400">Tidak</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>

                            {/* Bagian 4: Papan Kanban 3 Kolom & Komentar */}
                            <section id="papan-kanban" className="scroll-mt-24 pt-9">
                                <div className="flex items-center gap-2.5 mb-2">
                                    <span className="w-7 h-7 rounded-lg bg-indigo-50 text-[#3B30D1] flex items-center justify-center">
                                        <Columns3 className="w-4 h-4" />
                                    </span>
                                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                                        Papan Kanban 3 Kolom
                                    </h2>
                                </div>
                                <p id="komentar-progres" className="scroll-mt-24 text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
                                    Alur kerja TaskFlow dirancang ringkas dengan tiga status utama agar tim selalu fokus pada penyelesaian tugas, dilengkapi catatan progres dan komentar di setiap kartu.
                                </p>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {/* Kartu To Do */}
                                    <div className="rounded-xl border border-slate-200/80 bg-white p-5">
                                        <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold mb-3">
                                            To Do
                                        </span>
                                        <h3 className="text-sm font-bold text-slate-900">
                                            To Do
                                        </h3>
                                        <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                            Daftar tugas yang telah direncanakan dan siap untuk dikerjakan oleh anggota tim.
                                        </p>
                                    </div>

                                    {/* Kartu In Progress */}
                                    <div className="rounded-xl border border-slate-200/80 bg-white p-5">
                                        <span className="inline-block px-2 py-0.5 rounded bg-indigo-50 text-[#3B30D1] text-[10px] font-bold mb-3">
                                            In Progress
                                        </span>
                                        <h3 className="text-sm font-bold text-slate-900">
                                            In Progress
                                        </h3>
                                        <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                            Tugas yang sedang aktif dikerjakan saat ini. Anggota dapat menambahkan komentar progres di sini.
                                        </p>
                                    </div>

                                    {/* Kartu Done */}
                                    <div className="rounded-xl border border-slate-200/80 bg-white p-5">
                                        <span className="inline-block px-2 py-0.5 rounded bg-sky-50 text-sky-600 text-[10px] font-bold mb-3">
                                            Done
                                        </span>
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Done
                                        </h3>
                                        <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                                            Tugas yang telah selesai dikerjakan dan diverifikasi oleh tim.
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </main>
                    </div>
                </div>

                {/* Footer */}
                <footer className="border-t border-slate-100 bg-white mt-12">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
                        <span>© 2025 TaskFlow. All rights reserved.</span>
                        <div className="flex items-center gap-5">
                            <Link href="/" className="hover:text-slate-600 transition">Home</Link>
                            <Link href={route('documentation')} className="font-semibold text-[#3B30D1]">
                                Documentation
                            </Link>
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