import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { StoreLayout } from "@/components/layout/store-layout";
import { useTrackOrder } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Package, CheckCircle2, Clock, Truck, ShieldAlert } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function TrackOrderPage() {
  const searchParams = new URLSearchParams(window.location.search);
  const initialNumber = searchParams.get("number") || "";
  
  const [trackingInput, setTrackingInput] = useState(initialNumber);
  const [activeTracking, setActiveTracking] = useState(initialNumber);

  const { data: tracking, isLoading, isError, error } = useTrackOrder(activeTracking, {
    query: {
      enabled: !!activeTracking,
      retry: false
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingInput.trim()) {
      setActiveTracking(trackingInput.trim());
      window.history.replaceState(null, '', `/track?number=${trackingInput.trim()}`);
    }
  };

  const getStatusIcon = (status: string, completed: boolean) => {
    if (!completed) return <Clock className="w-5 h-5 text-slate-300" />;
    switch(status.toLowerCase()) {
      case 'pending': return <Package className="w-5 h-5 text-primary" />;
      case 'confirmed': return <CheckCircle2 className="w-5 h-5 text-primary" />;
      case 'processing': return <Wrench className="w-5 h-5 text-primary" />;
      case 'shipped': return <Truck className="w-5 h-5 text-primary" />;
      case 'delivered': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'cancelled': return <ShieldAlert className="w-5 h-5 text-destructive" />;
      default: return <CheckCircle2 className="w-5 h-5 text-primary" />;
    }
  };

  return (
    <StoreLayout>
      <div className="bg-slate-50 min-h-[calc(100vh-100px)] py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          
          <div className="bg-white rounded-2xl border border-border shadow-sm p-8 mb-8 text-center">
            <h1 className="text-3xl font-display font-bold text-foreground mb-4">Track Your Order</h1>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">Enter your tracking number below to see the real-time status of your TCPL tools delivery.</p>
            
            <form onSubmit={handleSearch} className="flex max-w-xl mx-auto gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Enter Tracking Number (e.g. TCPL-12345)" 
                  className="pl-12 h-14 text-lg bg-slate-50 border-slate-200"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                />
              </div>
              <Button type="submit" size="lg" className="h-14 px-8 font-bold">Track</Button>
            </form>
          </div>

          {isLoading && (
            <div className="text-center py-20">
              <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-muted-foreground">Locating your order details...</p>
            </div>
          )}

          {isError && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-8 text-center">
              <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Order Not Found</h3>
              <p>We couldn't find an order with tracking number "{activeTracking}". Please check the number and try again.</p>
            </div>
          )}

          {tracking && (
            <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="bg-slate-900 text-white p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                  <div className="text-slate-400 text-sm font-medium mb-1">Tracking Number</div>
                  <div className="text-2xl font-mono font-bold tracking-wider">{tracking.trackingNumber}</div>
                </div>
                <div className="text-center md:text-right">
                  <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 border border-white/20 font-bold uppercase tracking-wider text-sm">
                    {tracking.status}
                  </div>
                </div>
              </div>

              <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-border">
                <div>
                  <h4 className="text-sm text-muted-foreground font-semibold uppercase tracking-wider mb-4">Order Info</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Customer</span>
                      <span className="font-semibold">{tracking.customerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Order Date</span>
                      <span className="font-semibold">{formatDate(tracking.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Amount</span>
                      <span className="font-bold">{formatCurrency(tracking.total)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Payment</span>
                      <span className={`font-semibold px-2 py-1 rounded text-xs ${
                        tracking.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {tracking.paymentStatus.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>

                {tracking.estimatedDelivery && (
                  <div className="bg-slate-50 rounded-xl p-6 border border-border flex flex-col justify-center items-center text-center">
                    <Truck className="w-8 h-8 text-primary mb-3" />
                    <h4 className="text-sm text-muted-foreground font-medium mb-1">Estimated Delivery</h4>
                    <div className="text-xl font-bold text-foreground">
                      {formatDate(tracking.estimatedDelivery).split(',')[0]} {/* Just show date */}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 md:p-10">
                <h3 className="font-display font-bold text-xl mb-8">Tracking Timeline</h3>
                
                <div className="relative pl-6 md:pl-8 space-y-8 before:absolute before:inset-0 before:ml-8 md:before:ml-10 before:-translate-x-px md:before:translate-x-0 before:h-full before:w-0.5 before:bg-slate-200">
                  {tracking.timeline.map((event, index) => (
                    <div key={index} className="relative flex items-start group">
                      <div className={`absolute -left-12 md:-left-14 flex items-center justify-center w-10 h-10 rounded-full border-4 border-white ${
                        event.completed ? 'bg-white shadow-sm' : 'bg-slate-50'
                      }`}>
                        {getStatusIcon(event.status, event.completed)}
                      </div>
                      <div className={`flex-1 ${!event.completed && 'opacity-60'}`}>
                        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between mb-1 gap-2">
                          <h4 className="text-lg font-bold text-foreground">{event.label}</h4>
                          {event.timestamp && (
                            <span className="text-sm font-mono text-muted-foreground bg-slate-100 px-2 py-0.5 rounded">
                              {formatDate(event.timestamp)}
                            </span>
                          )}
                        </div>
                        <p className="text-muted-foreground">{event.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </StoreLayout>
  );
}

// Need Wrench icon for timeline
import { Wrench } from "lucide-react";
