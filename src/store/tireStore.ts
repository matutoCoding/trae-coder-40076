import { create } from 'zustand';
import { mockTires } from '../data/mockTires';
import type {
  Tire,
  TireStatus,
  ProcessStage,
  PurchaseRecord,
  InspectionRecord,
  GrindingRecord,
  RepairRecord,
  TreadRecord,
  VulcanizationRecord,
  FinalInspection,
  DashboardStats,
} from '../types';

const STORAGE_KEY = 'tire-retreading-data';

function loadTiresFromStorage(): Tire[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load tires from localStorage', e);
  }
  return mockTires;
}

function saveTiresToStorage(tires: Tire[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tires));
  } catch (e) {
    console.error('Failed to save tires to localStorage', e);
  }
}

interface TireState {
  tires: Tire[];
  selectedTire: Tire | null;
  setSelectedTire: (tire: Tire | null) => void;
  addTire: (tire: Omit<Tire, 'id'> & { purchaseRecord: PurchaseRecord }) => void;
  updateInspection: (tireId: string, record: InspectionRecord) => void;
  updateGrinding: (tireId: string, record: GrindingRecord) => void;
  updateRepair: (tireId: string, record: RepairRecord) => void;
  updateTread: (tireId: string, record: TreadRecord) => void;
  updateVulcanization: (tireId: string, record: VulcanizationRecord) => void;
  updateFinalInspection: (tireId: string, record: FinalInspection) => void;
  getTiresByStage: (stage: ProcessStage) => Tire[];
  getTireById: (id: string) => Tire | undefined;
  getDashboardStats: () => DashboardStats;
  scrapTire: (tireId: string) => void;
  warehouseTire: (tireId: string, location: string) => void;
  resetData: () => void;
}

export const useTireStore = create<TireState>((set, get) => ({
  tires: loadTiresFromStorage(),
  selectedTire: null,

  setSelectedTire: (tire) => set({ selectedTire: tire }),

  addTire: (tireData) =>
    set((state) => {
      const newId = String(Date.now());
      const newTire: Tire = {
        ...tireData,
        id: newId,
        purchaseRecord: {
          ...tireData.purchaseRecord,
          id: `p-${newId}`,
          tireId: newId,
        },
      };
      const newTires = [...state.tires, newTire];
      saveTiresToStorage(newTires);
      return { tires: newTires };
    }),

  updateInspection: (tireId, record) =>
    set((state) => {
      const newTires = state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              inspectionRecord: { ...record, id: `i-${tireId}`, tireId },
              status: record.result === 'PASS' ? 'INSPECTED' : 'INSPECTION_FAILED',
              currentStage: record.result === 'PASS' ? 'grinding' : 'inspection',
            }
          : tire
      );
      saveTiresToStorage(newTires);
      return { tires: newTires };
    }),

  updateGrinding: (tireId, record) =>
    set((state) => {
      const newTires = state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              grindingRecord: { ...record, id: `g-${tireId}`, tireId },
              status: 'GROUND',
              currentStage: 'repair',
            }
          : tire
      );
      saveTiresToStorage(newTires);
      return { tires: newTires };
    }),

  updateRepair: (tireId, record) =>
    set((state) => {
      const newTires = state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              repairRecord: { ...record, id: `r-${tireId}`, tireId },
              status: record.qualityResult === 'PASS' ? 'REPAIRED' : 'REPAIRING',
              currentStage: record.qualityResult === 'PASS' ? 'tread' : 'repair',
            }
          : tire
      );
      saveTiresToStorage(newTires);
      return { tires: newTires };
    }),

  updateTread: (tireId, record) =>
    set((state) => {
      const newTires = state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              treadRecord: { ...record, id: `t-${tireId}`, tireId },
              status: 'TREAD_APPLIED',
              currentStage: 'vulcanization',
            }
          : tire
      );
      saveTiresToStorage(newTires);
      return { tires: newTires };
    }),

  updateVulcanization: (tireId, record) =>
    set((state) => {
      const newTires = state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              vulcanizationRecord: { ...record, id: `v-${tireId}`, tireId },
              status: record.endTime
                ? record.result === 'PASS'
                  ? 'VULCANIZED'
                  : 'SCRAPPED'
                : 'VULCANIZING',
              currentStage: record.endTime
                ? record.result === 'PASS'
                  ? 'final-inspection'
                  : 'vulcanization'
                : 'vulcanization',
            }
          : tire
      );
      saveTiresToStorage(newTires);
      return { tires: newTires };
    }),

  updateFinalInspection: (tireId, record) =>
    set((state) => {
      const newTires = state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              finalInspection: { ...record, id: `f-${tireId}`, tireId },
              status: record.finalResult === 'PASS' ? 'FINAL_INSPECTED' : 'SCRAPPED',
              currentStage: 'final-inspection',
            }
          : tire
      );
      saveTiresToStorage(newTires);
      return { tires: newTires };
    }),

  getTiresByStage: (stage) => {
    const state = get();
    const stageMap: Record<ProcessStage, TireStatus[]> = {
      purchase: ['PURCHASED'],
      inspection: ['PURCHASED', 'INSPECTION_FAILED'],
      grinding: ['INSPECTED', 'GRINDING'],
      repair: ['GROUND', 'REPAIRING'],
      tread: ['REPAIRED'],
      vulcanization: ['TREAD_APPLIED', 'VULCANIZING'],
      'final-inspection': ['VULCANIZED', 'FINAL_INSPECTED'],
    };
    return state.tires.filter((tire) => stageMap[stage].includes(tire.status));
  },

  getTireById: (id) => {
    return get().tires.find((t) => t.id === id);
  },

  getDashboardStats: () => {
    const tires = get().tires;
    const today = new Date().toISOString().split('T')[0];

    const todayPurchased = tires.filter((t) => t.purchaseDate === today).length;

    const inProduction = tires.filter(
      (t) =>
        t.status !== 'PURCHASED' &&
        t.status !== 'WAREHOUSED' &&
        t.status !== 'SCRAPPED' &&
        t.status !== 'INSPECTION_FAILED'
    ).length;

    const todayFinished = tires.filter(
      (t) =>
        t.finalInspection?.inspectDate === today &&
        t.finalInspection?.finalResult === 'PASS'
    ).length;

    const totalInspected = tires.filter((t) => t.inspectionRecord).length;
    const passedInspection = tires.filter(
      (t) => t.inspectionRecord?.result === 'PASS'
    ).length;
    const passRate = totalInspected > 0 ? (passedInspection / totalInspected) * 100 : 0;

    return {
      totalTires: tires.length,
      todayPurchased,
      inProduction,
      todayFinished,
      passRate: Math.round(passRate * 10) / 10,
      avgCycleTime: 3.5,
    };
  },

  scrapTire: (tireId) =>
    set((state) => {
      const newTires = state.tires.map((tire) =>
        tire.id === tireId ? { ...tire, status: 'SCRAPPED' as TireStatus } : tire
      );
      saveTiresToStorage(newTires);
      return { tires: newTires };
    }),

  warehouseTire: (tireId, location) =>
    set((state) => {
      const newTires = state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              status: 'WAREHOUSED' as TireStatus,
              finalInspection: tire.finalInspection
                ? {
                    ...tire.finalInspection,
                    warehouseDate: new Date().toISOString().split('T')[0],
                    warehouseLocation: location,
                  }
                : undefined,
            }
          : tire
      );
      saveTiresToStorage(newTires);
      return { tires: newTires };
    }),

  resetData: () => {
    saveTiresToStorage(mockTires);
    set({ tires: mockTires });
  },
}));
