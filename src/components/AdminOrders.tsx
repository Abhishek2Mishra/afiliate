import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '../integrations/supabase/client';
import OrderProgressBar from './OrderProgressBar';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAllOrders = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          products (
            title,
            image,
            price
          ),
          profiles (
            display_name,
            email
          )
        `)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;
      fetchAllOrders();
    } catch (err) {
      setError(err.message);
      console.error('Error updating order status:', err);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      ordered: 'outline',
      shipped: 'secondary',
      delivered: 'default',
      returned: 'destructive'
    };
    return (
      <Badge variant={variants[status] || 'outline'}>
        {status?.charAt(0).toUpperCase() + status?.slice(1)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Loading orders...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold">Orders Management</h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Track and manage all customer orders
          </p>
        </div>
        <Badge variant="outline" className="px-3 py-1 text-xs sm:text-sm">
          {orders.length} Total Orders
        </Badge>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {orders.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center h-32">
            <p className="text-muted-foreground">No orders found in the system.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All Orders</CardTitle>
            <CardDescription>
              Complete list of customer orders with status updates
            </CardDescription>
          </CardHeader>
          <CardContent className="p-2 sm:p-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs sm:text-sm">Order ID</TableHead>
                    <TableHead className="text-xs sm:text-sm">Customer</TableHead>
                    <TableHead className="text-xs sm:text-sm hidden sm:table-cell">Product</TableHead>
                    <TableHead className="text-xs sm:text-sm">Date</TableHead>
                    <TableHead className="text-xs sm:text-sm">Status</TableHead>
                    <TableHead className="text-xs sm:text-sm min-w-[150px] sm:min-w-[200px] hidden md:table-cell">Progress</TableHead>
                    <TableHead className="text-xs sm:text-sm hidden lg:table-cell">Review</TableHead>
                    <TableHead className="text-xs sm:text-sm">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map(order => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-xs sm:text-sm">
                        {order.order_external_id || order.id.slice(0, 8)}
                      </TableCell>
                      
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium text-xs sm:text-sm">
                            {order.profiles?.display_name || 'Unknown'}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {order.profiles?.email}
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell className="hidden sm:table-cell">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={order.products?.image} 
                            alt={order.products?.title}
                            className="w-8 h-8 sm:w-10 sm:h-10 object-cover rounded"
                          />
                          <div className="space-y-1">
                            <div className="font-medium text-xs sm:text-sm">
                              {order.products?.title?.substring(0, 20)}...
                            </div>
                            <Badge variant="secondary" className="text-xs">
                              ${order.products?.price}
                            </Badge>
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell className="text-xs sm:text-sm">
                        {order.order_date ? new Date(order.order_date).toLocaleDateString() : 'N/A'}
                      </TableCell>
                      
                      <TableCell>
                        {getStatusBadge(order.status)}
                      </TableCell>
                      
                      <TableCell className="hidden md:table-cell">
                        <OrderProgressBar status={order.status} />
                      </TableCell>
                      
                      <TableCell className="hidden lg:table-cell">
                        {order.review ? (
                          <div className="space-y-1">
                            <div className="flex items-center">
                              {'⭐'.repeat(order.user_rating || 0)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {order.review.length > 20 ? 
                                order.review.substring(0, 20) + '...' : 
                                order.review
                              }
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">No review</span>
                        )}
                      </TableCell>
                      
                      <TableCell>
                        <Select
                          value={order.status}
                          onValueChange={(value) => updateOrderStatus(order.id, value)}
                        >
                          <SelectTrigger className="w-24 sm:w-32 text-xs sm:text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ordered">Ordered</SelectItem>
                            <SelectItem value="shipped">Shipped</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="returned">Returned</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminOrders;