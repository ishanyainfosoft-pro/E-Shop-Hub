import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { StoreLayout } from "@/components/layout/store-layout";
import { useGetOrder, useInitiatePayment, useVerifyPayment } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Copy, Building2, QrCode, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function PaymentPage() {
  const params = useParams();
  const orderId = parseInt(params.orderId || "0");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [utrNumber, setUtrNumber] = useState("");

  const { data: order, isLoading: isOrderLoading } = useGetOrder(orderId);
  
  const initiateMutation = useInitiatePayment();
  const verifyMutation = useVerifyPayment();

  // Initiate payment when order is loaded and payment method needs it
  useEffect(() => {
    if (order && !initiateMutation.data && !initiateMutation.isPending && !initiateMutation.isSuccess) {
      if (order.paymentMethod === 'qr' || order.paymentMethod === 'bank_transfer') {
        initiateMutation.mutate({
          data: {
            orderId,
            paymentMethod: order.paymentMethod
          }
        });
      }
    }
  }, [order, initiateMutation.data, initiateMutation.isPending, initiateMutation.isSuccess, orderId]);

  const handleVerify = () => {
    if (!initiateMutation.data?.transactionId) return;
    
    if (order?.paymentMethod === 'bank_transfer' && !utrNumber.trim()) {
      toast({ title: "UTR Number Required", description: "Please enter the UTR/Reference number to verify transfer.", variant: "destructive" });
      return;
    }

    verifyMutation.mutate({
      data: {
        transactionId: initiateMutation.data.transactionId,
        utrNumber: utrNumber || undefined
      }
    }, {
      onSuccess: (res) => {
        if (res.success) {
          toast({ title: "Payment Verified Successfully!" });
          setLocation(`/track?number=${order?.trackingNumber}`);
        } else {
          toast({ title: "Payment Verification Failed", description: res.message, variant: "destructive" });
        }
      }
    });
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard", description: `${label} copied.` });
  };

  if (isOrderLoading || initiateMutation.isPending) {
    return <StoreLayout><div className="p-20 text-center">Initializing secure payment...</div></StoreLayout>;
  }

  if (!order) return <StoreLayout><div className="p-20 text-center">Order not found</div></StoreLayout>;

  const paymentData = initiateMutation.data;

  return (
    <StoreLayout>
      <div className="bg-slate-50 min-h-[calc(100vh-100px)] py-12 flex items-center justify-center">
        <div className="container px-4 max-w-3xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-bold text-foreground">Complete Your Payment</h1>
            <p className="text-muted-foreground mt-2">Order #{order.id} • {formatCurrency(order.total)}</p>
          </div>

          <div className="bg-white rounded-2xl border border-border shadow-xl overflow-hidden">
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
              <div>
                <div className="text-slate-400 text-sm font-medium mb-1">Amount to Pay</div>
                <div className="text-3xl font-display font-bold">{formatCurrency(order.total)}</div>
              </div>
              <div className="text-right">
                <div className="text-slate-400 text-sm font-medium mb-1">Transaction ID</div>
                <div className="font-mono text-sm">{paymentData?.transactionId || "Generating..."}</div>
              </div>
            </div>

            <div className="p-8">
              {order.paymentMethod === 'qr' && paymentData?.qrCodeData && (
                <div className="flex flex-col items-center max-w-md mx-auto text-center">
                  <div className="bg-primary/10 text-primary p-3 rounded-full mb-6">
                    <QrCode className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Scan to Pay via UPI</h3>
                  <p className="text-sm text-muted-foreground mb-8">Open any UPI app (GPay, PhonePe, Paytm) and scan the code below to complete your payment.</p>
                  
                  <div className="bg-white p-4 rounded-2xl border-2 border-slate-200 shadow-sm inline-block mb-8">
                    <QRCodeSVG value={paymentData.qrCodeData} size={200} level="H" />
                  </div>

                  <div className="w-full space-y-4">
                    <Button 
                      size="lg" 
                      className="w-full h-14 text-lg font-bold" 
                      onClick={handleVerify}
                      disabled={verifyMutation.isPending}
                    >
                      {verifyMutation.isPending ? "Verifying..." : "I have completed the payment"}
                      {!verifyMutation.isPending && <CheckCircle2 className="ml-2 w-5 h-5" />}
                    </Button>
                    <p className="text-xs text-muted-foreground">Click the button above after successful payment on your app.</p>
                  </div>
                </div>
              )}

              {order.paymentMethod === 'bank_transfer' && paymentData?.bankDetails && (
                <div className="max-w-xl mx-auto">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="bg-primary/10 text-primary p-3 rounded-full">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">Bank Transfer Details</h3>
                      <p className="text-sm text-muted-foreground">Transfer the exact amount to the account below.</p>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-border rounded-xl p-6 mb-8 space-y-4 font-mono text-sm">
                    <div className="flex justify-between items-center pb-4 border-b border-border">
                      <span className="text-muted-foreground">Bank Name</span>
                      <span className="font-bold">{paymentData.bankDetails.bankName}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-border">
                      <span className="text-muted-foreground">Account Name</span>
                      <span className="font-bold">{paymentData.bankDetails.accountName}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-border">
                      <span className="text-muted-foreground">Account Number</span>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-base">{paymentData.bankDetails.accountNumber}</span>
                        <button onClick={() => copyToClipboard(paymentData.bankDetails!.accountNumber!, "Account Number")} className="text-primary hover:text-primary/80">
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">IFSC Code</span>
                      <div className="flex items-center gap-3">
                        <span className="font-bold">{paymentData.bankDetails.ifscCode}</span>
                        <button onClick={() => copyToClipboard(paymentData.bankDetails!.ifscCode!, "IFSC")} className="text-primary hover:text-primary/80">
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                      <h4 className="font-bold text-blue-900 mb-2">Step 2: Provide Reference</h4>
                      <p className="text-sm text-blue-800 mb-3">After making the transfer, please enter the UTR/Transaction Reference number below so we can verify it.</p>
                      <Input 
                        placeholder="Enter 12-digit UTR number" 
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value)}
                        className="bg-white h-12"
                      />
                    </div>
                    
                    <Button 
                      size="lg" 
                      className="w-full h-14 text-base font-bold" 
                      onClick={handleVerify}
                      disabled={verifyMutation.isPending || !utrNumber.trim()}
                    >
                      {verifyMutation.isPending ? "Verifying..." : "Verify Bank Transfer"}
                      {!verifyMutation.isPending && <ArrowRight className="ml-2 w-5 h-5" />}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
