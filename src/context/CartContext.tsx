import React, { createContext, useContext, useState } from 'react';
import { CartItemModel, ServiceModel, ServicePackage } from '../types/models';
import { servicesData } from '../services/healthcareData';

interface CartContextType {
  items: CartItemModel[];
  couponCode: string;
  discountAmount: number;
  subtotal: number;
  totalAmount: number;
  itemCount: number;
  addItem: (
    service: ServiceModel,
    selectedPackage?: ServicePackage,
    quantity?: number,
    appointmentDate?: string,
    appointmentTime?: string,
    patientName?: string
  ) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  clearCart: () => void;
}

const defaultCartItems: CartItemModel[] = [
  {
    id: 'cart_physio_init',
    service: servicesData[1], // Physiotherapy at Home
    selectedPackage: {
      id: 'pkg_15_days',
      title: '15 Days (15 Sessions)',
      duration: '15 Days',
      price: 5499,
      originalPrice: 7499,
      features: ['Rehab', 'Pain Relief'],
    },
    quantity: 1,
    unitPrice: 5499,
    totalPrice: 5499,
    appointmentDate: new Date().toISOString(),
    appointmentTime: '10:00 AM',
    patientName: 'Aditya Dodiya',
  },
  {
    id: 'cart_doc_init',
    service: servicesData[0], // Doctor Visit at Home
    selectedPackage: {
      id: 'pkg_doc_1',
      title: 'Doctor Visit at Home (Consultation)',
      duration: '1 Visit',
      price: 799,
      originalPrice: 999,
      features: ['Vitals check', 'Consultation'],
    },
    quantity: 1,
    unitPrice: 799,
    totalPrice: 799,
    appointmentDate: new Date().toISOString(),
    appointmentTime: '11:30 AM',
    patientName: 'Aditya Dodiya',
  },
];

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItemModel[]>(defaultCartItems);
  const [couponCode, setCouponCode] = useState<string>('');
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const totalAmount = Math.max(0, subtotal - discountAmount);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const addItem = (
    service: ServiceModel,
    selectedPackage?: ServicePackage,
    quantity: number = 1,
    appointmentDate?: string,
    appointmentTime?: string,
    patientName?: string
  ) => {
    const unitPrice = selectedPackage ? selectedPackage.price : service.basePrice;
    const existingIndex = items.findIndex(
      i => i.service.id === service.id && i.selectedPackage?.id === selectedPackage?.id
    );

    if (existingIndex >= 0) {
      const updated = [...items];
      updated[existingIndex].quantity += quantity;
      updated[existingIndex].totalPrice = updated[existingIndex].quantity * unitPrice;
      setItems(updated);
    } else {
      const newItem: CartItemModel = {
        id: `cart_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        service,
        selectedPackage,
        quantity,
        unitPrice,
        totalPrice: unitPrice * quantity,
        appointmentDate,
        appointmentTime,
        patientName,
      };
      setItems(prev => [...prev, newItem]);
    }
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems(prev =>
      prev
        .map(item => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            return {
              ...item,
              quantity: newQty,
              totalPrice: item.unitPrice * newQty,
            };
          }
          return item;
        })
        .filter((item): item is CartItemModel => item !== null)
    );
  };

  const applyCoupon = (code: string): boolean => {
    const clean = code.trim().toUpperCase();
    if (clean === 'JHATKA50' || clean === 'LUCKNOW50') {
      setCouponCode(clean);
      setDiscountAmount(700);
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setCouponCode('');
    setDiscountAmount(0);
  };

  const clearCart = () => {
    setItems([]);
    setCouponCode('');
    setDiscountAmount(0);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        couponCode,
        discountAmount,
        subtotal,
        totalAmount,
        itemCount,
        addItem,
        removeItem,
        updateQuantity,
        applyCoupon,
        removeCoupon,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
