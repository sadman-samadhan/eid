import { notFound } from "next/navigation";
import Link from "next/link";
import { Sparkles, Moon, Star } from "lucide-react";
import { list } from "@vercel/blob";
import ShareButtons from "./ShareButtons";

export default async function WishPage({ params }: { params: { id: string } }) {
    // 1. Fetch real blob URL securely from the server
    const { blobs } = await list({
        prefix: `eid-card-${params.id}`,
        limit: 1,
    });

    const blob = blobs[0];

    if (!blob) {
        return notFound();
    }

    const imageUrl = blob.url;

    return (
        <main className="min-h-screen relative flex flex-col items-center justify-center py-12 px-4 bg-slate-900">
            <div className="absolute inset-0 z-0 bg-slate-900 pointer-events-none overflow-hidden">
                <div className="absolute top-10 left-10 text-gold-400 opacity-20 animate-pulse"><Moon size={120} /></div>
                <div className="absolute top-40 right-20 text-gold-400 opacity-20 rotate-45"><Star size={60} /></div>
                <div className="absolute bottom-20 left-1/4 text-gold-400 opacity-20"><Star size={40} /></div>
            </div>

            <div className="z-10 w-full max-w-md flex flex-col gap-6 items-center text-center">
                <Link
                    href="/"
                    className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-900 font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-gold-500/25 mb-2"
                >
                    <Sparkles className="w-5 h-5" /> Create Your Own Magic Card
                </Link>

                <h1 className="text-4xl font-bengali font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-amber-200 drop-shadow-md">
                    ঈদুল ফিতর মোবারক
                </h1>

                <div className="w-full aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl shadow-gold-500/20 border border-white/10 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt="Eid Mubarak Greeting" className="absolute inset-0 w-full h-full object-cover" />
                </div>

                <p className="text-slate-300 font-bengali text-xl font-medium">
                    আপনাকে এবং আপনার পরিবারকে ঈদুল ফিতরের শুভেচ্ছা!
                </p>

                <div className="w-full mt-2">
                    <p className="text-slate-400 text-sm mb-3 uppercase tracking-wider font-semibold">Share your card</p>
                    <ShareButtons id={params.id} />
                </div>
            </div>
        </main>
    );
}
