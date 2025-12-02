export type AnimalStatus = 'ativo' | 'vendido' | 'morto';
export type Sex = 'macho' | 'femea';

export interface Animal {
  id: string;
  earring_number: string;
  name?: string;
  breed: string;
  sex: Sex;
  birth_date: string; // ISO date
  last_weight?: number;
  last_weight_date?: string; // ISO date
  status: AnimalStatus;
  photo_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface HealthRecord {
  id: string;
  animal_id: string;
  type: 'vacina' | 'vermifugo' | 'tratamento';
  product_name: string;
  date_applied: string;
  next_dose_date?: string;
  notes?: string;
  created_at: string;
}

export interface WeightRecord {
  id: string;
  animal_id: string;
  weight: number;
  date_measured: string;
  notes?: string;
  created_at: string;
}

// MOCK DATA GENERATION

export const mockAnimals: Animal[] = [
  {
    id: '1',
    earring_number: 'BR-2024-001',
    name: 'Mimosa',
    breed: 'Nelore',
    sex: 'femea',
    birth_date: '2022-05-15',
    last_weight: 450.5,
    last_weight_date: '2024-01-10',
    status: 'ativo',
    photo_url: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?q=80&w=3300&auto=format&fit=crop',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-01-10T10:00:00Z',
  },
  {
    id: '2',
    earring_number: 'BR-2024-002',
    name: 'Trovão',
    breed: 'Angus',
    sex: 'macho',
    birth_date: '2023-02-20',
    last_weight: 520.0,
    last_weight_date: '2024-02-15',
    status: 'ativo',
    photo_url: 'https://images.unsplash.com/photo-1507103011901-e954d6ec0988?q=80&w=3270&auto=format&fit=crop',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-02-15T10:00:00Z',
  },
  {
    id: '3',
    earring_number: 'BR-2024-003',
    name: 'Estrela',
    breed: 'Girolando',
    sex: 'femea',
    birth_date: '2021-08-10',
    last_weight: 480.2,
    last_weight_date: '2023-12-20',
    status: 'ativo',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2023-12-20T10:00:00Z',
  },
  {
    id: '4',
    earring_number: 'BR-2024-004',
    breed: 'Nelore',
    sex: 'macho',
    birth_date: '2023-11-05',
    last_weight: 210.0,
    last_weight_date: '2024-02-28',
    status: 'ativo',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2024-02-28T10:00:00Z',
  },
  {
    id: '5',
    earring_number: 'BR-2023-099',
    name: 'Fumaça',
    breed: 'Brahman',
    sex: 'macho',
    birth_date: '2020-03-15',
    last_weight: 850.0,
    last_weight_date: '2023-11-15',
    status: 'vendido',
    created_at: '2024-01-01T10:00:00Z',
    updated_at: '2023-11-15T10:00:00Z',
  },
];

export const mockHealthRecords: HealthRecord[] = [
  {
    id: 'h1',
    animal_id: '1',
    type: 'vacina',
    product_name: 'Febre Aftosa',
    date_applied: '2023-11-01',
    next_dose_date: '2024-05-01',
    created_at: '2023-11-01T10:00:00Z',
  },
  {
    id: 'h2',
    animal_id: '2',
    type: 'vermifugo',
    product_name: 'Ivermectina',
    date_applied: '2024-01-15',
    next_dose_date: '2024-04-15',
    created_at: '2024-01-15T10:00:00Z',
  },
  // Record due soon (7 days)
  {
    id: 'h3',
    animal_id: '3',
    type: 'vacina',
    product_name: 'Brucelose',
    date_applied: '2023-03-05',
    next_dose_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Due in 3 days
    created_at: '2023-03-05T10:00:00Z',
  },
];

export const mockWeightRecords: WeightRecord[] = [
  {
    id: 'w1',
    animal_id: '1',
    weight: 400.0,
    date_measured: '2023-10-10',
    created_at: '2023-10-10T10:00:00Z',
  },
  {
    id: 'w2',
    animal_id: '1',
    weight: 450.5,
    date_measured: '2024-01-10',
    created_at: '2024-01-10T10:00:00Z',
  },
];
