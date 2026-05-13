
import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart.js';
import { formatPrice } from '@/utils/formatPrice.js';
import pb from '@/lib/pocketbaseClient';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const product = item.product;

  const imageUrl = product?.image 
    ? pb.files.getUrl(product, product.image, { thumb: '200x200' })
    : 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=200&h=200&fit=crop';

  return (
    <div className="flex gap-4 p-4 bg-card rounded-xl border border-border">
      <img
        src={imageUrl}
        alt={product?.name || 'Product'}
        className="w-24 h-24 object-cover rounded-lg"
      />
      <div className="flex-1">
        <h3 className="font-semibold text-card-foreground">{product?.name}</h3>
        <p className="text-sm text-muted-foreground mt-1">{product?.category}</p>
        <p className="text-lg font-bold text-primary mt-2">{formatPrice(product?.price)}</p>
      </div>
      <div className="flex flex-col items-end justify-between">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => removeFromCart(item.productId)}
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
            className="h-8 w-8"
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span className="w-8 text-center font-medium">{item.quantity}</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
            className="h-8 w-8"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
