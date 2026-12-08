import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';

export default function Navbar({ canLogin = true, canRegister = true }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { url, props } = usePage();
    const authUser = props?.auth?.user;

    const isHome = url === '/' || url.startsWith('/#');
    const isDocumentation = url.startsWith('/documentation');

    const closeMenu = () => setMobileMenuOpen(false);

    return (
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-100">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                {/* Logo TaskFlow */}
                <Link
                    href="/"
                    onClick={closeMenu}
                    className="flex items-center gap-2.5 font-bold text-base text-slate-900 shrink-0"
                >
                    <span className="w-8 h-8 rounded-lg bg-[#3B30D1] text-white flex items-center justify-center shadow-2xs">
                        <span className="grid grid-cols-2 gap-0.5">
                            <span className="w-1.5 h-1.5 rounded-[1px] bg-white" />
                            <span className="w-1.5 h-1.5 rounded-[1px] bg-white" />
                            <span className="w-1.5 h-1.5 rounded-[1px] bg-white" />
                            <span className="w-1.5 h-1.5 rounded-[1px] bg-white" />
                        </span>
                    </span>
                    <span>TaskFlow</span>
                </Link>

                {/* Navigasi Tengah (Desktop) */}
                <nav className="hidden md:flex items-center gap-6 text-sm h-16">
                    <Link
                        href="/"
                        className={`h-full inline-flex items-center transition ${
                            isHome
                                ? 'font-semibold text-[#3B30D1] border-b-2 border-[#3B30D1]'
                                : 'text-slate-500 hover:text-slate-900 font-medium'
                        }`}
                    >
                        Home
                    </Link>
                    <Link
                        href="/documentation"
                        className={`h-full inline-flex items-center transition ${
                            isDocumentation
                                ? 'font-semibold text-[#3B30D1] border-b-2 border-[#3B30D1]'
                                : 'text-slate-500 hover:text-slate-900 font-medium'
                        }`}
                    >
                        Documentation
                    </Link>
                </nav>

                {/* Tombol Aksi Kanan (Desktop) */}
                <div className="hidden md:flex items-center gap-2.5 shrink-0">
                    {authUser ? (
                        <Link
                            href="/dashboard"
                            className="px-4 py-2 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-sm font-semibold transition"
                        >
                            Dashboard
                        </Link>
                    ) : (
                        <>
                            {canLogin && (
                                <Link
                                    href="/login"
                                    className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-sm font-medium text-slate-700 transition"
                                >
                                    Login
                                </Link>
                            )}
                            {canRegister && (
                                <Link
                                    href="/register"
                                    className="px-3.5 py-1.5 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-sm font-semibold transition"
                                >
                                    Register
                                </Link>
                            )}
                        </>
                    )}
                </div>

                {/* Tombol Burger Menu (Mobile) */}
                <button
                    type="button"
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                    aria-label="Buka atau tutup menu navigasi"
                    aria-expanded={mobileMenuOpen}
                    className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-700 hover:bg-slate-100 transition"
                >
                    {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {/* Dropdown Menu Mobile */}
            {mobileMenuOpen && (
                <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3 shadow-sm">
                    <div className="flex flex-col space-y-1 text-sm">
                        <Link
                            href="/"
                            onClick={closeMenu}
                            className={`px-3 py-2 rounded-lg transition ${
                                isHome
                                    ? 'bg-indigo-50 text-[#3B30D1] font-semibold'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                            }`}
                        >
                            Home
                        </Link>
                        <Link
                            href="/documentation"
                            onClick={closeMenu}
                            className={`px-3 py-2 rounded-lg transition ${
                                isDocumentation
                                    ? 'bg-indigo-50 text-[#3B30D1] font-semibold'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                            }`}
                        >
                            Documentation
                        </Link>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                        {authUser ? (
                            <Link
                                href="/dashboard"
                                onClick={closeMenu}
                                className="w-full text-center px-4 py-2 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-sm font-semibold transition"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                {canLogin && (
                                    <Link
                                        href="/login"
                                        onClick={closeMenu}
                                        className="w-full text-center px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-700 transition"
                                    >
                                        Login
                                    </Link>
                                )}
                                {canRegister && (
                                    <Link
                                        href="/register"
                                        onClick={closeMenu}
                                        className="w-full text-center px-4 py-2 rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] text-white text-sm font-semibold transition"
                                    >
                                        Register
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}