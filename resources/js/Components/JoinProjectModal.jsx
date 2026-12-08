import { useEffect, useState } from "react";
import {
    ArrowRight,
    ClipboardPaste,
    IdCard,
    KeyRound,
    ShieldCheck,
    UserPlus,
    X,
} from "lucide-react";

export default function JoinProjectModal({
    open,
    onClose,
    onSubmitCode,
    processing = false,
    errorMessage = "",
    initialCode = "",
}) {
    const [code, setCode] = useState(initialCode);
    const [localError, setLocalError] = useState("");
    const [pasteFeedback, setPasteFeedback] = useState("");

    useEffect(() => {
        if (open) {
            setCode(formatDisplayCode(initialCode));
            setLocalError("");
            setPasteFeedback("");
        }
    }, [open, initialCode]);

    useEffect(() => {
        if (!open) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                onClose?.();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    function formatDisplayCode(raw) {
        const cleaned = (raw || "")
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "")
            .slice(0, 8);

        if (cleaned.startsWith("TF") && cleaned.length > 2) {
            return `TF - ${cleaned.slice(2)}`;
        }
        return cleaned;
    }

    const handleChange = (e) => {
        setLocalError("");
        setPasteFeedback("");
        setCode(formatDisplayCode(e.target.value));
    };

    const handlePaste = async () => {
        setLocalError("");
        try {
            const clipboardText = await navigator.clipboard.readText();
            if (!clipboardText) {
                setPasteFeedback("Clipboard masih kosong.");
                return;
            }
            setCode(formatDisplayCode(clipboardText));
            setPasteFeedback("Kode berhasil ditempel.");
        } catch {
            setPasteFeedback(
                "Akses clipboard diblokir browser. Gunakan Ctrl+V atau ketik manual."
            );
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const alphanumeric = code.replace(/[^A-Z0-9]/g, "");

        if (alphanumeric.length < 6) {
            setLocalError(
                "Masukkan 6–8 karakter kode undangan (contoh: TF-94K2L)."
            );
            return;
        }

        const normalizedCode = alphanumeric.startsWith("TF")
            ? `TF-${alphanumeric.slice(2)}`
            : alphanumeric;

        onSubmitCode?.(normalizedCode);
    };

    const activeError = errorMessage || localError;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="join-modal-heading"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose?.();
                }
            }}
            className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
            <div className="relative w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-slate-200/90 px-5 sm:px-7 pt-5 sm:pt-7 pb-6 shadow-2xl">
                {/* Tombol Tutup (X) */}
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup modal"
                    className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                >
                    <X className="w-4 h-4" />
                </button>

                {/* Header */}
                <div className="flex flex-col items-start sm:items-center text-left sm:text-center">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-[#3B30D1] flex items-center justify-center mb-3.5">
                        <KeyRound className="w-4 h-4" />
                    </div>

                    <h2
                        id="join-modal-heading"
                        className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight"
                    >
                        <span className="sm:hidden">Gabung Proyek Baru</span>
                        <span className="hidden sm:inline">Gabung ke Proyek</span>
                    </h2>

                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed max-w-xs sm:hidden">
                        Masukkan kode undangan dari{" "}
                        <strong className="font-semibold text-slate-700">
                            Project Owner
                        </strong>{" "}
                        untuk masuk ke ruang kerja tim.
                    </p>

                    <p className="mt-1.5 text-xs text-slate-500 leading-relaxed max-w-xs hidden sm:block">
                        Masukkan 6 karakter kode undangan tim yang dibagikan
                        oleh{" "}
                        <strong className="font-semibold text-slate-700">
                            Project Owner
                        </strong>{" "}
                        untuk mulai berkolaborasi.
                    </p>
                </div>

                {/* Form Kode Undangan */}
                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    <label
                        htmlFor="join_code_field"
                        className="block sm:hidden text-[11px] font-bold text-slate-800"
                    >
                        Kode Undangan Proyek (Join Code)
                    </label>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 sm:p-3">
                        <div className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-2 focus-within:border-[#3B30D1] focus-within:ring-1 focus-within:ring-[#3B30D1]">
                            <input
                                id="join_code_field"
                                type="text"
                                value={code}
                                onChange={handleChange}
                                placeholder="TF - 94K2L"
                                autoFocus
                                className="flex-1 bg-transparent font-mono text-sm sm:text-base font-bold tracking-[0.2em] text-center text-[#3B30D1] placeholder:text-indigo-300 outline-none uppercase"
                            />

                            {/* Tombol Tempel (Mobile) */}
                            <button
                                type="button"
                                onClick={handlePaste}
                                className="sm:hidden px-2.5 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-[#3B30D1] text-[11px] font-semibold shrink-0 transition"
                            >
                                Tempel
                            </button>

                            {/* Ikon Tempel (Web/Desktop) */}
                            <button
                                type="button"
                                onClick={handlePaste}
                                title="Tempel kode"
                                aria-label="Tempel kode dari clipboard"
                                className="hidden sm:inline-flex p-1 rounded-md text-slate-400 hover:text-[#3B30D1] hover:bg-indigo-50/70 shrink-0 transition"
                            >
                                <ClipboardPaste className="w-4 h-4" />
                            </button>
                        </div>

                        <p className="mt-2 inline-flex items-center gap-1.5 text-[10px] text-slate-400">
                            <span className="w-3.5 h-3.5 rounded-full border border-slate-300 text-[9px] font-bold inline-flex items-center justify-center text-slate-500">
                                i
                            </span>
                            <span className="sm:hidden">
                                Format standar: TF-XXXXX
                            </span>
                            <span className="hidden sm:inline">
                                Kode terdiri dari 6–8 digit huruf dan angka
                                (contoh: TF-94K2L).
                            </span>
                        </p>

                        {pasteFeedback && (
                            <p className="mt-1 text-[10px] font-medium text-[#3B30D1]">
                                {pasteFeedback}
                            </p>
                        )}
                    </div>

                    {activeError && (
                        <p className="text-xs font-medium text-rose-600">
                            {activeError}
                        </p>
                    )}

                    {/* Info Akses Mobile */}
                    <div className="sm:hidden rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5 flex items-start gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-[#3B30D1] shrink-0 mt-0.5" />
                        <div className="text-[11px] leading-relaxed">
                            <p className="font-bold text-slate-900">
                                Akses Terproteksi
                            </p>
                            <p className="text-slate-500 mt-0.5">
                                Otomatis bergabung sebagai{" "}
                                <strong className="font-semibold text-slate-700">
                                    Anggota Tim
                                </strong>{" "}
                                dengan akses ke Papan Kanban &amp; Diskusi
                                Tugas.
                            </p>
                        </div>
                    </div>

                    {/* Info Peran Web/Desktop */}
                    <div className="hidden sm:flex rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5 items-start gap-3">
                        <span className="w-7 h-7 rounded-lg bg-white border border-indigo-100 text-[#3B30D1] flex items-center justify-center shrink-0 mt-0.5">
                            <IdCard className="w-3.5 h-3.5" />
                        </span>
                        <div className="text-left">
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[11px] font-bold text-slate-800">
                                    Peran Anda:
                                </span>
                                <span className="px-2 py-0.5 rounded bg-indigo-100/80 text-[#3B30D1] text-[10px] font-bold">
                                    Anggota Tim (Member)
                                </span>
                            </div>
                            <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                                Anda akan dapat melihat papan tugas, memindahkan
                                progres tugas, dan menambahkan catatan komentar
                                pada sprint aktif.
                            </p>
                        </div>
                    </div>

                    {/* Tombol Aksi */}
                    <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2.5">
                        <button
                            type="submit"
                            disabled={processing}
                            className="sm:order-2 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 sm:py-2.5 rounded-xl sm:rounded-lg bg-[#3B30D1] hover:bg-[#3126B5] disabled:opacity-60 text-white text-xs font-semibold shadow-sm transition"
                        >
                            <UserPlus className="w-4 h-4 sm:hidden" />
                            <span className="sm:hidden">
                                {processing
                                    ? "Memproses..."
                                    : "Gabung ke Ruang Kerja"}
                            </span>
                            <span className="hidden sm:inline">
                                {processing
                                    ? "Memproses..."
                                    : "Gabung Proyek Sekarang"}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
                        </button>

                        <button
                            type="button"
                            onClick={onClose}
                            className="sm:order-1 hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
                        >
                            Batal
                        </button>
                    </div>
                </form>

                {/* Catatan Bawah Web/Desktop */}
                <p className="hidden sm:block mt-5 pt-4 border-t border-slate-100 text-center text-[10px] text-slate-400">
                    Belum menerima kode undangan?{" "}
                    <button
                        type="button"
                        onClick={onClose}
                        className="font-semibold text-[#3B30D1] hover:underline"
                    >
                        Hubungi Project Owner
                    </button>{" "}
                    atau minta mereka mengirim undangan langsung melalui email.
                </p>
            </div>
        </div>
    );
}