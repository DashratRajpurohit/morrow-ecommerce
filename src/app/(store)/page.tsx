import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, MoveUpRight } from "lucide-react";
import { Newsletter } from "@/components/store/newsletter";
import { ProductGrid } from "@/components/store/product-grid";
import { ScrollReveal } from "@/components/store/scroll-reveal";
import { categories } from "@/lib/products";
import { getCatalogProducts } from "@/lib/services/product.service";
import type { Product } from "@/types";

export const revalidate = 60;

export default async function Home() {
  const products = await getCatalogProducts();
  const shortlistIds = ["arc-headphones", "halo-lamp", "weekender-tote", "pour-over-set"];
  const livingEditIds = ["arc-oak-coffee-table", "still-form-lounge-chair", "quiet-shape-vase", "soft-edge-stoneware-plates"];
  const selectInOrder = (ids: string[]) =>
    ids.map((id) => products.find((product) => product.id === id)).filter((product): product is Product => Boolean(product));
  const shortlist = selectInOrder(shortlistIds);
  const livingEdit = selectInOrder(livingEditIds);
  const reservedIds = new Set([...shortlistIds, ...livingEditIds]);
  const moreFinds = products.filter((product) => !reservedIds.has(product.id)).slice(0, 4);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><i /> A MORE CONSIDERED COLLECTION</span>
          <h1>Keep the<br />things that<br /><em>move you.</em></h1>
          <p className="hero-intro">Everyday objects, chosen with intention. Made to be used, loved, and kept a little longer.</p>
          <div className="hero-actions">
            <Link href="/products" className="button-dark">DISCOVER THE COLLECTION <ArrowUpRight size={15} /></Link>
            <a href="#collection" className="text-link">Take a look <ArrowDown size={13} /></a>
          </div>
          <div className="hero-note"><span className="note-stars">★★★★★</span><span>Little things, loved by 2,400+ people</span></div>
        </div>
        <div className="hero-visual">
          <Image
            src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1400&q=88"
            alt="Thoughtfully arranged home objects on a sunlit table"
            fill
            priority
            sizes="(max-width: 650px) 90vw, 48vw"
            className="hero-photo"
          />
          <span className="hero-stamp">THE<br />SLOW<br />EDIT</span>
          <div className="hero-caption"><span>OBJECTS FOR A LIFE WELL LIVED</span><span>01 — {String(products.length).padStart(2, "0")} / THE EVERYDAY EDIT</span></div>
        </div>
      </section>

      <div className="ticker" aria-label="Morrow values">
        <div className="ticker-track">
          <span>THOUGHTFULLY CHOSEN</span><b>✳</b><span>MADE TO BE KEPT</span><b>✳</b><span>LESS, BUT LOVELIER</span><b>✳</b><span>DESIGNED FOR DAILY LIFE</span><b>✳</b><span>THOUGHTFULLY CHOSEN</span>
        </div>
      </div>

      <ScrollReveal>
      <section className="section-wrap" id="collection">
        <div className="section-heading">
          <div><span className="section-kicker">01 / THE GOOD THINGS</span><h2>Consider this<br />your shortlist.</h2></div>
          <p>Well-made, well-loved, and worth bringing home. A few of our current favourites.</p>
          <Link href="/products" className="text-link">View everything <MoveUpRight size={14} /></Link>
        </div>
        <ProductGrid items={shortlist} />
      </section>
      </ScrollReveal>

      <ScrollReveal delay={90}>
      <section className="manifesto">
        <div className="manifesto-image">
          <Image
            src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85"
            alt="Quiet, sun-washed living space with natural materials"
            fill
            sizes="(max-width: 650px) 100vw, 50vw"
          />
        </div>
        <div className="manifesto-copy">
          <span className="eyebrow"><i /> NOT MORE. JUST MORE MEANING.</span>
          <h2>Buy less.<br />Feel more.</h2>
          <p>We think the best things aren’t the loudest. They’re the mug you reach for every morning, the lamp that makes 6pm softer. We find objects that earn their place, and stay there.</p>
          <Link href="/about" className="text-link">A little about us <ArrowUpRight size={14} /></Link>
        </div>
      </section>
      </ScrollReveal>

      <ScrollReveal>
      <section className="category-section">
        <div className="section-heading">
          <div><span className="section-kicker">02 / FIND YOUR EVERYDAY</span><h2>Browse by feeling.</h2></div>
          <p>For your spaces, rituals, little adventures, and everything in between.</p>
        </div>
        <div className="category-list">
          {categories.map((category, index) => (
            <Link className="category-item" href={`/categories/${category.slug}`} key={category.slug}>
              <span className="category-symbol">{category.symbol}</span>
              <span className="category-name">{category.name}<span className="category-count">0{index + 1}</span></span>
              <span className="category-count">{category.count}</span>
            </Link>
          ))}
        </div>
      </section>
      </ScrollReveal>

      <ScrollReveal delay={100}>
      <section className="section-wrap home-living-edit">
        <div className="section-heading">
          <div><span className="section-kicker">03 / A SOFTER HOME</span><h2>Room to feel<br />more at home.</h2></div>
          <p>Thoughtful furniture and small finishing touches for spaces that feel like yours.</p>
          <Link href="/categories/living" className="text-link">Explore living <MoveUpRight size={14} /></Link>
        </div>
        <ProductGrid items={livingEdit} />
      </section>
      </ScrollReveal>

      <ScrollReveal>
      <section className="section-wrap" style={{ paddingTop: 0 }}>
        <div className="section-heading">
          <div><span className="section-kicker">04 / MORE TO DISCOVER</span><h2>A few more good things.</h2></div>
          <Link href="/products" className="text-link">Browse the full edit <ArrowUpRight size={14} /></Link>
        </div>
        <ProductGrid items={moreFinds} />
      </section>
      </ScrollReveal>

      <ScrollReveal>
      <Newsletter />
      </ScrollReveal>
    </>
  );
}
