"use client";

import { Copy, CheckCircle2, Facebook, MessageCircle } from "lucide-react";
import { FacebookShareButton, WhatsappShareButton, FacebookMessengerShareButton } from "react-share";
import { useEffect, useState } from "react";

export default function ShareButtons({ id }: { id: string }) {
    const [copied, setCopied] = useState(false);
    const [pageUrl, setPageUrl] = useState("");

    useEffect(() => {
        if (typeof window !== "undefined") {
            const cleanUrl = `${window.location.origin}/wish/${id}`;
            setPageUrl(cleanUrl);
        }
    }, [id]);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(pageUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error(err);
        }
    };

    if (!pageUrl) return null;

    return (
        <div className="flex flex-col gap-3 w-full">
            <div className="flex gap-3 justify-center mb-2">
                <FacebookShareButton url={pageUrl} className="hover:scale-110 shadow-xl transition-transform">
                    <div className="w-12 h-12 bg-[#1877F2] rounded-full flex items-center justify-center text-white">
                        <Facebook size={24} fill="white" />
                    </div>
                </FacebookShareButton>

                <FacebookMessengerShareButton url={pageUrl} appId="11234567890" className="hover:scale-110 shadow-xl transition-transform">
                    <div className="w-12 h-12 bg-gradient-to-tr from-[#00C6FF] to-[#0072FF] rounded-full flex items-center justify-center text-white">
                        <MessageCircle size={24} fill="white" />
                    </div>
                </FacebookMessengerShareButton>

                <WhatsappShareButton url={pageUrl} className="hover:scale-110 shadow-xl transition-transform">
                    <div className="w-12 h-12 bg-[#25D366] rounded-full flex items-center justify-center text-white">
                        <MessageCircle size={24} />
                    </div>
                </WhatsappShareButton>
            </div>

            <button
                onClick={handleCopy}
                className="w-full py-3 px-4 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 shadow-xl text-white font-medium transition-all flex items-center justify-center gap-2"
            >
                {copied ? (
                    <><CheckCircle2 className="w-4 h-4 text-green-400" /> Copied to Clipboard!</>
                ) : (
                    <><Copy className="w-4 h-4" /> Copy Link</>
                )}
            </button>
        </div>
    );
}
