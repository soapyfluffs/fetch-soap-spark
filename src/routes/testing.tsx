import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { queryProducts } from "@/rest/wix-store-catalog";
import { getCurrentCart } from "@/rest/wix-store-cart";
import { useHydrated } from "@/hooks/use-hydrated";
import heroImg from "@/assets/hero-soap.jpg";
import logoImg from "@/assets/soapyfluffs-logo.jpg";
import { ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/testing")({
  head: () => ({
    meta: [{ title: "Design preview — SoapyFluffs" }],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Lato:wght@400;700&display=swap",
      },
    ],
  }),
  component: Testing,
});

// Design tokens for this preview only — scoped to .sf-preview so nothing
// here touches the live site's shared styles or components.
// Colors/fonts pulled directly from the real SoapyFluffs brand board
// (navy / hot pink #FF69B4 / mint / cream, Montserrat + Lato).
const tokens = `
.sf-preview {
  --t-bg: #f7efda;
  --t-bg-alt: #efe3c3;
  --t-navy: #17213b;
  --t-ink: #17213b;
  --t-muted: #5b6478;
  --t-primary: #ff69b4;
  --t-primary-deep: #d94897;
  --t-mint: #8fe3d0;
  --t-mint-deep: #2f9c86;
  --t-line: rgba(23, 33, 59, 0.14);
  --t-card: #ffffff;
  font-family: "Lato", ui-sans-serif, system-ui, sans-serif;
  background: var(--t-bg);
  color: var(--t-ink);
}
.sf-preview .t-display {
  font-family: "Montserrat", ui-sans-serif, system-ui, sans-serif;
  letter-spacing: -0.01em;
}
.sf-preview .t-bubble {
  border-radius: 9999px;
}
`;

