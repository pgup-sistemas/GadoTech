import { create } from 'zustand';
import { Animal, HealthRecord, WeightRecord, mockAnimals, mockHealthRecords, mockWeightRecords } from './mock-data';

interface AppState {
  user: { id: string; name: string; email: string; role: 'owner' | 'manager' | 'worker' } | null;
  animals: Animal[];
  healthRecords: HealthRecord[];
  weightRecords: WeightRecord[];
  isAuthenticated: boolean;
  syncStatus: 'online' | 'offline' | 'syncing' | 'error';
  
  // Actions
  login: (email: string, role?: 'owner' | 'manager' | 'worker') => void;
  logout: () => void;
  setSyncStatus: (status: 'online' | 'offline' | 'syncing' | 'error') => void;
  addAnimal: (animal: Omit<Animal, 'id' | 'created_at' | 'updated_at'>) => void;
  updateAnimal: (id: string, data: Partial<Animal>) => void;
  addHealthRecord: (record: Omit<HealthRecord, 'id' | 'created_at'>) => void;
  updateHealthRecord: (id: string, data: Partial<HealthRecord>) => void;
  deleteHealthRecord: (id: string) => void;
  markHealthRecordNotified: (id: string) => void;
  addWeightRecord: (record: Omit<WeightRecord, 'id' | 'created_at'>) => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  animals: mockAnimals,
  healthRecords: mockHealthRecords,
  weightRecords: mockWeightRecords,
  isAuthenticated: false,
  syncStatus: 'online',

  login: (email, role = 'owner') => set({ 
    isAuthenticated: true, 
    user: { id: 'user-1', name: 'Fazendeiro João', email, role } 
  }),
  
  logout: () => set({ isAuthenticated: false, user: null }),

  setSyncStatus: (status) => set({ syncStatus: status }),

  addAnimal: (animalData) => set((state) => {
    const newAnimal: Animal = {
      id: `animal-${Date.now()}`,
      ...animalData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return { animals: [newAnimal, ...state.animals] };
  }),

  updateAnimal: (id, data) => set((state) => ({
    animals: state.animals.map((a) => 
      a.id === id ? { ...a, ...data, updated_at: new Date().toISOString() } : a
    )
  })),

  addHealthRecord: (recordData) => set((state) => {
    const newRecord: HealthRecord = {
      id: `health-${Date.now()}`,
      ...recordData,
      created_at: new Date().toISOString(),
    };
    return { healthRecords: [newRecord, ...state.healthRecords] };
  }),

  updateHealthRecord: (id, data) => set((state) => ({
    healthRecords: state.healthRecords.map((r) => 
      r.id === id ? { ...r, ...data } : r
    )
  })),

  deleteHealthRecord: (id) => set((state) => ({
    healthRecords: state.healthRecords.filter((r) => r.id !== id)
  })),

  markHealthRecordNotified: (id) => set((state) => ({
    healthRecords: state.healthRecords.map((r) => 
      r.id === id ? { ...r, is_reminder_sent: true } : r
    )
  })),

  addWeightRecord: (recordData) => set((state) => {
    const newRecord: WeightRecord = {
      id: `weight-${Date.now()}`,
      ...recordData,
      created_at: new Date().toISOString(),
    };
    
    // Also update the animal's last weight
    const updatedAnimals = state.animals.map(a => 
      a.id === recordData.animal_id 
        ? { ...a, last_weight: recordData.weight, last_weight_date: recordData.date_measured } 
        : a
    );

    return { 
      weightRecords: [newRecord, ...state.weightRecords],
      animals: updatedAnimals
    };
  }),
}));
