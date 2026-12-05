import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = { title: "Our story" };

export default function AboutPage() {
  return (
    <div>
      <section className="story-hero">
        <span className="eyebrow"><i /> A SMALL INTRODUCTION</span>
        <h1>Less noise.<br /><em>More meaning.</em></h1>
        <p>Morrow began with a simple thought: what if the things we brought home were the things we wanted to keep?</p>
      </section>
      <section className="story-image"><Image src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1800&q=85" alt="Soft, natural textures in a considered home" fill sizes="100vw" /></section>
      <section className="manifesto story-manifesto"><div className="manifesto-copy"><span className="eyebrow"><i /> WHY MORROW EXISTS</span><h2>Thoughtful things,<br />for ordinary days.</h2><p>We’re a small independent shop with a soft spot for the useful, the tactile, and the quietly beautiful. We look for objects with a point of view and a reason to exist—then make room for them here.</p><p>Nothing here is chosen to fill a shelf. Each piece is selected to find its way into your daily rituals, your favourite corners, and the stories you’ll tell later.</p><Link className="text-link" href="/products">Meet the collection <ArrowUpRight size={14} /></Link></div><div className="story-aside"><span>OUR WAY OF LOOKING</span><strong>“Choose things that become part of the day.”</strong><small>THE MORROW NOTEBOOK · VOL. 01</small></div></section>
    </div>
  );
}
