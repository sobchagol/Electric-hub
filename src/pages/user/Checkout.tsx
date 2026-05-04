import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  address: z.string().min(10, 'Full address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State/Province is required'),
  zip: z.string().min(5, 'Valid ZIP/Postal code required'),
  paymentMethod: z.enum(['cod', 'online']),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const { user, userData } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.displayName || '',
      email: user?.email || '',
      paymentMethod: 'cod',
    }
  });

  const onSubmit = async (data: CheckoutFormValues) => {
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setIsSubmitting(true);
    try {
      const orderData = {
        userId: user?.uid || 'guest',
        items: items,
        total: total,
        status: 'pending',
        paymentMethod: data.paymentMethod,
        paymentStatus: 'pending',
        shippingAddress: {
          name: data.fullName,
          email: data.email,
          address: data.address,
          city: data.city,
          state: data.state,
          zip: data.zip,
        },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'orders'), orderData);
      clearCart();
      toast.success("Order placed successfully!");
      navigate('/orders');
    } catch (error: any) {
      console.error("Order error:", error);
      toast.error("Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Shipping Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-card border rounded-2xl p-6 sm:p-8 space-y-6">
            <h2 className="text-xl font-bold">Shipping Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" {...register('fullName')} />
                {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" {...register('email')} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Full Address</Label>
                <Input id="address" {...register('address')} />
                {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" {...register('city')} />
                {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State / Province</Label>
                <Input id="state" {...register('state')} />
                {errors.state && <p className="text-xs text-destructive">{errors.state.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="zip">ZIP / Postal Code</Label>
                <Input id="zip" {...register('zip')} />
                {errors.zip && <p className="text-xs text-destructive">{errors.zip.message}</p>}
              </div>
            </div>
          </div>

          <div className="bg-card border rounded-2xl p-6 sm:p-8 space-y-6">
            <h2 className="text-xl font-bold">Payment Method</h2>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-4 border rounded-xl cursor-pointer hover:bg-accent transition-colors">
                <input type="radio" id="cod" value="cod" {...register('paymentMethod')} className="h-4 w-4" />
                <Label htmlFor="cod" className="flex-1 cursor-pointer">
                  <div className="font-semibold">Cash on Delivery (COD)</div>
                  <div className="text-sm text-muted-foreground tracking-tight">Pay when your order arrives.</div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-4 border rounded-xl cursor-pointer hover:bg-accent transition-colors">
                <input type="radio" id="online" value="online" {...register('paymentMethod')} className="h-4 w-4" />
                <Label htmlFor="online" className="flex-1 cursor-pointer">
                  <div className="font-semibold">Online Payment</div>
                  <div className="text-sm text-muted-foreground tracking-tight">Pay securely with Credit Card / PayPal.</div>
                </Label>
              </div>
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-accent/50 rounded-2xl p-6 sm:p-8 space-y-6 sticky top-24">
            <h2 className="text-xl font-bold">Order Summary</h2>
            <div className="max-h-60 overflow-y-auto space-y-4 py-2">
              {items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{item.name} x {item.quantity}</span>
                  <span>${(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <Separator />
            <div className="space-y-4 text-sm font-medium">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${total.toLocaleString()}</span>
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full rounded-full mt-4" disabled={isSubmitting}>
              {isSubmitting ? 'Processing...' : `Place Order ($${total.toLocaleString()})`}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
