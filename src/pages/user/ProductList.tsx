import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ProductCard } from '@/components/user/ProductCard';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sidebar } from 'lucide-react';

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const category = searchParams.get('category');
  const sort = searchParams.get('sort') || 'newest';

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let q = query(collection(db, 'products'));
        if (category) {
          q = query(q, where('categoryId', '==', category));
        }
        // Firestore doesn't support complex sorting without indexes usually, 
        // but simple orderBy works on fields used in filters or without filters.
        // For a demo, I'll fetch and sort in memory if needed or just use default.
        const snapshot = await getDocs(q);
        let items: any[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        if (sort === 'price-low') items.sort((a, b) => a.price - b.price);
        if (sort === 'price-high') items.sort((a, b) => b.price - a.price);
        
        setProducts(items);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category, sort]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="w-full md:w-64 space-y-6">
          <div>
            <h3 className="font-bold mb-4">Categories</h3>
            <div className="space-y-2">
              <button 
                onClick={() => setSearchParams({})} 
                className={`block w-full text-left p-2 rounded transition-colors ${!category ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'}`}
              >
                All Products
              </button>
              {['laptops', 'smartphones', 'audio', 'wearables'].map(cat => (
                <button 
                  key={cat}
                  onClick={() => setSearchParams({ category: cat })}
                  className={`block w-full text-left p-2 rounded transition-colors capitalize ${category === cat ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <h1 className="text-2xl font-bold capitalize">{category || 'All Products'} ({products.length})</h1>
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <Select value={sort} onValueChange={(val) => setSearchParams({ ...Object.fromEntries(searchParams), sort: val })}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest Arrivals</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-80 bg-accent animate-pulse rounded-xl" />)}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-accent/50 rounded-xl">
              <p className="text-xl font-medium">No products found</p>
              <p className="text-muted-foreground">Try adjusting your filters or search query</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

