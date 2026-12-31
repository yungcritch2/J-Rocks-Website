"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MAX_IMAGES, budgets, pieceTypes, timelines } from "@/lib/inquiry-options";

type Photo = { id: number; blob: Blob; url: string };

// Phone photos are far bigger than needed. Each one is redrawn smaller in the
// browser before it is sent, so uploads are quick and stay under the size limit.
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  let last: Blob | null = null;
  for (const [maxSide, quality] of [[1600, 0.82], [1280, 0.72], [1024, 0.6]] as const) {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.fillStyle = "#ffffff"; // transparent PNGs get a white background, not black
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    last = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (last && last.size <= 900_000) break;
  }
  bitmap.close();
  if (!last) throw new Error("could not encode");
  return last;
}

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  pieceType: "",
  budget: "",
  timeline: "",
  message: "",
};

export default function ContactForm() {
  const [formData, setFormData] = useState(emptyForm);
  const [company, setCompany] = useState(""); // hidden field; only bots fill it in
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<{ ref: string; signedIn: boolean } | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const nextPhotoId = useRef(1);

  // A signed-in customer doesn't retype their details.
  useEffect(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : { customer: null }))
      .then((data: { customer: { name: string; email: string; phone: string } | null }) => {
        if (!data.customer) return;
        setSignedIn(true);
        const c = data.customer;
        setFormData((f) => ({
          ...f,
          name: f.name || c.name,
          email: f.email || c.email,
          phone: f.phone || c.phone,
        }));
      })
      .catch(() => {});
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  async function addPhotos(files: FileList | File[]) {
    setPhotoNote(null);
    const picked = Array.from(files).filter((f) => f.type.startsWith("image/"));
    const room = MAX_IMAGES - photos.length;
    if (picked.length > room) setPhotoNote(`You can attach up to ${MAX_IMAGES} photos.`);
    const added: Photo[] = [];
    for (const file of picked.slice(0, Math.max(0, room))) {
      try {
        const blob = await shrink(file);
        added.push({ id: nextPhotoId.current++, blob, url: URL.createObjectURL(blob) });
      } catch {
        setPhotoNote(`"${file.name}" couldn't be read. Try a JPG or PNG.`);
      }
    }
    if (added.length) setPhotos((old) => [...old, ...added].slice(0, MAX_IMAGES));
  }

  function removePhoto(id: number) {
    setPhotos((old) => {
      const gone = old.find((p) => p.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return old.filter((p) => p.id !== id);
    });
    setPhotoNote(null);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);
    const body = new FormData();
    Object.entries(formData).forEach(([key, value]) => body.append(key, value));
    body.append("company", company);
    photos.forEach((p, i) => body.append("images", p.blob, `inspiration-${i + 1}.jpg`));
    try {
      const res = await fetch("/api/inquiries", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Something went wrong sending your inquiry. Please try again.");
      } else {
        photos.forEach((p) => URL.revokeObjectURL(p.url));
        setPhotos([]);
        setFormData(emptyForm);
        setSent({ ref: data.ref, signedIn: Boolean(data.signedIn) });
      }
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        role="status"
        className="text-center py-10"
      >
        <div className="w-14 h-14 mx-auto mb-6 rounded-full bg-cream flex items-center justify-center text-gold">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="font-heading text-3xl font-semibold text-charcoal mb-3">Thank you</h3>
        <p className="text-sm font-light text-gray-warm leading-relaxed max-w-md mx-auto">
          Your inquiry is in. We&apos;ll be in touch shortly.
        </p>
        <p className="text-xs font-light tracking-wider uppercase text-gray-400 mt-6">
          Your reference: <span className="text-charcoal">{sent.ref}</span>
        </p>
        {sent.signedIn && (
          <p className="text-sm font-light text-gray-warm mt-6">
            You can follow it on{" "}
            <Link href="/account" className="text-gold underline underline-offset-4">your account page</Link>.
          </p>
        )}
      </motion.div>
    );
  }

  const inputClasses =
    "w-full px-4 py-3 bg-white border border-gray-200 rounded-sm text-sm font-light text-charcoal placeholder:text-gray-400 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/20 transition-colors duration-200";

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      {!signedIn && (
        <p className="text-xs font-light text-gray-400 -mt-3">
          Have an account?{" "}
          <Link href="/account/sign-in" className="text-gold underline underline-offset-4">Sign in</Link>{" "}
          first to follow this inquiry from your account page.
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="name" className="block text-xs font-light tracking-wider uppercase text-gray-warm mb-2">
            Full Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder="Your full name"
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-xs font-light tracking-wider uppercase text-gray-warm mb-2">
            Email Address *
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="your@email.com"
            className={inputClasses}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="phone" className="block text-xs font-light tracking-wider uppercase text-gray-warm mb-2">
            Phone Number
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="(555) 123-4567"
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="pieceType" className="block text-xs font-light tracking-wider uppercase text-gray-warm mb-2">
            Type of Piece *
          </label>
          <select
            id="pieceType"
            name="pieceType"
            required
            value={formData.pieceType}
            onChange={handleChange}
            className={inputClasses}
          >
            <option value="">Select piece type</option>
            {Object.entries(pieceTypes).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="budget" className="block text-xs font-light tracking-wider uppercase text-gray-warm mb-2">
            Budget Range
          </label>
          <select
            id="budget"
            name="budget"
            value={formData.budget}
            onChange={handleChange}
            className={inputClasses}
          >
            <option value="">Select budget range</option>
            {Object.entries(budgets).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="timeline" className="block text-xs font-light tracking-wider uppercase text-gray-warm mb-2">
            Desired Timeline
          </label>
          <select
            id="timeline"
            name="timeline"
            value={formData.timeline}
            onChange={handleChange}
            className={inputClasses}
          >
            <option value="">Select timeline</option>
            {Object.entries(timelines).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Inspiration photos */}
      <div>
        <label htmlFor="images" className="block text-xs font-light tracking-wider uppercase text-gray-warm mb-2">
          Upload Inspiration Images
        </label>
        <input
          ref={fileInput}
          id="images"
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) addPhotos(e.target.files);
            e.target.value = "";
          }}
        />
        {photos.length < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addPhotos(e.dataTransfer.files);
            }}
            className={`w-full border-2 border-dashed rounded-sm p-8 text-center transition-colors duration-200 cursor-pointer ${
              dragging ? "border-gold bg-cream/50" : "border-gray-200 hover:border-gold/40"
            }`}
          >
            <svg
              className="w-8 h-8 mx-auto mb-3 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="block text-sm font-light text-gray-400">
              Drag &amp; drop images here or click to browse
            </span>
            <span className="block text-xs font-light text-gray-400 mt-1">
              Up to {MAX_IMAGES} photos, JPG or PNG
            </span>
          </button>
        )}
        {photos.length > 0 && (
          <ul className="grid grid-cols-4 gap-3 mt-3">
            {photos.map((p, i) => (
              <li key={p.id} className="relative aspect-square rounded-sm overflow-hidden border border-gray-200 bg-marble">
                {/* A local preview of the visitor's own file: next/image can't load it. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={`Inspiration photo ${i + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(p.id)}
                  aria-label={`Remove photo ${i + 1}`}
                  className="absolute top-1 right-1 w-7 h-7 rounded-full bg-charcoal/80 text-white flex items-center justify-center hover:bg-charcoal"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
        {photoNote && <p className="text-xs font-light text-amber-800 mt-2">{photoNote}</p>}
      </div>

      <div>
        <label htmlFor="message" className="block text-xs font-light tracking-wider uppercase text-gray-warm mb-2">
          Describe Your Vision *
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          value={formData.message}
          onChange={handleChange}
          placeholder="Tell us about the custom piece you envision — materials, style, meaning, or any inspiration..."
          className={`${inputClasses} resize-none`}
        />
      </div>

      {/* Hidden from people; bots fill it in and are ignored. */}
      <input
        type="text"
        name="company"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      {error && (
        <p role="alert" className="text-sm text-red-800 bg-red-50 border border-red-100 rounded-sm px-4 py-3">
          {error}
        </p>
      )}

      <motion.button
        type="submit"
        disabled={sending}
        whileHover={{ scale: sending ? 1 : 1.02 }}
        whileTap={{ scale: sending ? 1 : 0.98 }}
        className="w-full px-8 py-4 bg-charcoal text-white text-sm font-light tracking-wider uppercase hover:bg-gold transition-colors duration-300 rounded-sm disabled:opacity-60"
      >
        {sending ? "Sending..." : "Submit Inquiry"}
      </motion.button>
      <p className="text-[11px] font-light text-gray-400 text-center">
        We use these details only to reply about your piece.{" "}
        <Link href="/privacy" className="underline underline-offset-2">Privacy</Link>
      </p>
    </motion.form>
  );
}
