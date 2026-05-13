
import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/hooks/useCart.js';
import { formatPrice } from '@/utils/formatPrice.js';
import { useNavigate } from 'react-router-dom';
import pb from '@/lib/pocketbaseClient';

const ProductCard = ({ product, index = 0 }) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const imageUrl = product.image 
    ? pb.files.getUrl(product, product.image, { thumb: '400x400' })
    : 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400&h=400&fit=crop';

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product, 1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      onClick={() => navigate(`/product/${product.id}`)}
      className="group cursor-pointer"
    >
      <div className="bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">
        <div className="relative overflow-hidden aspect-square">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <Badge className="absolute top-3 right-3 bg-secondary text-secondary-foreground">
            {product.category}
          </Badge>
        </div>
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="font-semibold text-lg text-card-foreground mb-2">{product.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3 flex-1">
            {product.description}
          </p>
          <div className="flex items-center justify-between mt-auto">
            <span className="text-2xl font-bold text-primary">{formatPrice(product.price)}</span>
            <Button
              onClick={handleAddToCart}
              size="sm"
              className="bg-secondary text-secondary-foreground hover:bg-secondary/90 transition-all duration-200 active:scale-95"
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Add
            </Button>
          </div>
          {product.stock < 10 && product.stock > 0 && (
            <p className="text-xs text-destructive mt-2">Only {product.stock} left!</p>
          )}
          {product.stock === 0 && (
            <p className="text-xs text-destructive mt-2">Out of stock</p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
