import Navbar from '@/Components/Navbar';

export default function GuestLayout({ children }) {
    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-[#1E293B]">
            <Navbar />

            <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
                {children}
            </main>

            <footer className="border-t border-slate-100 bg-white px-6 py-4 flex flex-col sm:flex-row justify-between items-center text-[11px] text-slate-400">
                <div>© 2024 TaskFlow Inc. Built for streamlined productivity.</div>
                <div className="flex gap-4 mt-2 sm:mt-0">
                    <a href="#" className="hover:text-slate-600 transition">Privacy Policy</a>
                    <a href="#" className="hover:text-slate-600 transition">Terms of Service</a>
                    <a href="#" className="hover:text-slate-600 transition">System Status</a>
                </div>
            </footer>
        </div>
    );
}