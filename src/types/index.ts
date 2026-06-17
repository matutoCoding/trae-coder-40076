export type TireStatus =
  | 'PURCHASED'
  | 'INSPECTED'
  | 'INSPECTION_FAILED'
  | 'GRINDING'
  | 'GROUND'
  | 'REPAIRING'
  | 'REPAIRED'
  | 'TREAD_APPLIED'
  | 'VULCANIZING'
  | 'VULCANIZED'
  | 'FINAL_INSPECTED'
  | 'WAREHOUSED'
  | 'SCRAPPED';

export type TireGrade = 'A' | 'B' | 'C' | 'FAILED';

export type ProcessStage =
  | 'purchase'
  | 'inspection'
  | 'grinding'
  | 'repair'
  | 'tread'
  | 'vulcanization'
  | 'final-inspection';

export interface Tire {
  id: string;
  tireNumber: string;
  brand: string;
  size: string;
  pattern: string;
  originalMileage: number;
  status: TireStatus;
  currentStage: ProcessStage;
  purchaseDate: string;
  purchasePrice: number;
  supplier: string;
  purchaseRecord?: PurchaseRecord;
  inspectionRecord?: InspectionRecord;
  grindingRecord?: GrindingRecord;
  repairRecord?: RepairRecord;
  treadRecord?: TreadRecord;
  vulcanizationRecord?: VulcanizationRecord;
  finalInspection?: FinalInspection;
}

export interface PurchaseRecord {
  id: string;
  tireId: string;
  purchaseDate: string;
  supplier: string;
  price: number;
  tireCondition: string;
  receiver: string;
}

export interface InspectionRecord {
  id: string;
  tireId: string;
  inspectDate: string;
  xrayResult: string;
  defects: string;
  grade: TireGrade;
  inspector: string;
  result: 'PASS' | 'FAIL';
}

export interface GrindingRecord {
  id: string;
  tireId: string;
  grindDate: string;
  originalThickness: number;
  targetThickness: number;
  actualThickness: number;
  grindingAmount: number;
  operator: string;
}

export interface RepairRecord {
  id: string;
  tireId: string;
  repairDate: string;
  defectType: string;
  defectLocation: string;
  repairMethod: string;
  patchType: string;
  repairer: string;
  qualityResult: 'PASS' | 'FAIL';
}

export interface TreadRecord {
  id: string;
  tireId: string;
  applyDate: string;
  treadType: string;
  treadBrand: string;
  preVulcTemp: number;
  preVulcTime: number;
  windingPressure: number;
  operator: string;
}

export interface VulcanizationRecord {
  id: string;
  tireId: string;
  tankId: string;
  startTime: string;
  endTime?: string;
  targetTemp: number;
  targetPressure: number;
  vulcCurveData: CurvePoint[];
  operator: string;
  result?: 'PASS' | 'FAIL';
}

export interface CurvePoint {
  time: number;
  temperature: number;
  pressure: number;
}

export interface FinalInspection {
  id: string;
  tireId: string;
  inspectDate: string;
  balanceValue: number;
  balanceResult: 'PASS' | 'FAIL';
  appearanceResult: 'PASS' | 'FAIL';
  appearanceNotes?: string;
  patternDepth: number;
  ratedMileage: number;
  mileageMark: string;
  finalResult: 'PASS' | 'FAIL';
  inspector: string;
  warehouseDate?: string;
  warehouseLocation?: string;
}

export interface DashboardStats {
  totalTires: number;
  todayPurchased: number;
  inProduction: number;
  todayFinished: number;
  passRate: number;
  avgCycleTime: number;
}
