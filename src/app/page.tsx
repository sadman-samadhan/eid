"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toPng } from "html-to-image";
import { Moon, Star, Image as ImageIcon, Loader2, Sparkles, Wand2, Share2, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [bkash, setBkash] = useState("");
  const [wish, setWish] = useState("");

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImg, setGeneratedImg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      setGeneratedImg(null); // Reset generated on new upload
    }
  };

  const generateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setGeneratedImg(null);
    setErrorMsg(null);

    const formData = new FormData();
    if (image) formData.append("image", image);
    formData.append("name", name);

    const promptStr = image
      ? "Create a high-quality, 3D cute cartoon 3D render for Eid-ul-Fitr. Festive background with crescent moon and lanterns. Maintain the person's facial features from the uploaded image but stylize them as a cute 3D character wearing traditional Eid Panjabi/Sari, holding an Eid greeting card."
      : "Create a high-quality, 3D cute cartoon 3D render for Eid-ul-Fitr of a cute boy or girl. Festive background with crescent moon and lanterns. They should be wearing traditional Eid clothes and smiling cheerfully holding an Eid Mubarak greeting card.";

    formData.append("prompt", promptStr);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (data.fallback) {
        setErrorMsg("API quota exceeded or model unavailable. Using the lovely default image instead!");
      }
      setGeneratedImg(data.image);
    } catch (error: unknown) {
      const err = error as Error;
      console.error("Error generating card:", err);
      setErrorMsg(err.message || "Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const shareCard = async () => {
    if (!cardRef.current) return;
    setIsUploading(true);

    try {
      // Small pause to let fonts render correctly before screenshotting
      await new Promise(r => setTimeout(r, 100));
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, quality: 0.95 });

      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: dataUrl }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // The clean shareable URL
      const shareUrl = `${window.location.origin}/wish/${data.id}`;

      // Auto-copy to clipboard
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 3000);
      } catch (err) {
        console.error("Failed to copy link", err);
      }

      // Pass the image URL as query param just for the view page rendering, 
      // but the user will share the clean URL.
      router.push(`/wish/${data.id}?url=${encodeURIComponent(data.url)}`);
    } catch (error: unknown) {
      const err = error as Error;
      alert("Error uploading card: " + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <main className="min-h-screen relative overflow-hidden flex flex-col items-center py-12 px-4 sm:px-6">
      <div className="absolute inset-0 z-0 bg-slate-900 pointer-events-none overflow-hidden">
        <motion.div animate={{ y: [0, -20, 0] }} transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }} className="absolute top-10 left-10 text-gold-400 opacity-20"><Moon size={120} /></motion.div>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 40, ease: "linear" }} className="absolute top-40 right-20 text-gold-400 opacity-20"><Star size={60} /></motion.div>
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }} className="absolute bottom-20 left-1/4 text-gold-400 opacity-20"><Star size={40} /></motion.div>
      </div>

      <div className="z-10 w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        {/* Form Column */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/10 dark:bg-slate-800/50 backdrop-blur-lg p-8 rounded-3xl border border-white/20 shadow-2xl"
        >
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-bengali font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-amber-200 mb-2">ঈদুল ফিতর মোবারক</h1>
            <p className="text-slate-300">Create your AI Magic Eid Greeting Card</p>
          </div>

          <form onSubmit={generateCard} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-slate-200">Your Photo (Optional)</label>
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer border-slate-500 hover:border-gold-400 hover:bg-slate-800/50 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                    {previewUrl ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={previewUrl} alt="Preview" className="h-24 w-auto object-contain rounded-md" />
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-8 h-8 mb-2 text-slate-400" />
                        <p className="text-sm text-slate-400">Click to upload image</p>
                      </>
                    )}
                  </div>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                </label>
              </div>
              <p className="text-xs text-slate-400 mt-2">Upload your photo to transform yourself into a 3D Pixar character!</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-slate-200">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-slate-600 focus:border-gold-400 focus:ring-1 focus:ring-gold-400 outline-none transition-all text-white font-bengali"
                placeholder="আপনার নাম লিখুন"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-slate-200">বিকাশ (Optional)</label>
              <p className="text-xs text-amber-200/80 mb-2 font-bengali">আপনার বিকাশ নম্বরটি শুধুমাত্র কার্ডে দেখানোর জন্য ব্যবহৃত হবে</p>
              <input
                type="text"
                value={bkash}
                onChange={e => setBkash(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-slate-600 focus:border-gold-400 focus:ring-1 focus:ring-gold-400 outline-none transition-all text-white font-mono"
                placeholder="01XXXXXXXXX"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-slate-200">Personal Wish (Optional)</label>
              <textarea
                value={wish}
                onChange={e => setWish(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-slate-600 focus:border-gold-400 focus:ring-1 focus:ring-gold-400 outline-none transition-all text-white font-bengali resize-none"
                placeholder="আপনার শুভেচ্ছা বার্তা লিখুন..."
              />
            </div>

            {errorMsg && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/50 text-red-400 text-sm">
                <p className="font-semibold">Generation Failed</p>
                <p>{errorMsg}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-slate-900 font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-gold-500/25 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Generating AI Magic...</>
              ) : (
                <><Wand2 className="w-5 h-5" /> Generate Avatar</>
              )}
            </button>
          </form>
        </motion.div>

        {/* Preview Column */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col items-center justify-center min-h-[500px]"
        >
          <AnimatePresence mode="wait">
            {!generatedImg ? (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-sm aspect-[4/5] rounded-3xl border-2 border-dashed border-slate-600 flex flex-col items-center justify-center text-slate-500 p-8 text-center bg-slate-800/20"
              >
                <Sparkles className="w-16 h-16 mb-4 text-slate-700" />
                <p>Fill out the form and click Generate to see your magical Eid Greeting Card here!</p>
              </motion.div>
            ) : (
              <motion.div
                key="card"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md flex flex-col gap-6"
              >
                {/* The actual card that gets captured */}
                <div
                  ref={cardRef}
                  className="w-full aspect-[4/5] rounded-3xl overflow-hidden relative shadow-2xl bg-slate-900 font-bengali"
                  style={{ fontFamily: "'Hind Siliguri', sans-serif" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={generatedImg} alt="Generated AI" crossOrigin="anonymous" className="absolute inset-0 w-full h-full object-cover" />

                  {/* Overlay */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent pt-32 pb-8 px-6 text-center flex flex-col items-center">

                    {/* Render the Wish logic */}
                    <div className="text-white/95 text-lg leading-snug drop-shadow-lg mb-4 whitespace-pre-line font-medium">
                      {wish ? wish : (
                        bkash
                          ? `ঈদের চাঁদ আকাশে,\nসালামী দিন বিকাশে।\nঈদ মুবারক 🌙`
                          : `সাদা রুটি মাংসের ঝুল\nখেতে তুমি করো না ভুল।\nরোজা রাখছি এতদিন\nদাওয়াত দিলাম ঈদের দিন।\nঈদ মুবারক 🌙`
                      )}
                    </div>

                    {bkash && (
                      <div className="inline-flex bg-[#E2136E]/90 backdrop-blur-md text-white px-5 py-2 rounded-full text-base font-bold shadow-xl items-center gap-2 mb-4">
                        <span className="opacity-90">বিকাশ:</span> <span>{bkash}</span>
                      </div>
                    )}

                    {/* Render Name at the very bottom */}
                    <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-amber-200 drop-shadow-md">
                      {name}
                    </h2>
                  </div>
                </div>

                <button
                  onClick={shareCard}
                  disabled={isUploading}
                  className="w-full py-4 px-6 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-xl disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isUploading ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Publishing Card...</>
                  ) : copiedLink ? (
                    <><CheckCircle2 className="w-5 h-5 text-green-600" /> Link Copied!</>
                  ) : (
                    <><Share2 className="w-5 h-5" /> Share & Get Unique Link</>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </main>
  );
}
