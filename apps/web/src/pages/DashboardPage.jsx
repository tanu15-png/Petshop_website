
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { User, Package, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import CornerChatbot from '@/components/CornerChatbot.jsx';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { formatPrice } from '@/utils/formatPrice.js';
import pb from '@/lib/pocketbaseClient';

const DashboardPage = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const result = await pb.collection('orders').getFullList({
        filter: `userId = "${currentUser.id}"`,
        sort: '-createdAt',
        $autoCancel: false
      });
      setOrders(result);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20',
      processing: 'bg-blue-500/10 text-blue-700 border-blue-500/20',
      shipped: 'bg-purple-500/10 text-purple-700 border-purple-500/20',
      delivered: 'bg-green-500/10 text-green-700 border-green-500/20',
      cancelled: 'bg-red-500/10 text-red-700 border-red-500/20'
    };
    return colors[status] || colors.pending;
  };

  return (
    <>
      <Helmet>
        <title>Dashboard - PetBaddies</title>
        <meta name="description" content="Manage your account and view order history" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        <CornerChatbot />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-8" style={{letterSpacing: '-0.02em'}}>
            Dashboard
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="bg-card rounded-2xl p-6 border border-border">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
                    <User className="h-8 w-8 text-primary-foreground" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-card-foreground">{currentUser?.name}</h2>
                    <p className="text-sm text-muted-foreground">{currentUser?.email}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <span className="text-sm text-muted-foreground">Role</span>
                    <Badge className="bg-secondary text-secondary-foreground">
                      {currentUser?.role || 'Customer'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <span className="text-sm text-muted-foreground">Total Orders</span>
                    <span className="font-semibold">{orders.length}</span>
                  </div>
                </div>

                <Button variant="outline" className="w-full mt-6">
                  <Settings className="h-4 w-4 mr-2" />
                  Account Settings
                </Button>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="bg-card rounded-2xl p-6 border border-border">
                <div className="flex items-center gap-3 mb-6">
                  <Package className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-card-foreground">Order history</h2>
                </div>

                {loading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-32 rounded-xl" />
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground text-lg">No orders yet</p>
                    <p className="text-sm text-muted-foreground mt-2">Start shopping to see your orders here</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div key={order.id} className="border border-border rounded-xl p-4 hover:bg-muted/50 transition-colors duration-200">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-3">
                          <div>
                            <p className="font-semibold text-card-foreground">Order #{order.id.slice(0, 8)}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(order.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </p>
                          </div>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="text-sm text-muted-foreground">
                            {order.items?.length || 0} {order.items?.length === 1 ? 'item' : 'items'}
                          </p>
                          <p className="text-lg font-bold text-primary">
                            {formatPrice(order.totalPrice)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
};

export default DashboardPage;
