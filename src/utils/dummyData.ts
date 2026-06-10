/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppState } from '../types';

export const initialAppState: AppState = {
  clients: [
    {
      id: 'c1',
      name: 'Maurício Souza',
      phone: '11988887777',
      birthday: '1995-06-12' // Birthday close to current system date!
    },
    {
      id: 'c2',
      name: 'Beatriz Silva',
      phone: '21977775555',
      birthday: '2000-06-10' // Birthday near current system date!
    },
    {
      id: 'c3',
      name: 'Thiago Neves',
      phone: '31966664444',
      birthday: '1988-11-20'
    }
  ],
  appointments: [
    {
      id: 'a1',
      clientId: 'c1',
      clientName: 'Maurício Souza',
      type: 'atendimento',
      date: '2026-06-09', // Today
      time: '14:30',
      notes: 'Cobertura de cicatriz (Cover-up) no braço esquerdo. Estilo Blackwork.',
      isCompleted: false,
      drawingId: 'd1',
      autoConsumeKit: true,
      price: 450
    },
    {
      id: 'a2',
      clientId: 'c2',
      clientName: 'Beatriz Silva',
      type: 'atendimento',
      date: '2026-06-04', // 5 days ago! Perfect for demonstrating the 5-day healing follow-up!
      time: '10:00',
      notes: 'Tatuagem Fine-Line floral no antebraço.',
      isCompleted: true,
      drawingId: 'd2',
      autoConsumeKit: true,
      price: 280
    },
    {
      id: 'a3',
      clientId: 'none',
      clientName: 'Workshop Ink Master',
      type: 'curso',
      date: '2026-06-15',
      time: '09:00',
      notes: 'Palestra de técnicas avançadas de realismo e biossegurança.',
      isCompleted: false,
      price: 0
    }
  ],
  stockItems: [
    {
      id: 's1',
      name: 'Rolo de Papel Toalha',
      currentQty: 3,
      minThreshold: 2,
      unit: 'rolo',
      unitCost: 6
    },
    {
      id: 's2',
      name: 'Pacote de Batoque M',
      currentQty: 1,
      minThreshold: 1,
      unit: 'pacote',
      unitCost: 15
    },
    {
      id: 's3',
      name: 'Tubo de Tinta Preta (240ml)',
      currentQty: 1,
      minThreshold: 1,
      unit: 'tubo',
      unitCost: 120
    },
    {
      id: 's4',
      name: 'Vaselina Sólida (500g)',
      currentQty: 4,
      minThreshold: 2,
      unit: 'tubo',
      unitCost: 35
    },
    {
      id: 's5',
      name: 'Plástico Filme Protetor',
      currentQty: 2,
      minThreshold: 3, // Already low! Will trigger alert
      unit: 'rolo',
      unitCost: 18
    },
    {
      id: 's6',
      name: 'Agulhas Traço 05RL (unidades)',
      currentQty: 15,
      minThreshold: 10,
      unit: 'unidade',
      unitCost: 2.5
    }
  ],
  drawingTasks: [
    {
      id: 'd1',
      clientId: 'c1',
      clientName: 'Maurício Souza',
      title: 'Leão Blackwork - Cover-up Braço',
      deadline: '2026-06-09', // Due today
      status: 'sketch',
      notes: 'Ajustar sombras para esconder a tattoo antiga abaixo.'
    },
    {
      id: 'd2',
      clientId: 'c2',
      clientName: 'Beatriz Silva',
      title: 'Rosas Fine-line Antebraço',
      deadline: '2026-06-03',
      status: 'approved',
      notes: 'Aprovado por WhatsApp. Enviar tamanho exato.'
    },
    {
      id: 'd3',
      clientId: 'c3',
      clientName: 'Thiago Neves',
      title: 'Carpa Oriental Costas Full',
      deadline: '2026-06-18',
      status: 'not_started',
      notes: 'Buscar referências tradicionais japonesas de cores.'
    }
  ],
  kitSettings: {
    's1': 0.25, // 1/4 of a roll of paper towel
    's2': 0.1,  // 1/10 of a package of cups
    's3': 0.05, // 1/20 of an ink tube
    's6': 2     // 2 RL Needles
  },
  customKits: [
    {
      id: 'k1',
      name: 'Kit Essencial',
      items: {
        's1': 0.05, // 1/20 papel toalha
        's2': 2,    // 2 batoques (ou 2 unidades)
        's3': 0.05, // 1/20 tinta
        's6': 1     // 1 agulha
      }
    },
    {
      id: 'k2',
      name: 'Kit Realismo',
      items: {
        's1': 0.067, // ~1/15 papel toalha
        's2': 5,     // 5 batoques
        's3': 0.0625, // 1/16 tinta
        's6': 3      // 3 agulhas
      }
    }
  ]
};

export const cleanAppState: AppState = {
  clients: [],
  appointments: [],
  stockItems: [
    {
      id: 's1',
      name: 'Rolo de Papel Toalha',
      currentQty: 10,
      minThreshold: 2,
      unit: 'rolo',
      unitCost: 6
    },
    {
      id: 's2',
      name: 'Pacote de Batoque M',
      currentQty: 5,
      minThreshold: 1,
      unit: 'pacote',
      unitCost: 15
    },
    {
      id: 's3',
      name: 'Tubo de Tinta Preta (240ml)',
      currentQty: 2,
      minThreshold: 1,
      unit: 'tubo',
      unitCost: 120
    },
    {
      id: 's4',
      name: 'Vaselina Sólida (500g)',
      currentQty: 5,
      minThreshold: 2,
      unit: 'tubo',
      unitCost: 35
    },
    {
      id: 's5',
      name: 'Plástico Filme Protetor',
      currentQty: 5,
      minThreshold: 2,
      unit: 'rolo',
      unitCost: 18
    },
    {
      id: 's6',
      name: 'Agulhas Traço 05RL (unidades)',
      currentQty: 50,
      minThreshold: 10,
      unit: 'unidade',
      unitCost: 2.5
    }
  ],
  drawingTasks: [],
  kitSettings: {
    's1': 0.25,
    's2': 0.1,
    's3': 0.05,
    's6': 2
  },
  customKits: [
    {
      id: 'k1',
      name: 'Kit Essencial',
      items: {
        's1': 0.05,
        's2': 2,
        's3': 0.05,
        's6': 1
      }
    },
    {
      id: 'k2',
      name: 'Kit Realismo',
      items: {
        's1': 0.067,
        's2': 5,
        's3': 0.0625,
        's6': 3
      }
    }
  ]
};

