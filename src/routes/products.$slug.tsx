import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { getProductBySlug } from "@/rest/wix-store-catalog";
import { addToCart } from "@/rest/wix-store-cart";
import { Header } from "@/components/store/Header";
import { useHydrated } from "@/hooks/use-hydrated";

export const Route = createFileRoute("/products/$slug")({
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const hydrated = useHydrated();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => getProductBySlug(slug),
    enabled: hydrated,
  });

  const [choices, setChoices] = useState<Record<string, string>>({});
  const [modChoices, setModChoices] = useState<Record<string, string>>({});
  const [freeText, setFreeText] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const gallery: any[] = product?.media?.itemsInfo?.items ?? [];
  const heroImg = gallery[0]?.image?.url ?? product?.media?.main?.image?.url;

  const options: any[] = product?.options ?? [];
  const modifiers: any[] = product?.modifiers ?? [];
  const variants: any[] = product?.variantsInfo?.variants ?? [];

  const resolvedVariant = useMemo(() => {
    if (!options.length) return null;
    return variants.find((v) =>
      (v.choices ?? []).every(
        (c: any) => choices[c.optionChoiceIds.optionId] === c.optionChoiceIds.choiceId,
      ),
    );
  }, [options.length, variants, choices]);

  const missingVariant = options.length > 0 && !resolvedVariant;
  const missingMandatoryMod = modifiers.some((m) => {
    if (!m.mandatory) return false;
    if (m.modifierRenderType === "TEXT_CHOICES") return !modChoices[m.key];
    return !freeText[m.freeTextSettings?.key]?.trim();
  });
  const variantOutOfStock = resolvedVariant && !resolvedVariant.inventoryStatus?.inStock;
  const soldOut = product?.inventory?.availabilityStatus === "OUT_OF_STOCK";
  const disabled = busy || missingVariant || missingMandatoryMod || !!variantOutOfStock || soldOut;

  async function handleAdd() {
    if (!product) return;
    setBusy(true);
    setErr(null);
    try {
      await addToCart(product.id, resolvedVariant?.id, 1, {
        modifierChoices: Object.keys(modChoices).length ? modChoices : undefined,
        customTextFields: Object.keys(freeText).length ? freeText : undefined,
      });
      await qc.invalidateQueries({ queryKey: ["cart"] });
      navigate({ to: "/cart" });
    } catch (e: any) {
      setErr(e?.message ?? "Couldn't add to cart");
    } finally {
      setBusy(false);
    }
  }

  const price =
    resolvedVariant?.price?.actualPrice?.formattedAmount ??
    product?.actualPriceRange?.minValue?.formattedAmount;
  const compare =
    resolvedVariant?.price?.compareAtPrice?.formattedAmount ??
    product?.compareAtPriceRange?.minValue?.formattedAmount;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to shop
        </Link>
      </div>

      {!hydrated || isLoading ? (
        <div className="mx-auto max-w-6xl px-6 pb-24">
          <div className="grid gap-12 md:grid-cols-2">
            <div className="aspect-square animate-pulse rounded-xl bg-muted" />
            <div className="space-y-4">
              <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-4 w-1/4 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </div>
      ) : !product ? (
        <div className="mx-auto max-w-2xl px-6 py-24 text-center">
          <h1 className="font-serif text-3xl">We can't find that bar</h1>
          <p className="mt-2 text-muted-foreground">It may have sold through, or the link may be wrong.</p>
          <Link to="/" className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
            Back to shop
          </Link>
        </div>
      ) : (
        <div className="mx-auto grid max-w-6xl gap-12 px-6 pb-24 md:grid-cols-2">
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-xl bg-secondary">
              {heroImg && (
                <img src={heroImg} alt={product.name} className="h-full w-full object-cover" />
              )}
            </div>
            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {gallery.slice(0, 4).map((g) => (
                  <div key={g.id} className="aspect-square overflow-hidden rounded-lg bg-secondary">
                    <img src={g.image?.url} alt={g.altText || product.name} className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h1 className="font-serif text-4xl leading-tight">{product.name}</h1>
            <div className="mt-3 flex items-baseline gap-3">
              {compare && compare !== price && (
                <span className="text-muted-foreground line-through">{compare}</span>
              )}
              <span className="text-2xl">{price}</span>
            </div>

            {product.plainDescription && (
              <div
                className="prose prose-sm mt-6 max-w-none text-muted-foreground"
                dangerouslySetInnerHTML={{ __html: product.plainDescription }}
              />
            )}

            {options.map((opt: any) => (
              <div key={opt.id} className="mt-6">
                <p className="mb-2 text-sm font-medium">{opt.name}</p>
                <div className="flex flex-wrap gap-2">
                  {(opt.choicesSettings?.choices ?? []).map((c: any) => {
                    const selected = choices[opt.id] === c.choiceId;
                    return (
                      <button
                        key={c.choiceId}
                        type="button"
                        disabled={!c.inStock}
                        onClick={() => setChoices((s) => ({ ...s, [opt.id]: c.choiceId }))}
                        className={`rounded-full border px-4 py-2 text-sm transition ${
                          selected ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/40"
                        } ${!c.inStock ? "cursor-not-allowed opacity-40 line-through" : ""}`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {modifiers.map((m: any) => (
              <div key={m.id} className="mt-6">
                <p className="mb-2 text-sm font-medium">
                  {m.name}
                  {m.mandatory && <span className="text-destructive"> *</span>}
                </p>
                {m.modifierRenderType === "TEXT_CHOICES" ? (
                  <div className="flex flex-wrap gap-2">
                    {(m.choicesSettings?.choices ?? []).map((c: any) => {
                      const selected = modChoices[m.key] === c.key;
                      return (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => setModChoices((s) => ({ ...s, [m.key]: c.key }))}
                          className={`rounded-full border px-4 py-2 text-sm ${
                            selected ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/40"
                          }`}
                        >
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={freeText[m.freeTextSettings?.key] ?? ""}
                    onChange={(e) =>
                      setFreeText((s) => ({ ...s, [m.freeTextSettings.key]: e.target.value }))
                    }
                    maxLength={m.freeTextSettings?.maxLength ?? 200}
                    className="w-full rounded-lg border border-border bg-card px-4 py-2 text-sm outline-none focus:border-primary"
                  />
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={handleAdd}
              disabled={disabled}
              className="mt-8 w-full rounded-full bg-primary px-6 py-4 text-sm font-medium text-primary-foreground transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              {soldOut || variantOutOfStock
                ? "Out of stock"
                : busy
                ? "Adding…"
                : missingVariant
                ? "Select an option"
                : missingMandatoryMod
                ? "Complete required fields"
                : "Add to cart"}
            </button>

            {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
          </div>
        </div>
      )}
    </div>
  );
}