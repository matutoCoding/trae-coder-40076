import type { TireStatus, ProcessStage, TireGrade } from '../types';

export const statusLabels: Record<TireStatus, string> = {
  PURCHASED: '已收购',
  INSPECTED: '已检测',
  INSPECTION_FAILED: '检测不合格',
  GRINDING: '打磨中',
  GROUND: '已打磨',
  REPAIRING: '修补中',
  REPAIRED: '已修补',
  TREAD_APPLIED: '已贴胎面',
  VULCANIZING: '硫化中',
  VULCANIZED: '已硫化',
  FINAL_INSPECTED: '检验完成',
  WAREHOUSED: '已入库',
  SCRAPPED: '报废',
};

export const statusColors: Record<TireStatus, string> = {
  PURCHASED: 'bg-accent-blue/20 text-accent-blue border-accent-blue/30',
  INSPECTED: 'bg-accent-yellow/20 text-accent-yellow border-accent-yellow/30',
  INSPECTION_FAILED: 'bg-accent-red/20 text-accent-red border-accent-red/30',
  GRINDING: 'bg-accent-blue/20 text-accent-blue border-accent-blue/30',
  GROUND: 'bg-accent-yellow/20 text-accent-yellow border-accent-yellow/30',
  REPAIRING: 'bg-accent-blue/20 text-accent-blue border-accent-blue/30',
  REPAIRED: 'bg-accent-yellow/20 text-accent-yellow border-accent-yellow/30',
  TREAD_APPLIED: 'bg-accent-yellow/20 text-accent-yellow border-accent-yellow/30',
  VULCANIZING: 'bg-accent-orange/20 text-accent-orange border-accent-orange/30',
  VULCANIZED: 'bg-accent-green/20 text-accent-green border-accent-green/30',
  FINAL_INSPECTED: 'bg-accent-green/20 text-accent-green border-accent-green/30',
  WAREHOUSED: 'bg-accent-green/20 text-accent-green border-accent-green/30',
  SCRAPPED: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

export const stageLabels: Record<ProcessStage, string> = {
  purchase: '旧胎收购',
  inspection: '检测分级',
  grinding: '打磨清理',
  repair: '缺陷修补',
  tread: '贴胎面',
  vulcanization: '硫化定型',
  'final-inspection': '成品检验',
};

export const gradeLabels: Record<TireGrade, string> = {
  A: 'A级',
  B: 'B级',
  C: 'C级',
  FAILED: '不合格',
};

export const gradeColors: Record<TireGrade, string> = {
  A: 'bg-accent-green/20 text-accent-green',
  B: 'bg-accent-blue/20 text-accent-blue',
  C: 'bg-accent-yellow/20 text-accent-yellow',
  FAILED: 'bg-accent-red/20 text-accent-red',
};

export const stages: ProcessStage[] = [
  'purchase',
  'inspection',
  'grinding',
  'repair',
  'tread',
  'vulcanization',
  'final-inspection',
];

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
