import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { LogOut, User } from 'lucide-react';

export default function ProfileDropdown() {
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);
    const { props } = usePage();
    const user = props?.auth?.user;

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

    const handleLogout = () => {
        setOpen(false);
        router.post(route('logout'));
    };

    return (
        <div className="relative shrink-0" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                aria-haspopup="menu"
                aria-label="Menu profil pengguna"
                className="w-8 h-8 rounded-full bg-[#3B30D1] hover:bg-[#3126B5] text-white flex items-center justify-center transition focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
                <User className="w-4 h-4" />
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200/90 bg-white py-2 shadow-lg z-50"
                >
                    <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs font-bold text-slate-900 truncate">
                            {user?.name || 'Agustinus Henan'}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                            {user?.email || 'user@taskflow.app'}
                        </p>
                    </div>

                    <div className="pt-1">
                        <Link
                            href="/profile"
                            role="menuitem"
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition"
                        >
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span>Profil</span>
                        </Link>

                        <button
                            type="button"
                            role="menuitem"
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                        >
                            <LogOut className="w-3.5 h-3.5 text-rose-500" />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}