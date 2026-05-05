import { collection, addDoc, getDocs, serverTimestamp, doc, updateDoc, query, where } from 'firebase/firestore';
import { db } from './firebase';

const dummyProducts = [
  {
    name: 'MacBook Pro 16"',
    description: 'The ultimate pro notebook with M3 Max chip, 16.2-inch Liquid Retina XDR display, up to 22 hours of battery life.',
    price: 2499,
    stock: 15,
    categoryId: 'laptops',
    categoryName: 'Laptops',
    featured: true,
    images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=800'],
    ratings: { average: 4.9, count: 124 },
    specs: { processor: 'M3 Max', ram: '32GB', storage: '1TB SSD' }
  },
  {
    name: 'iPhone 15 Pro',
    description: 'The first iPhone to feature an aerospace-grade titanium design, using the same alloy that spacecraft use for missions to Mars.',
    price: 999,
    stock: 50,
    categoryId: 'smartphones',
    categoryName: 'Smartphones',
    featured: true,
    images: ['https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=800'],
    ratings: { average: 4.8, count: 850 },
    specs: { processor: 'A17 Pro', screen: '6.1-inch Super Retina XDR' }
  },
  {
    name: 'Sony WH-1000XM5',
    description: 'Industry-leading noise canceling with two processors controlling 8 microphones for unprecedented noise cancellation.',
    price: 349,
    stock: 30,
    categoryId: 'audio',
    categoryName: 'Audio',
    featured: true,
    images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=800'],
    ratings: { average: 4.7, count: 540 },
    specs: { type: 'Over-ear', battery: '30 hours' }
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'The ultimate smartphone experience. Featuring a 200MP camera and built-in S Pen for next-level productivity.',
    price: 1199,
    stock: 25,
    categoryId: 'smartphones',
    categoryName: 'Smartphones',
    featured: true,
    images: ['https://images.unsplash.com/photo-1707011925345-037166133a88?auto=format&fit=crop&q=80&w=800'],
    ratings: { average: 4.8, count: 320 },
    specs: { processor: 'Snapdragon 8 Gen 3', screen: '6.8-inch QHD+' }
  }
];

export const seedDatabase = async () => {
  const productsCol = collection(db, 'products');
  const snapshot = await getDocs(productsCol);
  
  if (snapshot.empty) {
    console.log("Seeding products...");
    try {
      for (const p of dummyProducts) {
        await addDoc(productsCol, {
          ...p,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      console.log("Seeding complete!");
    } catch (err) {
      console.warn("Failed to seed products (permissions?):", err);
    }
  }

  // Specifically for this environment: elevate the current user to admin if they exist
  try {
    const adminEmail = 'sobgoru@gmail.com'; 
    const usersQ = query(collection(db, 'users'), where('email', '==', adminEmail));
    const userSnap = await getDocs(usersQ);
    if (!userSnap.empty) {
      const userDoc = userSnap.docs[0];
      if (userDoc.data().role !== 'admin') {
        await updateDoc(doc(db, 'users', userDoc.id), { role: 'admin' });
        console.log(`User ${adminEmail} elevated to admin`);
      }
    }
  } catch (err) {
    console.warn("Could not elevate user to admin (might not be logged in or permission issue):", err);
  }
};
