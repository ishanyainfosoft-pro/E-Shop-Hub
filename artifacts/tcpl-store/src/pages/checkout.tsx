import { useState } from "react";
import { useLocation } from "wouter";
import { StoreLayout } from "@/components/layout/store-layout";
import { useGetCart, useCreateOrder } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { ShoppingBag, ArrowRight, Truck, CreditCard, QrCode, Building2 } from "lucide-react";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  customerEmail: z.string().email("Invalid email address"),
  customerPhone: z.string().min(10, "Valid phone number is required"),
  shippingAddress: z.string().min(10, "Complete address is required"),
  paymentMethod: z.enum(["upi", "qr", "cod", "bank_transfer"]),
  notes: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const sessionId = getSessionId();
  const { data: cart, isLoading: isCartLoading } = useGetCart({ sessionId });
  
  const createOrderMutation = useCreateOrder({
    mutation: {
      onSuccess: (data) => {
        toast({ title: "Order placed successfully!" });
        // If payment method needs external flow, go to payment page
        if (["upi", "qr", "bank_transfer"].includes(data.paymentMethod || "")) {
          setLocation(`/payment/${data.id}`);
        } else {
          // COD - go straight to success/tracking
          setLocation(`/track?number=${data.trackingNumber}`);
        }
      },
      onError: (err: any) => {
        toast({
          title: "Error placing order",
          description: err.message || "Something went wrong. Please try again.",
          variant: "destructive"
        });
      }
    }
  });

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      shippingAddress: "",
      paymentMethod: "qr",
      notes: "",
    },
  });

  const onSubmit = (data: CheckoutFormValues) => {
    if (!cart || cart.items.length === 0) {
      toast({ title: "Cart is empty", variant: "destructive" });
      return;
    }
    
    createOrderMutation.mutate({
      data: {
        sessionId,
        ...data
      }
    });
  };

  if (isCartLoading) return <StoreLayout><div className="p-20 text-center">Loading checkout...</div></StoreLayout>;
  if (!cart || cart.items.length === 0) {
    setLocation("/cart");
    return null;
  }

  return (
    <StoreLayout>
      <div className="bg-slate-50 min-h-screen py-10 md:py-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold text-foreground">Checkout</h1>
            <p className="text-muted-foreground mt-2">Complete your order details below.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Form Section */}
            <div className="lg:col-span-7 xl:col-span-8 order-2 lg:order-1">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  
                  <div className="bg-white p-6 md:p-8 rounded-xl border border-border shadow-sm">
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-6 border-b border-border pb-4">
                      <Truck className="h-5 w-5 text-primary" /> Delivery Information
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="customerName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name *</FormLabel>
                            <FormControl>
                              <Input placeholder="John Doe" className="h-11" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="customerPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number *</FormLabel>
                            <FormControl>
                              <Input placeholder="+91 99999 99999" className="h-11" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="customerEmail"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel>Email Address *</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="john@example.com" className="h-11" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="shippingAddress"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel>Complete Delivery Address *</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Street, Building, City, State, PIN Code" className="min-h-[100px] resize-none" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel>Order Notes (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="E.g. Delivery instructions..." className="h-11" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="bg-white p-6 md:p-8 rounded-xl border border-border shadow-sm">
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-6 border-b border-border pb-4">
                      <CreditCard className="h-5 w-5 text-primary" /> Payment Method
                    </h2>
                    
                    <FormField
                      control={form.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem className="space-y-4">
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="grid grid-cols-1 md:grid-cols-2 gap-4"
                            >
                              <div className="relative">
                                <RadioGroupItem value="qr" id="qr" className="peer sr-only" />
                                <Label
                                  htmlFor="qr"
                                  className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-popover p-6 hover:bg-slate-50 hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 [&:has([data-state=checked])]:border-primary cursor-pointer transition-all h-full"
                                >
                                  <QrCode className="mb-3 h-8 w-8 text-slate-700 peer-data-[state=checked]:text-primary" />
                                  <span className="font-bold">UPI QR Code</span>
                                  <span className="text-xs text-muted-foreground mt-1 font-normal">Scan & Pay instantly</span>
                                </Label>
                              </div>
                              
                              <div className="relative">
                                <RadioGroupItem value="bank_transfer" id="bank_transfer" className="peer sr-only" />
                                <Label
                                  htmlFor="bank_transfer"
                                  className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-popover p-6 hover:bg-slate-50 hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 [&:has([data-state=checked])]:border-primary cursor-pointer transition-all h-full"
                                >
                                  <Building2 className="mb-3 h-8 w-8 text-slate-700" />
                                  <span className="font-bold">Bank Transfer</span>
                                  <span className="text-xs text-muted-foreground mt-1 font-normal">NEFT/RTGS/IMPS</span>
                                </Label>
                              </div>
                              
                              <div className="relative md:col-span-2">
                                <RadioGroupItem value="cod" id="cod" className="peer sr-only" />
                                <Label
                                  htmlFor="cod"
                                  className="flex items-center rounded-xl border-2 border-muted bg-popover p-4 hover:bg-slate-50 hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                                >
                                  <Truck className="h-6 w-6 mr-4 text-slate-700" />
                                  <div>
                                    <span className="font-bold block text-base">Cash on Delivery</span>
                                    <span className="text-xs text-muted-foreground font-normal">Pay when you receive your order</span>
                                  </div>
                                </Label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button 
                      type="submit" 
                      size="lg" 
                      className="h-14 px-10 text-lg font-bold shadow-xl shadow-primary/25 w-full md:w-auto"
                      disabled={createOrderMutation.isPending}
                    >
                      {createOrderMutation.isPending ? "Processing..." : "Place Order Securely"} 
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </div>
                </form>
              </Form>
            </div>

            {/* Summary Sidebar */}
            <div className="lg:col-span-5 xl:col-span-4 order-1 lg:order-2">
              <div className="bg-white rounded-xl border border-border shadow-sm p-6 lg:sticky lg:top-24">
                <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5" /> Order Summary
                </h3>
                
                <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
                  {cart.items.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <div className="w-16 h-16 bg-slate-50 border border-border rounded p-1 shrink-0">
                        {item.product?.imageUrl && (
                          <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-contain" />
                        )}
                      </div>
                      <div className="flex-1 flex flex-col justify-center">
                        <div className="text-sm font-semibold text-foreground line-clamp-2 leading-snug mb-1">
                          {item.product?.name}
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">Qty: {item.quantity}</span>
                          <span className="font-bold">{formatCurrency(parseFloat(item.product?.price || "0") * item.quantity)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="border-t border-border pt-4 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium text-foreground">{formatCurrency(cart.total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="text-emerald-600 font-medium">Free</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-border mt-3">
                    <span className="font-bold text-base">Total to Pay</span>
                    <span className="font-display font-bold text-xl text-primary">{formatCurrency(cart.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
