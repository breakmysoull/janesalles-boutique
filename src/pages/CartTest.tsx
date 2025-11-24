import React from 'react';
import { CartTestSuite } from '@/components/cart/CartTestSuite';

const CartTest: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <CartTestSuite />
    </div>
  );
};

export default CartTest;