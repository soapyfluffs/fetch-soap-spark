import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { queryProducts } from "@/rest/wix-store-catalog";
import { Header } from "@/components/store/Header";
import { useHydrated } from "@/hooks/use-hydrated";
import heroImg from "@/assets/hero-soap.jpg";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const hydrated = useHydrated();
  const { data, isLoading, error } = useQuery({
    queryKey: ["products"],
    queryFn: () => queryProducts({ limit: 24 }),
    enabled: hydrated,
  });
  const products = data?.products ?? [];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-2 md:items-center md:py-24">
        <div>
          <p className="mb-4 text-xs uppercase tracking-[0.25em] text-muted-foreground">
            Small-batch · Cold process
          </p>
          <h1 className="font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">
            Soap made slowly, from things that grow.
          </h1>
          <p className="mt-6 max-w-md text-base text-muted-foreground">
            Each bar is poured by hand in a small studio, cured for six weeks,
            and cut the day it ships. Only organic oils, botanical essentials,
            and nothing you can't pronounce.
          </p>
          <div className="mt-8 flex gap-3">
            <a
              href="#shop"
              className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90"
            >
              Shop the bars
            </a>
            <a
              href="#story"
              className="rounded-full border border-border px-6 py-3 text-sm font-medium hover:border-primary/40"
            >
              Our story
            </a>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-secondary">
          <img
            src={heroImg}
            alt="Handmade botanical bar soaps on linen"
            className="h-full w-full object-cover"
            loading="eager"
          />
        </div>
      </section>

      {/* Product grid */}
      <section id="shop" className="mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-10 flex items-end justify-between">
          <h2 className="font-serif text-3xl md:text-4xl">The collection</h2>
          <span className="text-sm text-muted-foreground">
            {hydrated && !isLoading ? `${products.length} bars` : "\u00A0"}
          </span>
        </div>

        {!hydrated || isLoading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[4/5] rounded-xl bg-muted" />
                <div className="mt-4 h-4 w-2/3 rounded bg-muted" />
                <div className="mt-2 h-4 w-1/4 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
            Couldn't load the catalog. Check back in a moment.
          </p>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <h3 className="font-serif text-2xl">The shelves are empty</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Add products in your Wix dashboard to see them here.
            </p>
          </div>
        ) : (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p: any) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Story */}
      <section id="story" className="border-t border-border/60 bg-secondary/40">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2">
          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.25em] text-muted-foreground">
              Our story
            </p>
            <h2 className="font-serif text-4xl leading-tight">
              A small studio, an old craft.
            </h2>
          </div>
          <div className="space-y-4 text-muted-foreground">
            <p>
              Wildroot began at a farmhouse sink with one pot, one mold, and a
              bar of soap that finally didn't dry our hands out. Six years later
              we still make everything the same way — in batches of forty, by
              two pairs of hands.
            </p>
            <p>
              We source our oils from small mills, our botanicals from farmers
              we know by name, and our fragrance from steam-distilled essentials
              — never synthetics.
            </p>
          </div>
        </div>
      </section>

      {/* Craft */}
      <section id="craft" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="mb-12 font-serif text-4xl">The craft</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { n: "01", t: "Blend", d: "Organic oils are warmed and blended with saponifying lye and botanicals." },
            { n: "02", t: "Cure", d: "Bars rest on cedar racks for six weeks until they ring hard and mild." },
            { n: "03", t: "Cut", d: "Each loaf is hand-cut the morning it ships — never a day before." },
          ].map((s) => (
            <div key={s.n} className="rounded-xl border border-border/60 bg-card p-8">
              <span className="font-serif text-2xl text-accent">{s.n}</span>
              <h3 className="mt-4 font-serif text-xl">{s.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-6 py-10 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Wildroot Soap Co. — Made by hand.
        </div>
      </footer>
    </div>
  );
}

function ProductCard({ product }: { product: any }) {
  const img = product?.media?.main?.image?.url;
  const price = product?.actualPriceRange?.minValue?.formattedAmount;
  const compare = product?.compareAtPriceRange?.minValue?.formattedAmount;
  const soldOut = product?.inventory?.availabilityStatus === "OUT_OF_STOCK";
  return (
    <Link
      to="/products/$slug"
      params={{ slug: product.slug }}
      className="group block"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-secondary">
        {img ? (
          <img
            src={img}
            alt={product?.media?.main?.image?.altText || product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            No image
          </div>
        )}
        {soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium">
            Sold out
          </span>
        )}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h3 className="font-serif text-lg leading-snug">{product.name}</h3>
        <div className="whitespace-nowrap text-sm">
          {compare && compare !== price && (
            <span className="mr-2 text-muted-foreground line-through">{compare}</span>
          )}
          <span className="font-medium">{price}</span>
        </div>
      </div>
    </Link>
  );
}
