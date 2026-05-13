
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Filter, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import ProductGrid from '@/components/ProductGrid.jsx';
import CornerChatbot from '@/components/CornerChatbot.jsx';
import pb from '@/lib/pocketbaseClient';

const ShopPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState([0, 2000]);
  const [showFilters, setShowFilters] = useState(false);

  const categories = ['all', 'Food', 'Toys', 'Beds', 'Grooming', 'Accessories'];

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, sortBy, priceRange]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let filter = '';
      
      if (selectedCategory !== 'all') {
        filter = `category = "${selectedCategory}"`;
      }

      if (priceRange[0] > 0 || priceRange[1] < 2000) {
        const priceFilter = `price >= ${priceRange[0]} && price <= ${priceRange[1]}`;
        filter = filter ? `${filter} && ${priceFilter}` : priceFilter;
      }

      let sort = '-created';
      if (sortBy === 'price-low') sort = 'price';
      if (sortBy === 'price-high') sort = '-price';
      if (sortBy === 'name') sort = 'name';

      const result = await pb.collection('products').getFullList({
        filter: filter || undefined,
        sort,
        $autoCancel: false
      });

      setProducts(result);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Shop - PetBaddies</title>
        <meta name="description" content="Browse our complete collection of premium pet supplies. Filter by category, price, and more." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        <CornerChatbot />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4" style={{letterSpacing: '-0.02em'}}>
              Shop all products
            </h1>
            <p className="text-lg text-muted-foreground">
              Discover premium quality products for your beloved pets
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            <aside className={`lg:w-64 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              <div className="bg-card rounded-2xl p-6 border border-border sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-card-foreground">Filters</h2>
                  <Filter className="h-5 w-5 text-muted-foreground" />
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-medium text-card-foreground mb-3 block">Category</label>
                    <div className="space-y-2">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`w-full text-left px-3 py-2 rounded-lg transition-all duration-200 ${
                            selectedCategory === cat
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground hover:bg-muted/80'
                          }`}
                        >
                          {cat === 'all' ? 'All Products' : cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-card-foreground mb-3 block">
                      Price Range: ₹{priceRange[0]} - ₹{priceRange[1]}
                    </label>
                    <Slider
                      min={0}
                      max={2000}
                      step={50}
                      value={priceRange}
                      onValueChange={setPriceRange}
                      className="mt-2"
                    />
                  </div>

                  <Button
                    onClick={() => {
                      setSelectedCategory('all');
                      setPriceRange([0, 2000]);
                      setSortBy('newest');
                    }}
                    variant="outline"
                    className="w-full"
                  >
                    Reset Filters
                  </Button>
                </div>
              </div>
            </aside>

            <div className="flex-1">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <p className="text-muted-foreground">
                  {products.length} {products.length === 1 ? 'product' : 'products'} found
                </p>

                <div className="flex gap-3 w-full sm:w-auto">
                  <Button
                    variant="outline"
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden flex-1 sm:flex-none"
                  >
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    Filters
                  </Button>

                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-full sm:w-48 bg-background text-foreground">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Newest</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="name">Name: A to Z</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <ProductGrid products={products} loading={loading} />
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
};

export default ShopPage;
