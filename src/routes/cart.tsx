import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCurrentCart,
  updateCartItemQuantity,
  removeFromCart,
  checkout,
} from "@/rest/wix-store-cart";
import { Header } from "@/components/store/Header";
import { useHydrated } from "@/hooks/use-hydrated";

export const Route = createFileRoute("/cart")({
  component: CartPage,
});

function CartPage() {
  const hydrated = useHydrated();
  const qc = useQueryClient();
  const { data: cart, isLoading, refetch } = useQuery({
    queryKey: ["cart"],
    queryFn: getCurrentCart,
    enabled: hydrated,
  });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Re-fetch after returning from Wix hosted checkout
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "visible") refetch();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [refetch]);

  const lines: any[] = cart?.lineItems ?? [];

  async function updateQty(id: string, q: number) {
    setErr(null);
    try {
      await updateCartItemQuantity(id, q);
      await qc.invalidateQueries({ queryKey: ["cart"] });
    } catch (e: any) {
      setErr(e?.message ?? "Update failed");
    }
  }
  async function remove(id: string) {
    setErr(null);
    try {
      await removeFromCart(id);
      await qc.invalidateQueries({ queryKey: ["cart"] });
    } catch (e: any) {
      setErr(e?.message ?? "Remove failed");
    }
  }
  async function goCheckout() {
    setBusy(true);
    setErr(null);
    try {
      window.location.href = await checkout();
    } catch (e: any) {
      setErr(e?.message ?? "Checkout failed");
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="mx-auto max-w-4xl px-6 py-16">
        <h1 className="font-serif text-4xl">Your cart</h1>

        {!hydrated || isLoading ? (
          <p className="mt-8 text-muted-foreground">Loading…</p>
        ) : lines.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="text-muted-foreground">Your cart is empty.</p>
            <Link
              to="/"
              className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground"
            >
              Shop the bars
            </Link>
          </div>
        ) : (
          <>
            <ul className="mt-10 divide-y divide-border">
              {lines.map((l) => (
                <li key={l.id} className="flex gap-4 py-6">
                  <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-secondary">
                    {l.image?.url && (
                      <img src={l.image.url} alt={l.productName?.original} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-serif text-lg">{l.productName?.original}</h3>
                        {(l.descriptionLines ?? []).map((d: any, i: number) => (
                          <p key={i} className="text-xs text-muted-foreground">
                            {d.name?.original}: {d.plainText?.original ?? d.colorInfo?.original}
                          </p>
                        ))}
                      </div>
                      <div className="text-right">
                        {l.fullPrice?.formattedAmount &&
                          l.fullPrice.formattedAmount !== l.price?.formattedAmount && (
                            <div className="text-xs text-muted-foreground line-through">
                              {l.fullPrice.formattedAmount}
                            </div>
                          )}
                        <div className="text-sm font-medium">{l.price?.formattedAmount}</div>
                      </div>
                    </div>
                    <div className="mt-auto flex items-center gap-4 pt-4">
                      <div className="inline-flex items-center rounded-full border border-border">
                        <button
                          className="px-3 py-1 text-sm"
                          onClick={() => updateQty(l.id, Math.max(1, l.quantity - 1))}
                        >
                          −
                        </button>
                        <span className="min-w-8 text-center text-sm">{l.quantity}</span>
                        <button
                          className="px-3 py-1 text-sm"
                          onClick={() => updateQty(l.id, l.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => remove(l.id)}
                        className="text-xs text-muted-foreground hover:text-destructive"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col items-end gap-4 border-t border-border pt-8">
              <p className="text-sm text-muted-foreground">
                Taxes and shipping calculated at checkout.
              </p>
              <button
                onClick={goCheckout}
                disabled={busy}
                className="rounded-full bg-primary px-8 py-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
              >
                {busy ? "Redirecting…" : "Checkout"}
              </button>
              {err && <p className="text-sm text-destructive">{err}</p>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}