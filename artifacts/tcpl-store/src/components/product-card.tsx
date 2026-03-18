import { Link } from "wouter";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import type { Product } from "@workspace/api-client-react";
import { useAddToCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { useQueryClient } from "@tanstack/react-query";
import { getGetCartQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export function ProductCard({ product }: { product: Product }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Added to cart",
          description: `${product.name} has been added to your cart.`,
        });
      },
    }
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCartMutation.mutate({
      data: {
        sessionId: getSessionId(),
        productId: product.id,
        quantity: 1,
        selectedSize: product.sizes?.[0] || null
      }
    });
  };

  const saleRate = parseFloat(product.price);
  const mrp = product.mrp ? parseFloat(product.mrp) : null;
  const discount = mrp && mrp > saleRate
    ? Math.round(((mrp - saleRate) / mrp) * 100)
    : 0;

  return (
    <Link href={`/products/${product.id}`}>
      <div className="group bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full cursor-pointer relative">
        {discount > 0 && (
          <div className="absolute top-3 right-3 z-10 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded shadow-sm">
            {discount}% OFF
          </div>
        )}

        <div className="aspect-square bg-slate-100 relative overflow-hidden p-6 flex items-center justify-center">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="object-contain w-full h-full mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="text-muted-foreground/30 font-display font-bold text-2xl tracking-widest rotate-[-45deg]">
              TCPL
            </div>
          )}
        </div>

        <div className="p-5 flex flex-col flex-1">
          <div className="text-xs text-muted-foreground mb-1 font-medium tracking-wide uppercase">
            {product.brand?.name || "TCPL"}
          </div>
          <h3 className="font-bold text-foreground line-clamp-2 mb-3 group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          <div className="mt-auto pt-3 border-t border-border/50">
            <div className="flex items-end justify-between gap-2">
              <div className="flex-1">
                <div className="text-xs text-muted-foreground mb-0.5">Sale Rate (Excl. GST)</div>
                <div className="text-lg font-bold text-primary">
                  {formatCurrency(saleRate)}
                </div>
                {mrp && mrp > saleRate && (
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-xs text-muted-foreground line-through">MRP {formatCurrency(mrp)}</span>
                    <span className="text-xs text-emerald-600 font-semibold">Save {formatCurrency(mrp - saleRate)}</span>
                  </div>
                )}
              </div>

              <Button
                size="icon"
                variant="default"
                className="rounded-full h-10 w-10 shadow-sm shrink-0"
                onClick={handleAddToCart}
                disabled={addToCartMutation.isPending || product.stock <= 0}
                title="Add to cart"
              >
                <ShoppingCart className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
