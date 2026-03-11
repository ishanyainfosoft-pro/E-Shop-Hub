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
    e.preventDefault(); // Prevent link navigation
    addToCartMutation.mutate({
      data: {
        sessionId: getSessionId(),
        productId: product.id,
        quantity: 1,
        selectedSize: product.sizes?.[0] || null
      }
    });
  };

  const discount = product.mrp && parseFloat(product.mrp) > parseFloat(product.price)
    ? Math.round(((parseFloat(product.mrp) - parseFloat(product.price)) / parseFloat(product.mrp)) * 100)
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
          <h3 className="font-bold text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          
          <div className="mt-auto pt-4 flex items-end justify-between">
            <div>
              <div className="text-lg font-display font-bold text-foreground">
                {formatCurrency(product.price)}
              </div>
              {product.mrp && parseFloat(product.mrp) > parseFloat(product.price) && (
                <div className="text-xs text-muted-foreground line-through">
                  {formatCurrency(product.mrp)}
                </div>
              )}
            </div>
            
            <Button 
              size="icon" 
              variant="secondary"
              className="rounded-full h-10 w-10 shadow-sm opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-primary hover:text-primary-foreground"
              onClick={handleAddToCart}
              disabled={addToCartMutation.isPending || product.stock <= 0}
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
