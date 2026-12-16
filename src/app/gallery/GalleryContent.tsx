"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SectionHeading from "@/components/SectionHeading";
import GalleryCard from "@/components/GalleryCard";
import Lightbox from "@/components/Lightbox";
import CTAButton from "@/components/CTAButton";

const allPieces = [
  { title: "Diamond Cuban Link Chain", category: "Chains" },
  { title: "Gold Rope Chain", category: "Chains" },
  { title: "Platinum Franco Chain", category: "Chains" },
  { title: "Tanzanite Diamond Halo Pendant", category: "Pendants", image: "/Tanzanite W Diamond halo Pendant.png" },
  { title: "Custom Diamond JR Pendant", category: "Pendants", image: "/Custom Diamond Pendant JR.jpg" },
  { title: "Pear Shape Diamond Pendant", category: "Pendants", image: "/Pear Shape Diamond Pendant 1.jpg" },
  { title: "Princess Cut Solitaire Ring", category: "Rings", image: "/Open Art Ring Photo 2.png" },
  { title: "Oval Solitaire Claw Ring", category: "Rings", image: "/OpenAI Oval shape Ring Claw 1.png" },
  { title: "Oval Diamond Hidden Halo Ring", category: "Rings", image: "/Oval Diamond Ring w Hidden Halo.jpg" },
  { title: "Red Garnet Earrings", category: "Earrings", image: "/Red Garnet Earrings.jpg" },
  { title: "7CT Tennis Bracelet", category: "Bracelets", image: "/7CT Tennis Bracelet .png" },
  { title: "Gold Cuff Bracelet", category: "Bracelets" },
  { title: "Charm Link Bracelet", category: "Bracelets" },
];

// Categories shown in the gallery. Add "Chains" back here to show chain pieces again.
const filters = ["All", "Pendants", "Rings", "Earrings", "Bracelets"];

const visiblePieces = allPieces.filter((p) => filters.includes(p.category));

export default function GalleryContent() {
  const [active, setActive] = useState("All");
  const [lightbox, setLightbox] = useState<{ title: string; category: string; image?: string } | null>(null);

  const filtered =
    active === "All" ? visiblePieces : visiblePieces.filter((p) => p.category === active);

  return (
    <>
      <section className="pt-32 pb-12 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            label="Our Portfolio"
            title="Custom Jewelry Gallery"
            subtitle="Every piece in our gallery was designed from scratch for a real client. Browse our work and imagine what we can create for you."
          />

          {/* Filter Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setActive(f)}
                className={`px-5 py-2 text-xs font-light tracking-wider uppercase rounded-sm transition-all duration-200 ${
                  active === f
                    ? "bg-charcoal text-white"
                    : "bg-white text-gray-warm border border-gray-200 hover:border-gold/40"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filtered.map((piece, i) => (
                <GalleryCard
                  key={piece.title}
                  title={piece.title}
                  category={piece.category}
                  image={piece.image}
                  index={i}
                  onClick={() => setLightbox(piece)}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal mb-4">
            Like What You See?
          </h2>
          <p className="text-base font-light text-gray-warm leading-relaxed mb-8">
            Every piece starts with an idea. Let&apos;s talk about yours.
          </p>
          <CTAButton href="/contact" variant="primary" size="lg">
            Start Your Custom Piece
          </CTAButton>
        </div>
      </section>

      {/* Lightbox */}
      <Lightbox
        isOpen={!!lightbox}
        onClose={() => setLightbox(null)}
        title={lightbox?.title ?? ""}
        category={lightbox?.category ?? ""}
        image={lightbox?.image}
      />
    </>
  );
}
