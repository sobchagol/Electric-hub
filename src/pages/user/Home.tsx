import React, { useEffect, useState } from 'react';
import { collection, query, where, limit, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ShoppingCart, ArrowRight, Laptop, Smartphone, Headphones, Watch } from 'lucide-react';
import { motion } from 'motion/react';
import { Card, CardContent } from '@/components/ui/card';
import { seedDatabase } from '@/lib/seed';
import { ProductCard } from '@/components/user/ProductCard';

const categories = [
  { name: 'Laptops', icon: <Laptop className="h-6 w-6" />, slug: 'laptops' },
  { name: 'Smartphones', icon: <Smartphone className="h-6 w-6" />, slug: 'smartphones' },
  { name: 'Audio', icon: <Headphones className="h-6 w-6" />, slug: 'audio' },
  { name: 'Wearables', icon: <Watch className="h-6 w-6" />, slug: 'wearables' },
];

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        await seedDatabase();
        const q = query(collection(db, 'products'), where('featured', '==', true), limit(4));
        const snapshot = await getDocs(q);
        setFeaturedProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching featured products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="flex flex-col gap-12 pb-12">
      {/* Hero Section */}
      <section className="relative h-[600px] w-full overflow-hidden">
        <img
          src="electrohub_hero_banner.png"
          alt="Premium Electronics"
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center">
          <div className="container mx-auto px-4 text-white space-y-6">
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-5xl md:text-7xl font-bold tracking-tight max-w-2xl"
            >
              The Next Frontier of Technology
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-gray-200 max-w-xl"
            >
              Discover the latest in premium electronics. From high-performance laptops to cutting-edge smartphones.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Link to="/products">
                <Button size="lg" className="rounded-full px-8 gap-2">
                  Shop Now <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4">
        <h2 className="text-3xl font-bold mb-8">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link key={cat.slug} to={`/products?category=${cat.slug}`}>
              <Card className="hover:bg-accent transition-colors cursor-pointer group">
                <CardContent className="flex flex-col items-center justify-center p-8 gap-4">
                  <div className="p-4 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    {cat.icon}
                  </div>
                  <span className="font-semibold">{cat.name}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold">Featured Products</h2>
            <p className="text-muted-foreground">Our handpicked selection of top-tier devices</p>
          </div>
          <Link to="/products" className="text-primary font-medium hover:underline flex items-center gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-80 bg-accent animate-pulse rounded-xl" />)}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-accent rounded-xl">
            <p>No featured products yet. Check back soon!</p>
          </div>
        )}
      </section>
    </div>
  );
}
