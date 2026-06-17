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
}

export const useTireStore = create<TireState>((set, get) => ({
  tires: mockTires,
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
      return { tires: [...state.tires, newTire] };
    }),

  updateInspection: (tireId, record) =>
    set((state) => ({
      tires: state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              inspectionRecord: { ...record, id: `i-${tireId}`, tireId },
              status: record.result === 'PASS' ? 'INSPECTED' : 'INSPECTION_FAILED',
              currentStage: record.result === 'PASS' ? 'inspection' : 'inspection',
            }
          : tire
      ),
    })),

  updateGrinding: (tireId, record) =>
    set((state) => ({
      tires: state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              grindingRecord: { ...record, id: `g-${tireId}`, tireId },
              status: 'GROUND',
              currentStage: 'grinding',
            }
          : tire
      ),
    })),

  updateRepair: (tireId, record) =>
    set((state) => ({
      tires: state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              repairRecord: { ...record, id: `r-${tireId}`, tireId },
              status: record.qualityResult === 'PASS' ? 'REPAIRED' : 'REPAIRING',
              currentStage: 'repair',
            }
          : tire
      ),
    })),

  updateTread: (tireId, record) =>
    set((state) => ({
      tires: state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              treadRecord: { ...record, id: `t-${tireId}`, tireId },
              status: 'TREAD_APPLIED',
              currentStage: 'tread',
            }
          : tire
      ),
    })),

  updateVulcanization: (tireId, record) =>
    set((state) => ({
      tires: state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              vulcanizationRecord: { ...record, id: `v-${tireId}`, tireId },
              status: record.endTime ? (record.result === 'PASS' ? 'VULCANIZED' : 'SCRAPPED') : 'VULCANIZING',
              currentStage: 'vulcanization',
            }
          : tire
      ),
    })),

  updateFinalInspection: (tireId, record) =>
    set((state) => ({
      tires: state.tires.map((tire) =>
        tire.id === tireId
          ? {
              ...tire,
              finalInspection: { ...record, id: `f-${tireId}`, tireId },
              status: record.finalResult === 'PASS' ? 'FINAL_INSPECTED' : 'SCRAPPED',
              currentStage: 'final-inspection',
            }
          : tire
      ),
    })),

  getTiresByStage: (stage) => {
    const state = get();
    const stageMap: Record<ProcessStage, TireStatus[]> = {
      purchase: ['PURCHASED'],
      inspection: ['INSPECTED', 'INSPECTION_FAILED'],
      grinding: ['GRINDING', 'GROUND'],
      repair: ['REPAIRING', 'REPAIRED'],
      tread: ['TREAD_APPLIED'],
      vulcanization: ['VULCANIZING', 'VULCANIZED'],
      'final-inspection': ['FINAL_INSPECTED', 'WAREHOUSED'],
    };
    return state.tires.filter((tire) => stageMap[stage].includes(tire.status));
  },

  getTireById: (id) => {
    return get().tires.find((t) => t.id === id);
  },

  getDashboardStats: () => {
    const tires = get().tires;
    const today = new Date().toISOString().split('T')[0];
    
    const todayPurchased = tires.filter(
      (t) => t.purchaseDate === today
    ).length;

    const inProduction = tires.filter(
      (t) =>
        t.status !== 'PURCHASED' &&
        t.status !== 'WAREHOUSED' &&
        t.status !== 'SCRAPPED' &&
        t.status !== 'INSPECTION_FAILED'
    ).length;

    const todayFinished = tires.filter(
      (t) => t.finalInspection?.inspectDate === today && t.finalInspection?.finalResult === 'PASS'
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
    set((state) => ({
      tires: state.tires.map((tire) =>
        tire.id === tireId ? { ...tire, status: 'SCRAPPED' as TireStatus } : tire
      ),
    })),

  warehouseTire: (tireId, location) =>
    set((state) => ({
      tires: state.tires.map((tire) =>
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
      ),
    })),
}));
