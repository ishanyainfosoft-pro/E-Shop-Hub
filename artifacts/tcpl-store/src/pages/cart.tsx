import { Link } from "wouter";
import { StoreLayout } from "@/components/layout/store-layout";
import { useGetCart, useUpdateCartItem, useRemoveCartItem } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { getGetCartQueryKey } from "@workspace/api-client-react";
import { Separator } from "@/components/ui/separator";

export default function CartPage() {
  const sessionId = getSessionId();
  const queryClient = useQueryClient();
  const { data: cart, isLoading } = useGetCart({ sessionId });

  const updateMutation = useUpdateCartItem({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })
    }
  });

  const removeMutation = useRemoveCartItem({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })
    }
  });

  const handleUpdateQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateMutation.mutate({
      itemId,
      data: { sessionId, quantity: newQuantity }
    });
  };

  const handleRemove = (itemId: number) => {
    removeMutation.mutate({
      itemId,
      data: { sessionId }
    });
  };

  return (
    <StoreLayout>
      <div className="bg-slate-50 min-h-[calc(100vh-200px)] py-10 md:py-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-8">Shopping Cart</h1>

          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-32 bg-white animate-pulse rounded-xl border border-border" />
                ))}
              </div>
              <div className="h-64 bg-white animate-pulse rounded-xl border border-border" />
            </div>
          ) : !cart || cart.items.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-border text-center shadow-sm max-w-2xl mx-auto">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShoppingBag className="h-10 w-10 text-slate-400" />
              </div>
              <h2 className="text-2xl font-bold mb-3">Your cart is empty</h2>
              <p className="text-muted-foreground mb-8 text-lg">Looks like you haven't added any tools to your cart yet.</p>
              <Link href="/products">
                <Button size="lg" className="h-14 px-8 text-lg font-bold">
                  Start Shopping
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-border bg-slate-50/50">
                    <h2 className="font-semibold text-lg flex items-center justify-between">
                      <span>Items ({cart.itemCount})</span>
                    </h2>
                  </div>
                  <ul className="divide-y divide-border">
                    {cart.items.map((item) => (
                      <li key={item.id} className="p-6 flex flex-col sm:flex-row gap-6 hover:bg-slate-50/50 transition-colors">
                        <Link href={`/products/${item.product?.id}`} className="block w-24 h-24 sm:w-32 sm:h-32 bg-white border border-border rounded-lg p-2 shrink-0 overflow-hidden">
                          {item.product?.imageUrl ? (
                            <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-contain mix-blend-multiply" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground font-display font-bold rotate-[-45deg] opacity-30">TCPL</div>
                          )}
                        </Link>
                        
                        <div className="flex-1 flex flex-col">
                          <div className="flex justify-between gap-4 mb-2">
                            <div>
                              <Link href={`/products/${item.product?.id}`}>
                                <h3 className="font-bold text-lg text-foreground hover:text-primary transition-colors leading-tight">
                                  {item.product?.name}
                                </h3>
                              </Link>
                              {item.selectedSize && (
                                <p className="text-sm text-muted-foreground mt-1">Size: <span className="font-medium text-foreground">{item.selectedSize}</span></p>
                              )}
                            </div>
                            <div className="text-right font-display font-bold text-lg whitespace-nowrap">
                              {formatCurrency(parseFloat(item.product?.price || "0") * item.quantity)}
                            </div>
                          </div>
                          
                          <div className="mt-auto flex items-center justify-between pt-4">
                            <div className="flex items-center border border-border rounded-md bg-white">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-9 w-9 rounded-r-none hover:bg-slate-100"
                                onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                disabled={updateMutation.isPending}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <div className="w-10 text-center font-medium text-sm">
                                {item.quantity}
                              </div>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-9 w-9 rounded-l-none hover:bg-slate-100"
                                onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                disabled={updateMutation.isPending || (item.product && item.quantity >= item.product.stock)}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                            
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-destructive hover:text-destructive hover:bg-destructive/10 h-9 px-3"
                              onClick={() => handleRemove(item.id)}
                              disabled={removeMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Order Summary */}
              <div className="bg-white rounded-xl border border-border shadow-sm p-6 lg:sticky lg:top-24">
                <h2 className="font-display font-bold text-xl mb-6">Order Summary</h2>
                
                <div className="space-y-4 mb-6 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium text-foreground">{formatCurrency(cart.total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="text-emerald-600 font-medium">Free</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Taxes</span>
                    <span className="text-muted-foreground">Calculated at checkout</span>
                  </div>
                </div>
                
                <Separator className="my-6" />
                
                <div className="flex justify-between items-end mb-8">
                  <span className="font-bold text-lg">Total</span>
                  <div className="text-right">
                    <span className="font-display font-bold text-2xl text-foreground block">{formatCurrency(cart.total)}</span>
                    <span className="text-xs text-muted-foreground block">Incl. of all taxes</span>
                  </div>
                </div>
                
                <Link href="/checkout" className="block w-full">
                  <Button size="lg" className="w-full h-14 text-base font-bold shadow-lg shadow-primary/20">
                    Proceed to Checkout <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                
                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="w-4 h-4" /> 100% Secure Checkout
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </StoreLayout>
  );
}
