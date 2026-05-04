import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, Heart, ShieldCheck, Truck, RefreshCw, Star } from 'lucide-react';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        } else {
          toast.error("Product not found");
          navigate('/products');
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      image: product.images?.[0] || 'https://picsum.photos/seed/elec/400/400'
    });
    toast.success(`${product.name} added to cart!`);
  };

  if (loading) return <div className="container mx-auto px-4 py-24 flex justify-center"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!product) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square bg-accent rounded-2xl overflow-hidden">
            <img
              src={product.images?.[0] || 'https://picsum.photos/seed/elec/600/600'}
              alt={product.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {product.images?.map((img: string, i: number) => (
              <div key={i} className="aspect-square bg-accent rounded-lg overflow-hidden border-2 border-transparent hover:border-primary cursor-pointer">
                <img src={img} alt={`${product.name} ${i}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <Badge variant="outline" className="mb-2 capitalize">{product.categoryId}</Badge>
            <h1 className="text-4xl font-bold">{product.name}</h1>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center text-yellow-500">
                <Star className="h-4 w-4 fill-current" />
                <span className="ml-1 font-semibold text-foreground">{product.ratings?.average || 0}</span>
              </div>
              <span className="text-muted-foreground">({product.ratings?.count || 0} reviews)</span>
              <Separator orientation="vertical" className="h-4" />
              <span className="text-green-600 font-medium">In Stock ({product.stock})</span>
            </div>
          </div>

          <div className="text-3xl font-bold">${product.price.toLocaleString()}</div>

          <p className="text-muted-foreground text-lg leading-relaxed">{product.description}</p>

          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center border rounded-lg">
                <Button variant="ghost" size="icon" onClick={() => setQuantity(q => Math.max(1, q - 1))}>-</Button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <Button variant="ghost" size="icon" onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}>+</Button>
              </div>
              <Button size="lg" className="flex-1 gap-2 rounded-full" onClick={handleAddToCart}>
                <ShoppingCart className="h-5 w-5" /> Add to Cart
              </Button>
              <Button variant="outline" size="icon" className="rounded-full">
                <Heart className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-accent/50">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <span>1 Year Official Warranty</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-accent/50">
              <Truck className="h-5 w-5 text-primary" />
              <span>Fast & Free Delivery</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-accent/50">
              <RefreshCw className="h-5 w-5 text-primary" />
              <span>7 Days Return Policy</span>
            </div>
          </div>

          <div className="pt-6">
            <h3 className="font-bold mb-4 text-xl">Technical Specifications</h3>
            <div className="grid grid-cols-1 gap-2">
              {product.specs && Object.entries(product.specs).map(([key, val]: [string, any]) => (
                <div key={key} className="flex justify-between p-3 border-b last:border-0 italic">
                  <span className="text-muted-foreground capitalize">{key}</span>
                  <span className="font-medium">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
