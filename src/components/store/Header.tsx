import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getCurrentCart } from "@/rest/wix-store-cart";
import { useHydrated } from "@/hooks/use-hydrated";

export function Header() {
  const hydrated = useHydrated();
  const { data: cart } = useQuery({
    queryKey: ["cart"],
    queryFn: getCurrentCart,
    enabled: hydrated,
    refetchOnWindowFocus: true,
  });
  const count = (cart?.lineItems ?? []).reduce(
    (n: number, l: any) => n + (l.quantity ?? 0),
    0,
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="font-serif text-xl font-semibold tracking-tight">
          Wildroot<span className="text-primary">.</span>
        </Link>
        <nav className="hidden gap-8 text-sm text-muted-foreground md:flex">
          <Link to="/" className="hover:text-foreground">Shop</Link>
          <a href="/#story" className="hover:text-foreground">Our story</a>
          <a href="/#craft" className="hover:text-foreground">The craft</a>
        </nav>
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium hover:border-primary/40"
        >
          <span>Cart</span>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground">
            {hydrated ? count : 0}
          </span>
        </Link>
      </div>
    </header>
  );
}