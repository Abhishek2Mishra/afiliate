import { useState, useEffect } from 'react';
import { supabase } from '../integrations/supabase/client';
import { useAuth } from './useAuth';

export const useOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  const fetchOrders = async () => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          products (
            id,
            title,
            price,
            image,
            affiliate_link
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setOrders(data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const createOrder = async (productId, orderData) => {
    if (!user) {
      throw new Error('User must be logged in to create orders');
    }

    try {
      const { data, error } = await supabase
        .from('orders')
        .insert([{
          user_id: user.id,
          product_id: productId,
          order_external_id: orderData.orderId,
          order_date: orderData.orderDate,
          status: 'ordered'
        }])
        .select()
        .single();

      if (error) {
        throw error;
      }

      await fetchOrders(); // Refresh the orders list
      return data;
    } catch (err) {
      console.error('Error creating order:', err);
      throw err;
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)
        .eq('user_id', user.id);

      if (error) {
        throw error;
      }

      await fetchOrders(); // Refresh the orders list
    } catch (err) {
      console.error('Error updating order status:', err);
      throw err;
    }
  };

  const updateOrderReview = async (orderId, review, rating) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ 
          review, 
          user_rating: rating,
          reviewed_at: new Date().toISOString()
        })
        .eq('id', orderId)
        .eq('user_id', user.id);

      if (error) {
        throw error;
      }

      await fetchOrders(); // Refresh the orders list
    } catch (err) {
      console.error('Error updating order review:', err);
      throw err;
    }
  };

  return {
    orders,
    loading,
    error,
    createOrder,
    updateOrderStatus,
    updateOrderReview,
    refetch: fetchOrders
  };
};