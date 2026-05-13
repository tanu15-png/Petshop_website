
import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import ProductCard from '@/components/ProductCard.jsx';
import ChatbotButton from '@/components/ChatbotButton.jsx';
import CornerChatbot from '@/components/CornerChatbot.jsx';
import { useNavigate } from 'react-router-dom';
import pb from '@/lib/pocketbaseClient';
import { toast } from 'sonner';

const HomePage = () => {
  const navigate = useNavigate();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const products = await pb.collection('products').getList(1, 4, {
          sort: '-created',
          $autoCancel: false
        });
        setFeaturedProducts(products.items);
      } catch (error) {
        console.error('Failed to fetch products:', error);
      }
    };

    fetchFeaturedProducts();
  }, []);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (email) {
      toast.success('Thanks for subscribing to our newsletter');
      setEmail('');
    }
  };

  return (
    <>
      <Helmet>
        <title>PetBaddies - Spoil Your Pets with the Best</title>
        <meta name="description" content="Premium pet supplies for your furry friends. Shop food, toys, beds, grooming products and more at PetBaddies." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        <CornerChatbot />

        <section className="relative min-h-[90vh] flex items-center bg-primary text-primary-foreground overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-96 h-96 bg-secondary rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent rounded-full blur-3xl"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6" style={{letterSpacing: '-0.02em'}}>
                  Spoil Your Pets with the Best!
                </h1>
                <p className="text-xl md:text-2xl leading-relaxed mb-8 text-primary-foreground/90">
                  Premium quality products for your furry companions. From nutritious food to cozy beds, we've got everything your pet needs.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button
                    onClick={() => navigate('/shop')}
                    size="lg"
                    className="bg-secondary text-secondary-foreground hover:bg-secondary/90 transition-all duration-200 active:scale-95"
                  >
                    Shop Now
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                  <ChatbotButton />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                <img
                  src="https://images.unsplash.com/photo-1599194921977-f89d8bd0eefb"
                  alt="Happy dog and cat together"
                  className="rounded-3xl shadow-2xl w-full"
                />
              </motion.div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4" style={{letterSpacing: '-0.02em'}}>
                Featured products
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Handpicked favorites that your pets will absolutely love
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>

            <div className="text-center mt-12">
              <Button
                onClick={() => navigate('/shop')}
                size="lg"
                variant="outline"
                className="transition-all duration-200 active:scale-95"
              >
                View All Products
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </section>

        <section className="py-20 bg-muted">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <div className="bg-card rounded-3xl p-8 shadow-lg">
                  <div className="w-20 h-20 bg-primary rounded-2xl flex items-center justify-center mb-6">
                    <span className="text-5xl">🐕</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-card-foreground mb-4" style={{letterSpacing: '-0.02em'}}>
                    Meet your smart pet assistant
                  </h2>
                  <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                    Get instant answers about products, track orders, and receive personalized recommendations for your furry friend. Our AI-powered chatbot is here to help 24/7.
                  </p>
                  <ChatbotButton />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="relative"
              >
                <img
                  src="https://images.unsplash.com/photo-1587300003388-59208cc962cb"
                  alt="Cute dog mascot"
                  className="rounded-3xl shadow-xl w-full"
                />
              </motion.div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-background">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <Sparkles className="h-12 w-12 text-primary mx-auto mb-6" />
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4" style={{letterSpacing: '-0.02em'}}>
                Stay updated with pet care tips
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Subscribe to our newsletter for exclusive deals, new product launches, and expert pet care advice
              </p>
              <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="flex-1 bg-background text-foreground"
                />
                <Button type="submit" size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                  <Mail className="h-5 w-5 mr-2" />
                  Subscribe
                </Button>
              </form>
            </motion.div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default HomePage;
