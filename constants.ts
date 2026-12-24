import { Medicine, User, UserRole } from './types';

export const MOCK_USERS: User[] = [
  { id: '1', name: 'Dr. Admin', role: UserRole.ADMIN },
  { id: '2', name: 'Cashier Jane', role: UserRole.CASHIER },
];

export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: 'med_1',
    name: 'Paracetamol 500mg',
    buyPrice: 500,
    sellPrice: 1000,
    stock: 150,
    expiryDate: '2025-12-31',
    category: 'Analgesic',
    description: 'Common pain reliever and fever reducer.'
  },
  {
    id: 'med_2',
    name: 'Amoxicillin 500mg',
    buyPrice: 2000,
    sellPrice: 3500,
    stock: 45,
    expiryDate: '2024-06-15',
    category: 'Antibiotic',
    description: 'Antibiotic used to treat a number of bacterial infections.'
  },
  {
    id: 'med_3',
    name: 'Cetirizine 10mg',
    buyPrice: 300,
    sellPrice: 800,
    stock: 200,
    expiryDate: '2026-01-20',
    category: 'Antihistamine',
    description: 'Used to treat hay fever and hives.'
  },
  {
    id: 'med_4',
    name: 'Vitamin C 500mg',
    buyPrice: 800,
    sellPrice: 1500,
    stock: 80,
    expiryDate: '2025-05-10',
    category: 'Supplement',
    description: 'Essential nutrient involved in the repair of tissue.'
  },
  {
    id: 'med_5',
    name: 'Omeprazole 20mg',
    buyPrice: 1200,
    sellPrice: 2500,
    stock: 30,
    expiryDate: '2024-04-01', // Near expiry mock
    category: 'Antacid',
    description: 'Reduces the amount of acid your stomach makes.'
  }
];
