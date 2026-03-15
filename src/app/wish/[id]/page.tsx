"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import { Sparkles, Moon, Star, Copy, CheckCircle2, Facebook, MessageCircle } from "lucide-react";
import { FacebookShareButton, WhatsappShareButton, FacebookMessengerShareButton } from "react-share";
import { useEffect, useState } from "react";

export default function WishPage({ params, searchParams }: { params: { id: string }, searchParams: { url?: string } }) {
    const imageUrl = searchParams.url;
    const [copied, setCopied] = useState(false);
    const [pageUrl, setPageUrl] = useState("");

    useEffect(() => {
        // Clean up the URL so it looks short and nice to the user
        // We only needed the ?url= query string to pass the blob URL from the generate page
        if (typeof window !== "undefined") {
            const cleanUrl = `${window.location.origin}/wish/${params.id}`;
            setPageUrl(cleanUrl);
            window.history.replaceState({}, document.title, cleanUrl);
        }
    }, [params.id]);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(pageUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error(err);
        }
    };

    if (!imageUrl) {
        return notFound();
    }

    return (
        <main className="min-h-screen relative flex flex-col items-center justify-center py-12 px-4 bg-slate-900">
            <div className="absolute inset-0 z-0 bg-slate-900 pointer-events-none overflow-hidden">
                <div className="absolute top-10 left-10 text-gold-400 opacity-20 animate-pulse"><Moon size={120} /></div>
                <div className="absolute top-40 right-20 text-gold-400 opacity-20 rotate-45"><Star size={60} /></div>
                <div className="absolute bottom-20 left-1/4 text-gold-400 opacity-20"><Star size={40} /></div>
            </div>

            <div className="z-10 w-full max-w-md flex flex-col gap-8 items-center text-center">
                <h1 className="text-4xl font-bengali font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-amber-200 drop-shadow-md">
                    ঈদুল ফিতর মোবারক
                </h1>

                <div className="w-full aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl shadow-gold-500/20 border border-white/10 relative">
                    <img src={imageUrl} alt="Eid Mubarak Greeting" className="absolute inset-0 w-full h-full object-cover" />
                </div>

                <p className="text-slate-300 font-bengali text-xl font-medium">
                    আপনাকে এবং আপনার পরিবারকে ঈদুল ফিতরের শুভেচ্ছা!
                </p>

                <div className="flex flex-col gap-3 w-full mt-2">
                    <p className="text-slate-400 text-sm mb-1 uppercase tracking-wider font-semibold">Share your card</p>

                    <div className="flex gap-3 justify-center mb-2">
                        <FacebookShareButton url={pageUrl} className="hover:scale-110 transition-transform">
                            <div className="w-12 h-12 bg-[#1877F2] rounded-full flex items-center justify-center text-white shadow-lg">
                                <Facebook size={24} fill="white" />
                            </div>
                        </FacebookShareButton>

                        <FacebookMessengerShareButton url={pageUrl} appId="11234567890" className="hover:scale-110 transition-transform">
                            <div className="w-12 h-12 bg-gradient-to-tr from-[#00C6FF] to-[#0072FF] rounded-full flex items-center justify-center text-white shadow-lg">
                                <MessageCircle size={24} fill="white" />
                            </div>
                        </FacebookMessengerShareButton>

                        <WhatsappShareButton url={pageUrl} className="hover:scale-110 transition-transform">
                            <div className="w-12 h-12 bg-[#25D366] rounded-full flex items-center justify-center text-white shadow-lg">
                                <MessageCircle size={24} />
                            </div>
                        </WhatsappShareButton>
                    </div>

                    <button
                        onClick={handleCopy}
                        className="w-full py-3 px-4 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-white font-medium transition-all flex items-center justify-center gap-2"
                    >
                        {copied ? (
                            <><CheckCircle2 className="w-4 h-4 text-green-400" /> Copied to Clipboard!</>
                        ) : (
                            <><Copy className="w-4 h-4" /> Copy Link</>
                        )}
                    </button>
                </div>

                <Link
                    href="/"
                    className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-900 font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-gold-500/25 mt-4"
                >
                    <Sparkles className="w-5 h-5" /> Create Your Own Magic Card
                </Link>
            </div>
        </main>
    );
}
