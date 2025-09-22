import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          *,
          orders (
            id,
            status,
            created_at,
            products (price)
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('user_id', userId);

      if (error) throw error;
      
      // Update local state
      setUsers(users.map(user => 
        user.user_id === userId ? { ...user, role: newRole } : user
      ));
    } catch (err) {
      setError(err.message);
      console.error('Error updating user role:', err);
    }
  };

  const getUserStats = (user) => {
    const totalOrders = user.orders?.length || 0;
    const totalSpent = user.orders?.reduce((sum, order) => 
      sum + (order.products?.price || 0), 0) || 0;
    const recentOrders = user.orders?.filter(order => 
      new Date(order.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length || 0;
    
    return { totalOrders, totalSpent, recentOrders };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold">User Management</h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Manage user accounts and permissions
          </p>
        </div>
        <Badge variant="outline" className="px-3 py-1 text-xs sm:text-sm">
          {users.length} Total Users
        </Badge>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>
            View and manage user accounts, roles, and activity
          </CardDescription>
        </CardHeader>
        <CardContent className="p-2 sm:p-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs sm:text-sm">User Details</TableHead>
                  <TableHead className="text-xs sm:text-sm">Role</TableHead>
                  <TableHead className="text-xs sm:text-sm hidden sm:table-cell">Orders</TableHead>
                  <TableHead className="text-xs sm:text-sm hidden md:table-cell">Total Spent</TableHead>
                  <TableHead className="text-xs sm:text-sm hidden lg:table-cell">Recent Activity</TableHead>
                  <TableHead className="text-xs sm:text-sm">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map(user => {
                  const stats = getUserStats(user);
                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium text-xs sm:text-sm">
                            {user.display_name || 'No Name'}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {user.email}
                          </div>
                          <div className="text-xs text-muted-foreground hidden sm:block">
                            Joined: {new Date(user.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <Badge variant={user.role === 'admin' ? 'default' : 'outline'} className="text-xs">
                          {user.role}
                        </Badge>
                      </TableCell>
                      
                      <TableCell className="hidden sm:table-cell">
                        <div className="space-y-1">
                          <div className="font-medium text-sm">{stats.totalOrders}</div>
                          <div className="text-xs text-muted-foreground">
                            {stats.recentOrders} in last 30 days
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell className="hidden md:table-cell">
                        <div className="font-medium text-sm">
                          ${stats.totalSpent.toFixed(2)}
                        </div>
                      </TableCell>
                      
                      <TableCell className="hidden lg:table-cell">
                        <div className="space-y-1">
                          {user.orders?.length > 0 ? (
                            <div>
                              <Badge 
                                variant={
                                  user.orders[0].status === 'delivered' ? 'default' : 
                                  user.orders[0].status === 'shipped' ? 'secondary' : 'outline'
                                }
                                className="text-xs"
                              >
                                {user.orders[0].status}
                              </Badge>
                              <div className="text-xs text-muted-foreground mt-1">
                                {new Date(user.orders[0].created_at).toLocaleDateString()}
                              </div>
                            </div>
                          ) : (
                            <div className="text-xs text-muted-foreground">No orders</div>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <Select
                          value={user.role}
                          onValueChange={(newRole) => updateUserRole(user.user_id, newRole)}
                        >
                          <SelectTrigger className="w-20 sm:w-24 text-xs sm:text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="user">User</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          
          {users.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No users found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* User Activity Summary */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(user => 
                user.orders?.some(order => 
                  new Date(order.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                )
              ).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Had orders in last 30 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">New Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(user => 
                new Date(user.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
              ).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Registered this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Admin Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(user => user.role === 'admin').length}
            </div>
            <p className="text-xs text-muted-foreground">
              With admin privileges
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminUsers;