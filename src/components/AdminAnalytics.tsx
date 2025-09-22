import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const AdminAnalytics = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
    totalRevenue: 0,
    ordersToday: 0,
    ordersThisMonth: 0
  });
  
  const [ordersByStatus, setOrdersByStatus] = useState([]);
  const [ordersByMonth, setOrdersByMonth] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Fetch basic stats
      const [ordersResponse, productsResponse, profilesResponse] = await Promise.all([
        supabase.from('orders').select('*', { count: 'exact' }),
        supabase.from('products').select('*', { count: 'exact' }),
        supabase.from('profiles').select('*', { count: 'exact' })
      ]);

      // Fetch orders with products for revenue calculation
      const { data: ordersWithProducts } = await supabase
        .from('orders')
        .select(`
          *,
          products (price)
        `);

      // Fetch orders by status
      const { data: statusData } = await supabase
        .from('orders')
        .select('status')
        .order('created_at', { ascending: false });

      // Fetch recent orders for monthly trends
      const { data: recentOrders } = await supabase
        .from('orders')
        .select('created_at')
        .gte('created_at', new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000).toISOString());

      // Fetch top products by order count
      const { data: productOrderCounts } = await supabase
        .from('orders')
        .select(`
          product_id,
          products (title, price)
        `);

      // Calculate stats
      const totalRevenue = ordersWithProducts?.reduce((sum, order) => 
        sum + (order.products?.price || 0), 0) || 0;

      const today = new Date().toDateString();
      const ordersToday = ordersWithProducts?.filter(order => 
        new Date(order.created_at).toDateString() === today).length || 0;

      const thisMonth = new Date().getMonth();
      const ordersThisMonth = ordersWithProducts?.filter(order => 
        new Date(order.created_at).getMonth() === thisMonth).length || 0;

      setStats({
        totalOrders: ordersResponse.count || 0,
        totalProducts: productsResponse.count || 0,
        totalUsers: profilesResponse.count || 0,
        totalRevenue,
        ordersToday,
        ordersThisMonth
      });

      // Process orders by status
      const statusCounts = statusData?.reduce((acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
      }, {});

      const statusChartData = Object.entries(statusCounts || {}).map(([status, count]) => ({
        status: status.charAt(0).toUpperCase() + status.slice(1),
        count,
        fill: getStatusColor(status)
      }));

      setOrdersByStatus(statusChartData);

      // Process monthly trends
      const monthlyData = {};
      recentOrders?.forEach(order => {
        const month = new Date(order.created_at).toLocaleDateString('en-US', { month: 'short' });
        monthlyData[month] = (monthlyData[month] || 0) + 1;
      });

      const monthlyChartData = Object.entries(monthlyData).map(([month, count]) => ({
        month,
        orders: count
      }));

      setOrdersByMonth(monthlyChartData);

      // Process top products
      const productCounts = {};
      productOrderCounts?.forEach(order => {
        if (order.products) {
          const key = order.product_id;
          if (!productCounts[key]) {
            productCounts[key] = {
              title: order.products.title,
              count: 0,
              revenue: 0
            };
          }
          productCounts[key].count += 1;
          productCounts[key].revenue += order.products.price || 0;
        }
      });

      const topProductsData = Object.values(productCounts)
        .sort((a: any, b: any) => b.count - a.count)
        .slice(0, 5)
        .map((product: any) => ({
          name: product.title?.substring(0, 20) + '...',
          orders: product.count,
          revenue: product.revenue
        }));

      setTopProducts(topProductsData);

      // Recent activity (last 10 orders)
      const { data: recentActivityData } = await supabase
        .from('orders')
        .select(`
          *,
          products (title),
          profiles (display_name, email)
        `)
        .order('created_at', { ascending: false })
        .limit(10);

      setRecentActivity(recentActivityData || []);

    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      ordered: 'hsl(var(--chart-1))',
      shipped: 'hsl(var(--chart-2))', 
      delivered: 'hsl(var(--chart-3))',
      returned: 'hsl(var(--chart-4))'
    };
    return colors[status] || 'hsl(var(--chart-5))';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <Badge variant="secondary">{stats.ordersToday} today</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
            <p className="text-xs text-muted-foreground">
              {stats.ordersThisMonth} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <Badge variant="secondary">USD</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              From {stats.totalOrders} orders
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Products</CardTitle>
            <Badge variant="outline">Active</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground">
              Available for purchase
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Badge variant="outline">Registered</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              Platform users
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Orders by Status */}
        <Card>
          <CardHeader>
            <CardTitle>Orders by Status</CardTitle>
            <CardDescription>Distribution of current order statuses</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                count: {
                  label: "Orders",
                  color: "hsl(var(--chart-1))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={ordersByStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ status, count }) => `${status}: ${count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {ordersByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle>Top Products</CardTitle>
            <CardDescription>Most ordered products</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                orders: {
                  label: "Orders",
                  color: "hsl(var(--chart-2))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="orders" fill="hsl(var(--chart-2))" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Orders Trend */}
      <Card>
        <CardHeader>
          <CardTitle>Orders Trend</CardTitle>
          <CardDescription>Monthly order volume over the last 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              orders: {
                label: "Orders",
                color: "hsl(var(--chart-3))",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ordersByMonth}>
                <XAxis dataKey="month" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line 
                  type="monotone" 
                  dataKey="orders" 
                  stroke="hsl(var(--chart-3))" 
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest orders and user activity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivity.map(order => (
              <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Badge variant={
                    order.status === 'delivered' ? 'default' : 
                    order.status === 'shipped' ? 'secondary' : 'outline'
                  }>
                    {order.status}
                  </Badge>
                  <div>
                    <p className="font-medium">{order.products?.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.profiles?.display_name || order.profiles?.email}
                    </p>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  {new Date(order.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAnalytics;