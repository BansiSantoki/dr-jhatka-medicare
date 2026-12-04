import React from 'react';
import { AuthProvider } from './AuthContext';
import { LocationProvider } from './LocationContext';
import { CartProvider } from './CartContext';
import { BookingProvider } from './BookingContext';
import { HealthCardProvider } from './HealthCardContext';

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <AuthProvider>
      <LocationProvider>
        <CartProvider>
          <BookingProvider>
            <HealthCardProvider>
              {children}
            </HealthCardProvider>
          </BookingProvider>
        </CartProvider>
      </LocationProvider>
    </AuthProvider>
  );
};