function Testing() {
  const hydrated = useHydrated();
  const { data, isLoading, error } = useQuery({
    queryKey: ["products"],
    queryFn: () => queryProducts({ limit: 24 }),
    enabled: hydrated,
  });
  const { data: cart } = useQuery({
    queryKey: ["cart"],
    queryFn: getCurrentCart,
    enabled: hydrated,
    refetchOnWindowFocus: true,
  });
  const cartCount = (cart?.lineItems ?? []).reduce(
    (n: number, l: any) => n + (l.quantity ?? 0),
    0,
  );
  const products = data?.products ?? [];
  const [featured, ...rest] = products;

  return (
    <div className="sf-preview min-h-screen">
      <style>{tokens}</style>

      {/* Internal preview banner — remove before this ever goes live */}
      <div className="bg-[var(--t-navy)] px-6 py-2 text-center text-xs font-medium text-white">
        Design preview — not linked from the live site · viewing at /testing
        <Link to="/" className="ml-3 underline underline-offset-2 hover:opacity-80">
          Back to current homepage
        </Link>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--t-line)] bg-[var(--t-bg)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link to="/testing" className="flex items-center gap-3">
            <img
              src={logoImg}
              alt="SoapyFluffs — Making Fluffy Suds"
              className="t-bubble h-12 w-12 object-cover shadow-sm"
            />
            <span className="t-display hidden text-lg font-extrabold text-[var(--t-navy)] sm:inline">
              SoapyFluffs
            </span>
          </Link>
          <nav className="hidden gap-8 text-sm font-semibold md:flex">
            <a href="#shop" className="hover:text-[var(--t-primary-deep)]">Shop</a>
            <a href="#makers" className="hover:text-[var(--t-primary-deep)]">Local makers</a>
            <a href="#story" className="hover:text-[var(--t-primary-deep)]">Our story</a>
          </nav>
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 border-b-2 border-[var(--t-navy)] px-1 pb-0.5 text-sm font-semibold"
          >
            Cart ({hydrated ? cartCount : 0})
          </Link>
        </div>
      </header>

      {/* Hero — asymmetric, off the "label / headline / two pills / image" template pattern */}
      <section className="relative overflow-hidden border-b border-[var(--t-line)]">
        <div className="mx-auto grid max-w-6xl gap-0 px-6 pt-14 pb-0 md:grid-cols-[1.1fr_0.9fr] md:items-end md:pt-20">
          <div className="relative pb-14 md:pb-20">
            {/* small bubble hints — a nod to the brand pattern, not the whole pattern */}
            <span className="t-bubble pointer-events-none absolute -left-3 top-2 hidden h-4 w-4 bg-[var(--t-mint)]/70 md:block" />
            <span className="t-bubble pointer-events-none absolute left-24 -top-3 hidden h-2.5 w-2.5 bg-[var(--t-primary)]/60 md:block" />

            <span className="t-display t-bubble inline-block bg-[var(--t-mint)] px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-[var(--t-navy)]">
              Hamilton, Ohio
            </span>
            <h1 className="t-display mt-5 text-[13vw] font-extrabold leading-[0.95] tracking-tight text-[var(--t-navy)] sm:text-6xl md:text-7xl">
              Soap for
              <br />
              soap people.
            </h1>
            <p className="mt-6 max-w-md text-base text-[var(--t-muted)]">
              We hand-pour every bar in small batches and log the lot number
              on the label, so you always know exactly which batch you're
              holding. Then we fill the rest of the shop with stuff made by
              people we actually know — like{" "}
              <span className="font-bold text-[var(--t-navy)]">
                Dog Mom Coffee Co.
              </span>{" "}
              right down the shelf.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href="#shop"
                className="t-bubble inline-flex items-center gap-1.5 bg-[var(--t-primary)] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--t-primary-deep)]"
              >
                Shop the bars
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="#makers"
                className="text-sm font-bold text-[var(--t-navy)] underline decoration-[var(--t-mint-deep)] decoration-2 underline-offset-4 hover:text-[var(--t-primary-deep)]"
              >
                Meet the local makers we carry
              </a>
            </div>
          </div>
          <div className="relative -mb-6 aspect-[4/5] overflow-hidden md:mb-0 md:aspect-auto md:h-[34rem]">
            <img
              src={heroImg}
              alt="Handmade botanical bar soaps"
              className="h-full w-full object-cover"
              loading="eager"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-[var(--t-card)]/95 px-5 py-3 text-xs font-bold backdrop-blur">
              <span className="text-[var(--t-navy)]">Every bar, batch-numbered</span>
              <span className="text-[var(--t-primary-deep)]">Cured 6 weeks</span>
            </div>
          </div>
        </div>
      </section>

      {/* Shop */}
      <section id="shop" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-10 flex items-end justify-between border-b border-[var(--t-line)] pb-4">
          <h2 className="t-display text-3xl font-bold text-[var(--t-navy)] md:text-4xl">
            The shelf
          </h2>
          <span className="text-sm font-medium text-[var(--t-muted)]">
            {hydrated && !isLoading ? `${products.length} items` : " "}
          </span>
        </div>

        {!hydrated || isLoading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[4/5] bg-[var(--t-bg-alt)]" />
                <div className="mt-4 h-4 w-2/3 bg-[var(--t-bg-alt)]" />
                <div className="mt-2 h-4 w-1/4 bg-[var(--t-bg-alt)]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="border border-[var(--t-primary)]/40 bg-[var(--t-primary)]/5 p-6 text-sm">
            Couldn't load the catalog. Check back in a moment.
          </p>
        ) : products.length === 0 ? (
          <div className="border border-dashed border-[var(--t-line)] p-12 text-center">
            <h3 className="t-display text-2xl font-bold text-[var(--t-navy)]">
              The shelves are empty
            </h3>
            <p className="mt-2 text-sm text-[var(--t-muted)]">
              Add products in your Wix dashboard to see them here.
            </p>
          </div>
        ) : (
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {featured && (
              <div className="sm:col-span-2 lg:col-span-2">
                <ProductCard product={featured} large />
              </div>
            )}
            {rest.map((p: any) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Local makers / consignment shelf — the honest version of "our story" */}
      <section id="makers" className="border-y border-[var(--t-line)] bg-[var(--t-bg-alt)]">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="t-display text-3xl font-bold text-[var(--t-navy)] md:text-4xl">
            More than one maker's shelf
          </h2>
          <p className="mt-4 max-w-xl text-[var(--t-muted)]">
            Alongside our own bars, we carry a small, rotating lineup of
            local makers — coffee, tea and herbs by weight, jewelry, and
            more. Come in for soap, leave with a bag from three different
            small businesses.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: "Dog Mom Coffee Co.", tag: "Small-batch coffee" },
              { name: "Arius & Pho", tag: "Loose tea & herbs, by weight" },
              { name: "Earth Rocks", tag: "Stones & crystals" },
              { name: "D-House of Ravenhawk", tag: "Handmade goods" },
            ].map((m) => (
              <div
                key={m.name}
                className="border border-[var(--t-line)] border-t-4 border-t-[var(--t-mint)] bg-[var(--t-card)] p-5"
              >
                <p className="t-display text-lg font-bold leading-snug text-[var(--t-navy)]">
                  {m.name}
                </p>
                <p className="mt-1 text-xs uppercase tracking-wide text-[var(--t-muted)]">
                  {m.tag}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section id="story" className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
          <h2 className="t-display text-4xl font-bold leading-tight text-[var(--t-navy)]">
            Made by hand,
            <br />
            in small batches,
            <br />
            in Hamilton.
          </h2>
          <div className="space-y-4 text-[var(--t-muted)]">
            <p>
              Every bar we sell is poured, cured, and cut in-house — and we
              log the batch number right on the label, so if you ever love a
              bar (or have a question about one), we can tell you exactly
              when and how it was made.
            </p>
            <p>
              We built SoapyFluffs to be a soap studio first, but also a
              place for other small local makers to have a shelf without
              needing a storefront of their own. If you make something
              small-batch and local, we'd love to talk.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--t-line)] bg-[var(--t-navy)] text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-10 text-sm text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-semibold text-white">
            © {new Date().getFullYear()} SoapyFluffs — Hamilton, Ohio
          </span>
          <span>Making Fluffy Suds. Every batch numbered.</span>
        </div>
      </footer>
    </div>
  );
}

function ProductCard({ product, large }: { product: any; large?: boolean }) {
  const img = product?.media?.main?.image?.url;
  const price = product?.actualPriceRange?.minValue?.formattedAmount;
  const compare = product?.compareAtPriceRange?.minValue?.formattedAmount;
  const soldOut = product?.inventory?.availabilityStatus === "OUT_OF_STOCK";
  return (
    <Link to="/products/$slug" params={{ slug: product.slug }} className="group block">
      <div
        className={`relative overflow-hidden bg-[var(--t-bg-alt)] ${large ? "aspect-[16/10]" : "aspect-[4/5]"}`}
      >
        {img ? (
          <img
            src={img}
            alt={product?.media?.main?.image?.altText || product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[var(--t-muted)]">
            No image
          </div>
        )}
        {soldOut && (
          <span className="absolute left-0 top-0 bg-[var(--t-navy)] px-3 py-1 text-xs font-semibold text-white">
            Sold out
          </span>
        )}
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3 border-b border-[var(--t-line)] pb-3">
        <h3
          className={`t-display font-bold leading-snug text-[var(--t-navy)] ${large ? "text-2xl" : "text-lg"}`}
        >
          {product.name}
        </h3>
        <div className="whitespace-nowrap text-sm">
          {compare && compare !== price && (
            <span className="mr-2 text-[var(--t-muted)] line-through">{compare}</span>
          )}
          <span className="font-bold text-[var(--t-primary-deep)]">{price}</span>
        </div>
      </div>
    </Link>
  );
}
