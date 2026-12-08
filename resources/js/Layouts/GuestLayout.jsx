import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-[#1E293B]">
            {/* Header / Navbar Atas */}
            <header className="bg-white border-b border-slate-100 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
                <div className="flex items-center gap-2">
                    <Link href="/" className="flex items-center gap-2 font-bold text-lg text-slate-900">
                        <div className="w-8 h-8 rounded-lg bg-[#3B30D1] flex items-center justify-center text-white font-extrabold text-lg">
                            T
                        </div>
                        <span>TaskFlow</span>
                    </Link>
                </div>

                <nav className="hidden md:flex items-center gap-6 text-sm text-slate-500 font-medium">
                    <Link href="/" className="hover:text-slate-900 transition">Home</Link>
                    <a href="#" className="hover:text-slate-900 transition">Documentation</a>
                </nav>

                <div className="flex items-center gap-4">
                    <button className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md px-2.5 py-1 bg-white">
                        🌐 EN <span className="text-xs">▼</span>
                    </button>
                    <div className="w-8 h-8 rounded-full bg-[#3B30D1] flex items-center justify-center text-white text-xs font-semibold">
                        👤
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
                {children}
            </main>

            {/* Footer */}
            <footer className="border-t border-slate-100 bg-white px-6 py-4 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400">
                <div>
                    © 2024 TaskFlow Inc. Built for streamlined productivity.
                </div>
                <div className="flex gap-4 mt-2 sm:mt-0">
                    <a href="#" className="hover:text-slate-600">Privacy Policy</a>
                    <a href="#" className="hover:text-slate-600">Terms of Service</a>
                    <a href="#" className="hover:text-slate-600">System Status</a>
                </div>
            </footer>
        </div>
    );
}