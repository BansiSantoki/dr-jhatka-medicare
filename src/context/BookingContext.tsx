import React, { createContext, useContext, useState, useEffect } from 'react';
import { BookingModel } from '../types/models';
import { LocalStorage } from '../services/storage';

interface BookingContextType {
  bookings: BookingModel[];
  activeBooking: BookingModel | null;
  addBooking: (booking: BookingModel) => Promise<void>;
  getBookingById: (id: string) => BookingModel | undefined;
  cancelBooking: (id: string) => Promise<void>;
  refreshBookings: () => Promise<void>;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bookings, setBookings] = useState<BookingModel[]>([]);

  useEffect(() => {
    refreshBookings();
  }, []);

  const refreshBookings = async () => {
    const list = await LocalStorage.getBookings();
    setBookings(list);
  };

  const addBooking = async (booking: BookingModel) => {
    await LocalStorage.addBooking(booking);
    setBookings(prev => [booking, ...prev]);
  };

  const getBookingById = (id: string) => {
    return bookings.find(b => b.id === id);
  };

  const cancelBooking = async (id: string) => {
    const updated = bookings.map(b => (b.id === id ? { ...b, status: 'Cancelled' as const } : b));
    setBookings(updated);
    await LocalStorage.saveBookings(updated);
  };

  const activeBooking = bookings.find(b => b.status !== 'Completed' && b.status !== 'Cancelled') || null;

  return (
    <BookingContext.Provider
      value={{
        bookings,
        activeBooking,
        addBooking,
        getBookingById,
        cancelBooking,
        refreshBookings,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) throw new Error('useBooking must be used within a BookingProvider');
  return context;
};
