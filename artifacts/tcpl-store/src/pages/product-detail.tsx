import { useState } from "react";
import { useParams } from "wouter";
import { StoreLayout } from "@/components/layout/store-layout";
import { useGetProduct, useAddToCart } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Minus, Plus, ShoppingCart, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { getSessionId } from "@/lib/session";
import { useQueryClient } from "@tanstack/react-query";
import { getGetCartQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function ProductDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: product, isLoading, isError } = useGetProduct(id);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const addToCartMutation = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Added to cart",
          description: `${quantity}x ${product?.name} has been added to your cart.`,
        });
      },
    }
  });

  const handleAddToCart = () => {
    if (!product) return;
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      toast({
        title: "Please select a size",
        variant: "destructive"
      });
      return;
    }

    addToCartMutation.mutate({
      data: {
        sessionId: getSessionId(),
        productId: product.id,
        quantity,
        selectedSize: selectedSize
      }
    });
  };

  if (isLoading) {
    return (
      <StoreLayout>
        <div className="container mx-auto px-4 py-12 flex justify-center">
          <div className="animate-pulse flex flex-col md:flex-row gap-12 w-full max-w-6xl">
            <div className="w-full md:w-1/2 h-[500px] bg-slate-200 rounded-2xl" />
            <div className="w-full md:w-1/2 space-y-4">
              <div className="h-10 bg-slate-200 rounded w-3/4" />
              <div className="h-6 bg-slate-200 rounded w-1/4" />
              <div className="h-32 bg-slate-200 rounded w-full mt-8" />
            </div>
          </div>
        </div>
      </StoreLayout>
    );
  }

  if (isError || !product) {
    return (
      <StoreLayout>
        <div className="container mx-auto px-4 py-24 text-center">
          <h2 className="text-2xl font-bold mb-4">Product not found</h2>
          <p className="text-muted-foreground">The product you are looking for does not exist or has been removed.</p>
        </div>
      </StoreLayout>
    );
  }

  const discount = product.mrp && parseFloat(product.mrp) > parseFloat(product.price)
    ? Math.round(((parseFloat(product.mrp) - parseFloat(product.price)) / parseFloat(product.mrp)) * 100)
    : 0;

  // Initialize selected size if not set
  if (product.sizes && product.sizes.length > 0 && !selectedSize) {
    setSelectedSize(product.sizes[0]);
  }

  return (
    <StoreLayout>
      <div className="bg-white border-b border-border">
        <div className="container mx-auto px-4 py-8 md:py-16">
          <div className="flex flex-col md:flex-row gap-10 lg:gap-16 max-w-6xl mx-auto">
            
            {/* Images */}
            <div className="w-full md:w-1/2 flex flex-col gap-4">
              <div className="aspect-square bg-slate-50 rounded-2xl border border-border p-8 flex items-center justify-center relative overflow-hidden">
                {discount > 0 && (
                  <div className="absolute top-4 right-4 z-10 bg-primary text-primary-foreground text-sm font-bold px-3 py-1.5 rounded shadow-sm">
                    {discount}% OFF
                  </div>
                )}
                {product.imageUrl ? (
                  <img 
                    src={product.imageUrl} 
                    alt={product.name} 
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                ) : (
                  <div className="text-muted-foreground/30 font-display font-bold text-4xl tracking-widest rotate-[-45deg]">
                    TCPL
                  </div>
                )}
              </div>
            </div>

            {/* Product Info */}
            <div className="w-full md:w-1/2 flex flex-col">
              <div className="mb-2 flex items-center gap-2">
                <Badge variant="outline" className="text-xs uppercase tracking-wider text-muted-foreground border-border">
                  {product.brand?.name || "TCPL"}
                </Badge>
                {product.category && (
                  <span className="text-sm text-muted-foreground">
                    &bull; {product.category.name}
                  </span>
                )}
              </div>
              
              <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4 leading-tight">
                {product.name}
              </h1>
              
              <div className="flex items-end gap-4 mb-6 pb-6 border-b border-border">
                <div className="text-4xl font-display font-extrabold text-foreground">
                  {formatCurrency(product.price)}
                </div>
                {product.mrp && parseFloat(product.mrp) > parseFloat(product.price) && (
                  <div className="text-lg text-muted-foreground line-through pb-1">
                    MRP: {formatCurrency(product.mrp)}
                  </div>
                )}
              </div>

              {product.sizes && product.sizes.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Select Size</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map(size => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`h-12 min-w-[3rem] px-4 font-semibold rounded-md border transition-all ${
                          selectedSize === size 
                            ? "bg-foreground text-background border-foreground shadow-md scale-105" 
                            : "bg-white text-foreground border-border hover:border-primary"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-border rounded-md bg-white">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-12 w-12 rounded-r-none hover:bg-slate-100"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <div className="w-12 text-center font-semibold text-lg">
                      {quantity}
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-12 w-12 rounded-l-none hover:bg-slate-100"
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      disabled={quantity >= product.stock}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    {product.stock > 0 ? (
                      <span className="text-emerald-600 font-medium">{product.stock} in stock</span>
                    ) : (
                      <span className="text-destructive font-medium">Out of stock</span>
                    )}
                  </div>
                </div>

                <Button 
                  size="lg" 
                  className="w-full h-14 text-lg font-bold shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-transform"
                  onClick={handleAddToCart}
                  disabled={product.stock <= 0 || addToCartMutation.isPending}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
                </Button>
              </div>

              {product.description && (
                <div className="mt-8">
                  <h3 className="text-lg font-display font-bold mb-3">Product Description</h3>
                  <div className="prose prose-sm md:prose-base prose-slate max-w-none text-muted-foreground whitespace-pre-wrap">
                    {product.description}
                  </div>
                </div>
              )}
              
              <div className="mt-10 pt-8 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="flex items-center gap-3">
                  <div className="bg-slate-100 p-2 rounded-full text-slate-600"><ShieldCheck className="h-5 w-5" /></div>
                  <div className="text-sm font-medium">1 Year Warranty</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-slate-100 p-2 rounded-full text-slate-600"><Truck className="h-5 w-5" /></div>
                  <div className="text-sm font-medium">Fast Shipping</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-slate-100 p-2 rounded-full text-slate-600"><RotateCcw className="h-5 w-5" /></div>
                  <div className="text-sm font-medium">7 Day Returns</div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
