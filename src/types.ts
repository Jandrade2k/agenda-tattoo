/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Client {
  id: string;
  name: string;
  phone: string;
  birthday: string; // YYYY-MM-DD
}

export type AppointmentType = 'atendimento' | 'curso' | 'evento' | 'outro';

export interface Appointment {
  id: string;
  clientId: string; // or 'none' if general event
  clientName?: string; // Cache or general event title
  type: AppointmentType;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  notes: string;
  isCompleted: boolean;
  drawingId?: string;
  autoConsumeKit?: boolean; // Whether default kit was consumed automatically
  price?: number; // Value of the tattoo session
  selectedKitId?: string; // ID of the pre-defined template kit applied (e.g. 'kit-essencial', 'kit-realismo', 'custom' or 'none')
  materialsUsed?: { [itemId: string]: number }; // Exact decimal quantities consumed specifically in this session
}

export type StockUnit = 'rolo' | 'unidade' | 'pacote' | 'tubo' | 'ml';

export interface StockItem {
  id: string;
  name: string;
  currentQty: number;
  minThreshold: number;
  unit: string;
  unitCost?: number; // Price paid for one whole unit
}

// Custom Kits that consume stock automatically
export interface ConsumptionKitItem {
  itemId: string;
  quantityNeeded: number;
}

export interface DrawingTask {
  id: string;
  clientId: string;
  clientName: string;
  title: string;
  deadline: string; // YYYY-MM-DD
  status: 'not_started' | 'sketch' | 'approved';
  notes: string;
}

export interface CustomKit {
  id: string;
  name: string;
  items: { [itemId: string]: number }; // itemId -> decimal quantity consumed
}

export interface AppState {
  clients: Client[];
  appointments: Appointment[];
  stockItems: StockItem[];
  drawingTasks: DrawingTask[];
  kitSettings?: { [itemId: string]: number }; // itemId to decimal amount consumed per session
  customKits?: CustomKit[]; // List of user-created material templates
}
