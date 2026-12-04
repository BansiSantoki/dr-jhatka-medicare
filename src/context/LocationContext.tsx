import React, { createContext, useContext, useState, useEffect } from 'react';
import { CityModel } from '../types/models';
import { citiesData } from '../services/healthcareData';
import { LocalStorage } from '../services/storage';

interface LocationContextType {
  selectedCity: string;
  availableCities: CityModel[];
  setCity: (city: string) => Promise<void>;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedCity, setSelectedCityState] = useState<string>('Lucknow');

  useEffect(() => {
    LocalStorage.getSelectedCity().then(setSelectedCityState);
  }, []);

  const setCity = async (city: string) => {
    setSelectedCityState(city);
    await LocalStorage.setSelectedCity(city);
  };

  return (
    <LocationContext.Provider
      value={{
        selectedCity,
        availableCities: citiesData,
        setCity,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) throw new Error('useLocation must be used within a LocationProvider');
  return context;
};
