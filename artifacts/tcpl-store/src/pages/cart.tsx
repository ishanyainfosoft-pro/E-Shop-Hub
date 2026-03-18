import { Link } from "wouter";
import { StoreLayout } from "@/components/layout/store-layout";
import { useGetCart, useUpdateCartItem, useRemoveCartItem } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Tag } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { getGetCartQueryKey } from "@workspace/api-client-react";
import { Separator } from "@/components/ui/separator";

const GST_RATE = 0.18;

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
    updateMutation.mutate({ itemId, data: { sessionId, quantity: newQuantity } });
  };

  const handleRemove = (itemId: number) => {
    removeMutation.mutate({ itemId, data: { sessionId } });
  };

  const saleTotal = cart?.items.reduce((sum, item) => sum + parseFloat(item.product?.price || "0") * item.quantity, 0) ?? 0;
  const mrpTotal = cart?.items.reduce((sum, item) => sum + parseFloat(item.product?.mrp || item.product?.price || "0") * item.quantity, 0) ?? 0;
  const gstAmount = saleTotal * GST_RATE;
  const totalToPay = saleTotal + gstAmount;
  const totalSavings = mrpTotal - totalToPay;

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
                <Button size="lg" className="h-14 px-8 text-lg font-bold">Start Shopping</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-border bg-slate-50/50">
                    <h2 className="font-semibold text-lg">Items ({cart.itemCount})</h2>
                  </div>
                  <ul className="divide-y divide-border">
                    {cart.items.map((item) => {
                      const itemSale = parseFloat(item.product?.price || "0") * item.quantity;
                      const itemMrp = parseFloat(item.product?.mrp || item.product?.price || "0") * item.quantity;
                      const itemGst = itemSale * GST_RATE;
                      const itemTotal = itemSale + itemGst;
                      const itemSaved = itemMrp - itemTotal;
                      return (
                        <li key={item.id} className="p-6 flex flex-col sm:flex-row gap-6 hover:bg-slate-50/50 transition-colors">
                          <Link href={`/products/${item.product?.id}`} className="block w-24 h-24 sm:w-28 sm:h-28 bg-white border border-border rounded-lg p-2 shrink-0 overflow-hidden">
                            {item.product?.imageUrl ? (
                              <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-contain mix-blend-multiply" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground font-bold opacity-30">TCPL</div>
                            )}
                          </Link>

                          <div className="flex-1 flex flex-col">
                            <div className="flex justify-between gap-4 mb-1">
                              <Link href={`/products/${item.product?.id}`}>
                                <h3 className="font-bold text-base text-foreground hover:text-primary transition-colors leading-snug">
                                  {item.product?.name}
                                </h3>
                              </Link>
                            </div>
                            {item.selectedSize && (
                              <p className="text-xs text-muted-foreground mb-2">Size: <span className="font-medium text-foreground">{item.selectedSize}</span></p>
                            )}

                            <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1 mb-3 border border-border/50">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">MRP</span>
                                <span className="line-through text-muted-foreground">{formatCurrency(itemMrp)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Sale Rate (excl. GST)</span>
                                <span className="font-semibold">{formatCurrency(itemSale)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">GST @ 18%</span>
                                <span className="font-semibold">+{formatCurrency(itemGst)}</span>
                              </div>
                              <div className="flex justify-between border-t border-border/50 pt-1 mt-1">
                                <span className="font-semibold text-foreground">Item Total</span>
                                <span className="font-bold text-foreground">{formatCurrency(itemTotal)}</span>
                              </div>
                              {itemSaved > 0 && (
                                <div className="flex justify-between text-emerald-700">
                                  <span className="font-semibold">You Save</span>
                                  <span className="font-bold">{formatCurrency(itemSaved)}</span>
                                </div>
                              )}
                            </div>

                            <div className="mt-auto flex items-center justify-between">
                              <div className="flex items-center border border-border rounded-md bg-white">
                                <Button
                                  variant="ghost" size="icon" className="h-9 w-9 rounded-r-none hover:bg-slate-100"
                                  onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                  disabled={updateMutation.isPending}
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                                <div className="w-10 text-center font-medium text-sm">{item.quantity}</div>
                                <Button
                                  variant="ghost" size="icon" className="h-9 w-9 rounded-l-none hover:bg-slate-100"
                                  onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                  disabled={updateMutation.isPending || (item.product && item.quantity >= item.product.stock)}
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </div>

                              <Button
                                variant="ghost" size="sm"
                                className="text-destructive hover:text-destructive hover:bg-destructive/10 h-9 px-3"
                                onClick={() => handleRemove(item.id)}
                                disabled={removeMutation.isPending}
                              >
                                <Trash2 className="h-4 w-4 mr-2" /> Remove
                              </Button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* Order Summary */}
              <div className="bg-white rounded-xl border border-border shadow-sm p-6 lg:sticky lg:top-24">
                <h2 className="font-display font-bold text-xl mb-5">Order Summary</h2>

                <div className="space-y-3 mb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">MRP Total</span>
                    <span className="line-through text-muted-foreground">{formatCurrency(mrpTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sale Amount (excl. GST)</span>
                    <span className="font-semibold">{formatCurrency(saleTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GST @ 18%</span>
                    <span className="font-semibold">+{formatCurrency(gstAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="text-emerald-600 font-medium">Free</span>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="flex justify-between items-end mb-3">
                  <span className="font-bold text-lg">Total to Pay</span>
                  <div className="text-right">
                    <span className="font-display font-bold text-2xl text-foreground block">{formatCurrency(totalToPay)}</span>
                    <span className="text-xs text-muted-foreground">Incl. 18% GST</span>
                  </div>
                </div>

                {totalSavings > 0 && (
                  <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 mb-5">
                    <Tag className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-sm font-bold text-emerald-700">
                      You save {formatCurrency(totalSavings)} on this order!
                    </span>
                  </div>
                )}

                <Link href="/checkout" className="block w-full">
                  <Button size="lg" className="w-full h-14 text-base font-bold shadow-lg shadow-primary/20">
                    Proceed to Checkout <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>

                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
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
