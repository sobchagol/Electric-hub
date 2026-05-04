import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCart } from '@/context/CartContext';
import { toast } from 'sonner';

export const ProductCard: React.FC<{ product: any }> = ({ product }) => {
  const { addItem } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.images?.[0] || 'https://picsum.photos/seed/elec/400/400'
    });
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <Link to={`/product/${product.id}`}>
      <Card className="overflow-hidden group flex flex-col h-full border shadow-sm hover:shadow-md transition-shadow bg-card">
        <div className="aspect-square overflow-hidden relative">
          <img
            src={product.images?.[0] || 'https://picsum.photos/seed/elec/400/400'}
            alt={product.name}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
          <Button
            size="icon"
            variant="secondary"
            className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
        <CardContent className="p-4 flex flex-col flex-1 justify-between gap-2">
          <div>
            <h3 className="font-semibold text-lg line-clamp-1">{product.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="font-bold text-xl">${product.price.toLocaleString()}</span>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span className="text-yellow-500">★</span>
              <span>{product.ratings?.average || 0}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
