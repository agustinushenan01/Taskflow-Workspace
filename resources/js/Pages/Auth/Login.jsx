import { useEffect } from 'react';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, Lock, Mail } from 'lucide-react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '', // atau username
        password: '',
        remember: false,
    });

    useEffect(() => {
        return () => {
            reset('password');
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route('login'));
    };

    return (
        <GuestLayout>
            <Head title="Masuk ke Akun" />

            <div className="w-full max-w-lg flex flex-col items-center">
                {/* Badge Icon */}
                <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-3 shadow-sm">
                    ✓
                </div>

                <h2 className="text-3xl font-bold text-slate-900 tracking-tight text-center font-serif">
                    Masuk ke Akun
                </h2>
                <p className="text-sm text-slate-500 mt-1.5 mb-8 text-center">
                    Kelola proyek dan pantau progres tugas tim Anda.
                </p>

                {/* Form Card */}
                <div className="w-full bg-white border border-slate-100 rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] p-8">
                    {/* Social Buttons */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                        <button type="button" className="flex items-center justify-center gap-2 border border-slate-200 rounded-lg py-2.5 text-sm font-medium hover:bg-slate-50 transition">
                            <span className="text-red-500 font-bold">G</span> Google
                        </button>
                        <button type="button" className="flex items-center justify-center gap-2 border border-slate-200 rounded-lg py-2.5 text-sm font-medium hover:bg-slate-50 transition">
                            <span className="font-bold">🐙</span> GitHub
                        </button>
                    </div>

                    {/* Divider */}
                    <div className="relative flex items-center justify-center mb-6">
                        <div className="border-t border-slate-100 w-full"></div>
                        <span className="absolute bg-white px-3 text-[10px] font-semibold text-slate-400 tracking-wider">
                            ATAU MASUK DENGAN EMAIL
                        </span>
                    </div>

                    <form onSubmit={submit} className="space-y-4">
                        {/* Email / Username */}
                        <div>
                            <label className="block text-xs font-bold text-slate-800 mb-1.5">Alamat Email atau Username</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                                    <Mail size={16} />
                                </span>
                                <input
                                    type="text"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="nama@perusahaan.com atau username"
                                    className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                                    required
                                />
                            </div>
                            {errors.email && <span className="text-xs text-red-500 mt-1">{errors.email}</span>}
                        </div>

                        {/* Kata Sandi */}
                        <div>
                            <div className="flex justify-between items-center mb-1.5">
                                <label className="block text-xs font-bold text-slate-800">Kata Sandi</label>
                                {canResetPassword && (
                                    <Link href={route('password.request')} className="text-[11px] text-indigo-600 hover:underline">
                                        Lupa kata sandi?
                                    </Link>
                                )}
                            </div>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                                    <Lock size={16} />
                                </span>
                                <input
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                                    required
                                />
                                <button type="button" className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600">
                                    <Eye size={16} />
                                </button>
                            </div>
                            {errors.password && <span className="text-xs text-red-500 mt-1">{errors.password}</span>}
                        </div>

                        {/* Remember Me */}
                        <div className="flex items-center gap-2 pt-1">
                            <input
                                id="remember_me"
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <label htmlFor="remember_me" className="text-xs text-slate-500">
                                Ingat sesi saya (30 hari)
                            </label>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-[#3B30D1] hover:bg-[#3227B8] text-white font-semibold text-sm py-3 rounded-lg transition shadow-sm flex items-center justify-center gap-1.5 mt-2"
                        >
                            Masuk ke Ruang Kerja →
                        </button>
                    </form>
                </div>

                {/* Link to Register */}
                <div className="mt-6 text-xs text-slate-500 text-center">
                    Belum memiliki akun? <Link href={route('register')} className="font-semibold text-indigo-600 hover:underline">Daftar sekarang</Link>
                </div>

                {/* Security & Status Badges */}
                <div className="mt-4 flex gap-4 justify-center text-[11px] text-slate-400">
                    <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Sistem Operasional</span>
                    <span>🔒 Enkripsi TLS 256-bit</span>
                </div>
            </div>
        </GuestLayout>
    );
}