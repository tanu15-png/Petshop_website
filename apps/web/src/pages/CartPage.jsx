
import React from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import CartItem from '@/components/CartItem.jsx';
import CornerChatbot from '@/components/CornerChatbot.jsx';
import { useCart } from '@/hooks/useCart.js';
import { formatPrice } from '@/utils/formatPrice.js';

const CartPage = () => {
  const navigate = useNavigate();
  const { cartItems, getCartTotal, clearCart } = useCart();

  const subtotal = getCartTotal();
  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  if (cartItems.length === 0) {
    return (
      <>
        <Helmet>
          <title>Shopping Cart - PetBaddies</title>
          <meta name="description" content="View and manage your shopping cart" />
        </Helmet>

        <div className="min-h-screen bg-background">
          <Header />
          <CornerChatbot />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
            <ShoppingBag className="h-24 w-24 text-muted-foreground mx-auto mb-6" />
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4" style={{letterSpacing: '-0.02em'}}>
              Your cart is empty
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Start shopping to add items to your cart
            </p>
            <Button
              onClick={() => navigate('/shop')}
              size="lg"
              className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
            >
              Browse Products
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

          <Footer />
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Shopping Cart - PetBaddies</title>
        <meta name="description" content="View and manage your shopping cart" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />
        <CornerChatbot />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-8" style={{letterSpacing: '-0.02em'}}>
            Shopping cart
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <CartItem key={item.productId} item={item} />
              ))}

              <Button
                variant="outline"
                onClick={clearCart}
                className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                Clear Cart
              </Button>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-card rounded-2xl p-6 border border-border sticky top-24">
                <h2 className="text-2xl font-bold text-card-foreground mb-6">Order summary</h2>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tax (18%)</span>
                    <span>{formatPrice(tax)}</span>
                  </div>
                  <div className="border-t border-border pt-4">
                    <div className="flex justify-between text-xl font-bold text-card-foreground">
                      <span>Total</span>
                      <span className="text-primary">{formatPrice(total)}</span>
                    </div>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 active:scale-95"
                  onClick={() => navigate('/dashboard')}
                >
                  Proceed to Checkout
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>

                <Button
                  variant="ghost"
                  className="w-full mt-3"
                  onClick={() => navigate('/shop')}
                >
                  Continue Shopping
                </Button>
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
};

export default CartPage;
