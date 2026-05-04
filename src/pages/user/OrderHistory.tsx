import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { ShoppingBag, Truck, PackageCheck, Clock } from 'lucide-react';

export default function OrderHistoryPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      try {
        const q = query(
          collection(db, 'orders'), 
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  if (loading) return <div className="container mx-auto px-4 py-24 flex justify-center"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" /></div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
        <ShoppingBag className="h-8 w-8" /> My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-24 bg-accent/50 rounded-2xl">
          <p className="text-xl font-medium">No orders yet</p>
          <p className="text-muted-foreground mt-2">Start shopping to see your orders here!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <Card key={order.id} className="overflow-hidden border-2 hover:border-primary/20 transition-colors">
              <CardHeader className="bg-accent/30 flex flex-row items-center justify-between py-4">
                <div className="flex gap-4 sm:gap-8">
                  <div>
                    <p className="text-xs uppercase font-bold text-muted-foreground tracking-wider underline underline-offset-2">Order ID</p>
                    <p className="font-mono text-xs">{order.id.substring(0, 8)}...</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase font-bold text-muted-foreground tracking-wider underline underline-offset-2">Date</p>
                    <p className="text-sm">{order.createdAt?.toDate ? format(order.createdAt.toDate(), 'MMM dd, yyyy') : 'Recently'}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase font-bold text-muted-foreground tracking-wider underline underline-offset-2">Total</p>
                    <p className="text-sm font-bold">${order.total?.toLocaleString()}</p>
                  </div>
                </div>
                <Badge className="capitalize px-4 py-1">{order.status}</Badge>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {order.items?.map((item: any) => (
                    <div key={item.id} className="flex gap-4 items-center">
                      <div className="h-16 w-16 rounded-lg bg-accent overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity} × ${item.price.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 pt-6 border-t flex items-center justify-between text-sm text-muted-foreground italic">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4" />
                    <span>Shipping to {order.shippingAddress?.city}, {order.shippingAddress?.state}</span>
                  </div>
                   <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>Last updated {order.updatedAt?.toDate ? format(order.updatedAt.toDate(), 'MMM dd, HH:mm') : 'Recently'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
