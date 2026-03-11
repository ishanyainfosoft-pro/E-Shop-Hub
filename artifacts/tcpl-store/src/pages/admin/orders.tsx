import { useState } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { useAdminListOrders, useAdminUpdateOrderStatus } from "@workspace/api-client-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Search, Eye, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useQueryClient } from "@tanstack/react-query";
import { getAdminListOrdersQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminOrders() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: ordersData, isLoading } = useAdminListOrders({ 
    status: statusFilter !== "all" ? statusFilter : undefined,
    limit: 50 
  });

  const updateStatusMutation = useAdminUpdateOrderStatus({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListOrdersQueryKey() });
        toast({ title: "Order status updated" });
      }
    }
  });

  const handleUpdateStatus = (id: number, status: any) => {
    updateStatusMutation.mutate({
      id,
      data: { status }
    });
  };

  const filteredOrders = ordersData?.orders.filter(o => 
    o.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
    o.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold">Order Management</h1>
          <p className="text-muted-foreground text-sm">Process and track customer orders.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-4 justify-between bg-slate-50/50">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search ID or Customer..." 
              className="pl-9 bg-white"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px] bg-white">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-slate-50 border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Tracking / ID</th>
                <th className="px-6 py-4 font-medium">Customer Details</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Amount & Payment</th>
                <th className="px-6 py-4 font-medium">Fulfillment Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Loading orders...</td></tr>
              ) : filteredOrders?.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No orders found.</td></tr>
              ) : (
                filteredOrders?.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-mono font-bold text-foreground">{order.trackingNumber}</div>
                      <div className="text-xs text-muted-foreground">ID: {order.id}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-foreground">{order.customerName}</div>
                      <div className="text-xs text-muted-foreground">{order.customerEmail}</div>
                      <div className="text-xs text-muted-foreground">{order.customerPhone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-600">{formatDate(order.createdAt).split(',')[0]}</div>
                      <div className="text-xs text-muted-foreground">{formatDate(order.createdAt).split(',')[1]}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-foreground mb-1">{formatCurrency(order.total)}</div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        order.paymentStatus === 'paid' ? 'text-emerald-700 bg-emerald-100' : 'text-amber-700 bg-amber-100'
                      }`}>
                        {order.paymentMethod} • {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Select 
                        value={order.status} 
                        onValueChange={(v) => handleUpdateStatus(order.id, v)}
                        disabled={updateStatusMutation.isPending}
                      >
                        <SelectTrigger className={`h-8 text-xs font-semibold uppercase w-[130px] border-none shadow-none ${
                          order.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="shipped">Shipped</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" className="h-8 text-xs font-semibold">
                            <Eye className="w-3 h-3 mr-1.5" /> View
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl">
                          <DialogHeader>
                            <DialogTitle className="font-display text-xl">Order Details - {order.trackingNumber}</DialogTitle>
                          </DialogHeader>
                          <div className="mt-4 grid grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <div>
                                <h4 className="font-bold text-sm text-slate-500 uppercase tracking-wider mb-2">Customer Info</h4>
                                <div className="bg-slate-50 p-4 rounded-lg border text-sm">
                                  <p className="font-bold mb-1">{order.customerName}</p>
                                  <p className="text-muted-foreground">{order.customerEmail}</p>
                                  <p className="text-muted-foreground">{order.customerPhone}</p>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-bold text-sm text-slate-500 uppercase tracking-wider mb-2">Shipping Address</h4>
                                <div className="bg-slate-50 p-4 rounded-lg border text-sm whitespace-pre-wrap">
                                  {order.shippingAddress}
                                </div>
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-bold text-sm text-slate-500 uppercase tracking-wider mb-2">Items</h4>
                              <div className="bg-slate-50 rounded-lg border overflow-hidden">
                                <ul className="divide-y divide-border">
                                  {order.items?.map(item => (
                                    <li key={item.id} className="p-3 text-sm flex justify-between gap-4">
                                      <div>
                                        <div className="font-semibold line-clamp-1">{item.product?.name || `Product #${item.productId}`}</div>
                                        <div className="text-muted-foreground text-xs mt-1">Qty: {item.quantity} {item.selectedSize ? `| Size: ${item.selectedSize}` : ''}</div>
                                      </div>
                                      <div className="font-bold whitespace-nowrap">
                                        {formatCurrency(parseFloat(item.price) * item.quantity)}
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                                <div className="p-3 bg-slate-100 border-t font-bold flex justify-between items-center text-base">
                                  <span>Total</span>
                                  <span className="text-primary">{formatCurrency(order.total)}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
