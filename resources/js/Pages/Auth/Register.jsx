import { useEffect, useState } from 'react';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        agree_terms: false,
    });

    useEffect(() => {
        return () => {
            reset('password', 'password_confirmation');
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route('register'));
    };

    return (
        <GuestLayout>
            <Head title="Buat Akun TaskFlow" />

            <div className="w-full max-w-lg flex flex-col items-center">
                {/* Badge & Title */}
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-indigo-600 border border-indigo-100 mb-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse"></span>
                    Ruang Kerja Modern
                </span>

                <h2 className="text-3xl font-bold text-slate-900 tracking-tight text-center font-serif">
                    Buat Akun TaskFlow
                </h2>
                <p className="text-sm text-slate-500 mt-1.5 mb-8 text-center">
                    Mulai kelola alur kerja dan kolaborasi tim secara terarah.
                </p>

                {/* Form Card */}
                <div className="w-full bg-white border border-slate-100 rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] p-6 sm:p-8">
                    {/* Social Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                        <button
                            type="button"
                            className="flex items-center justify-center gap-2 border border-slate-200 rounded-lg py-2.5 text-sm font-medium hover:bg-slate-50 transition"
                        >
                            <span className="text-red-500 font-bold">G</span> Daftar dengan Google
                        </button>
                        <button
                            type="button"
                            className="flex items-center justify-center gap-2 border border-slate-200 rounded-lg py-2.5 text-sm font-medium hover:bg-slate-50 transition"
                        >
                            <span className="font-bold">🐙</span> GitHub
                        </button>
                    </div>

                    {/* Divider */}
                    <div className="relative flex items-center justify-center mb-6">
                        <div className="border-t border-slate-100 w-full"></div>
                        <span className="absolute bg-white px-3 text-[10px] font-semibold text-slate-400 tracking-wider">
                            ATAU DAFTAR DENGAN EMAIL
                        </span>
                    </div>

                    <form onSubmit={submit} className="space-y-4">
                        {/* Nama Lengkap */}
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-xs font-bold text-slate-800 mb-1.5"
                            >
                                Nama Lengkap
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                                    <User size={16} />
                                </span>
                                <input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Contoh: Siti Rahma"
                                    className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                                    required
                                />
                            </div>
                            {errors.name && (
                                <p className="text-xs text-red-500 mt-1">{errors.name}</p>
                            )}
                        </div>

                        {/* Email Kerja */}
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-xs font-bold text-slate-800 mb-1.5"
                            >
                                Email Kerja
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                                    <Mail size={16} />
                                </span>
                                <input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="nama@email.com"
                                    className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                                    required
                                />
                            </div>
                            {errors.email && (
                                <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                            )}
                        </div>

                        {/* Kata Sandi */}
                        <div>
                            <div className="flex justify-between items-center mb-1.5">
                                <label
                                    htmlFor="password"
                                    className="block text-xs font-bold text-slate-800"
                                >
                                    Kata Sandi
                                </label>
                                <span className="text-[10px] text-slate-400">
                                    Minimal 8 karakter
                                </span>
                            </div>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                                    <Lock size={16} />
                                </span>
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={
                                        showPassword
                                            ? 'Sembunyikan kata sandi'
                                            : 'Tampilkan kata sandi'
                                    }
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="text-xs text-red-500 mt-1">{errors.password}</p>
                            )}
                        </div>

                        {/* Konfirmasi Kata Sandi */}
                        <div>
                            <label
                                htmlFor="password_confirmation"
                                className="block text-xs font-bold text-slate-800 mb-1.5"
                            >
                                Konfirmasi Kata Sandi
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                                    <Lock size={16} />
                                </span>
                                <input
                                    id="password_confirmation"
                                    type={showPasswordConfirmation ? 'text' : 'password'}
                                    value={data.password_confirmation}
                                    onChange={(e) =>
                                        setData('password_confirmation', e.target.value)
                                    }
                                    placeholder="Ulangi kata sandi"
                                    className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPasswordConfirmation((prev) => !prev)
                                    }
                                    aria-label={
                                        showPasswordConfirmation
                                            ? 'Sembunyikan konfirmasi kata sandi'
                                            : 'Tampilkan konfirmasi kata sandi'
                                    }
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition"
                                >
                                    {showPasswordConfirmation ? (
                                        <EyeOff size={16} />
                                    ) : (
                                        <Eye size={16} />
                                    )}
                                </button>
                            </div>
                            {errors.password_confirmation && (
                                <p className="text-xs text-red-500 mt-1">
                                    {errors.password_confirmation}
                                </p>
                            )}
                        </div>

                        {/* Checkbox Persetujuan */}
                        <div className="flex items-start gap-2.5 pt-1">
                            <input
                                id="agree"
                                type="checkbox"
                                checked={data.agree_terms}
                                onChange={(e) => setData('agree_terms', e.target.checked)}
                                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                required
                            />
                            <label
                                htmlFor="agree"
                                className="text-[11px] text-slate-500 leading-normal"
                            >
                                Saya menyetujui{' '}
                                <a
                                    href="#"
                                    className="underline text-indigo-600 hover:text-indigo-700"
                                >
                                    Ketentuan Layanan
                                </a>{' '}
                                dan{' '}
                                <a
                                    href="#"
                                    className="underline text-indigo-600 hover:text-indigo-700"
                                >
                                    Kebijakan Privasi TaskFlow
                                </a>
                                .
                            </label>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-[#3B30D1] hover:bg-[#3227B8] disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-lg transition shadow-sm flex items-center justify-center gap-1.5 mt-2"
                        >
                            {processing ? 'Memproses...' : 'Buat Akun & Mulai →'}
                        </button>
                    </form>

                    <p className="text-[10px] text-slate-400 text-center leading-relaxed mt-4 pt-4 border-t border-slate-50">
                        Peran akun Anda (Owner atau Anggota) akan otomatis ditentukan di dashboard
                        saat Anda membuat proyek baru atau bergabung dengan kode undangan.
                    </p>
                </div>

                {/* Link to Login */}
                <div className="mt-6 text-xs text-slate-500 text-center">
                    Sudah punya akun?{' '}
                    <Link
                        href={route('login')}
                        className="font-semibold text-indigo-600 hover:underline"
                    >
                        Masuk di sini
                    </Link>
                </div>

                {/* Security Badges */}
                <div className="mt-4 flex gap-4 justify-center text-[11px] text-slate-400">
                    <span>🛡️ Enkripsi 256-bit</span>
                    <span>⚡ Sinkronisasi Instan</span>
                </div>
            </div>
        </GuestLayout>
    );
}