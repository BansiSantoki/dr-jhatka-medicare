import React, { createContext, useContext, useState, useEffect } from 'react';
import { HealthCardModel, HealthCardFamilyMember, HealthRecordItem } from '../types/models';
import { LocalStorage, defaultHealthCard } from '../services/storage';

interface HealthCardContextType {
  healthCard: HealthCardModel;
  addFamilyMember: (member: Omit<HealthCardFamilyMember, 'id'>) => Promise<void>;
  removeFamilyMember: (id: string) => Promise<void>;
  addHealthRecord: (record: Omit<HealthRecordItem, 'id'>) => Promise<void>;
  refreshHealthCard: () => Promise<void>;
}

const HealthCardContext = createContext<HealthCardContextType | undefined>(undefined);

export const HealthCardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [healthCard, setHealthCard] = useState<HealthCardModel>(defaultHealthCard);

  useEffect(() => {
    refreshHealthCard();
  }, []);

  const refreshHealthCard = async () => {
    const card = await LocalStorage.getHealthCard();
    setHealthCard(card);
  };

  const addFamilyMember = async (member: Omit<HealthCardFamilyMember, 'id'>) => {
    const newMember: HealthCardFamilyMember = {
      ...member,
      id: `fam_${Date.now()}`,
    };
    const updated: HealthCardModel = {
      ...healthCard,
      familyMembers: [...healthCard.familyMembers, newMember],
    };
    setHealthCard(updated);
    await LocalStorage.saveHealthCard(updated);
  };

  const removeFamilyMember = async (id: string) => {
    const updated: HealthCardModel = {
      ...healthCard,
      familyMembers: healthCard.familyMembers.filter(m => m.id !== id),
    };
    setHealthCard(updated);
    await LocalStorage.saveHealthCard(updated);
  };

  const addHealthRecord = async (record: Omit<HealthRecordItem, 'id'>) => {
    const newRecord: HealthRecordItem = {
      ...record,
      id: `rec_${Date.now()}`,
    };
    const updated: HealthCardModel = {
      ...healthCard,
      healthRecords: [newRecord, ...healthCard.healthRecords],
    };
    setHealthCard(updated);
    await LocalStorage.saveHealthCard(updated);
  };

  return (
    <HealthCardContext.Provider
      value={{
        healthCard,
        addFamilyMember,
        removeFamilyMember,
        addHealthRecord,
        refreshHealthCard,
      }}
    >
      {children}
    </HealthCardContext.Provider>
  );
};

export const useHealthCard = () => {
  const context = useContext(HealthCardContext);
  if (!context) throw new Error('useHealthCard must be used within a HealthCardProvider');
  return context;
};
