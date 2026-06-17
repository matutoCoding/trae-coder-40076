import type { ProcessStage } from '../types';
import { stageLabels, stages } from '../utils/helpers';
import {
  Package,
  Scan,
  CircleDot,
  Wrench,
  Layers,
  Flame,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '../lib/utils';

const stageIcons: Record<ProcessStage, React.ReactNode> = {
  purchase: <Package size={16} />,
  inspection: <Scan size={16} />,
  grinding: <CircleDot size={16} />,
  repair: <Wrench size={16} />,
  tread: <Layers size={16} />,
  vulcanization: <Flame size={16} />,
  'final-inspection': <CheckCircle2 size={16} />,
};

interface ProcessStepperProps {
  currentStage: ProcessStage;
  className?: string;
}

export function ProcessStepper({ currentStage, className }: ProcessStepperProps) {
  const currentIndex = stages.indexOf(currentStage);

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center justify-between relative">
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-industrial-500 -z-10" />
        <div
          className="absolute top-5 left-0 h-0.5 bg-accent-orange -z-10 transition-all duration-500"
          style={{
            width: `${(currentIndex / (stages.length - 1)) * 100}%`,
          }}
        />

        {stages.map((stage, index) => {
          const isActive = index <= currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={stage} className="flex flex-col items-center relative z-10">
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300',
                  isActive
                    ? 'bg-accent-orange border-accent-orange text-white'
                    : 'bg-industrial-700 border-industrial-500 text-industrial-300',
                  isCurrent && 'ring-4 ring-accent-orange/20 scale-110'
                )}
              >
                {stageIcons[stage]}
              </div>
              <span
                className={cn(
                  'mt-2 text-xs font-medium whitespace-nowrap',
                  isActive ? 'text-industrial-100' : 'text-industrial-400'
                )}
              >
                {stageLabels[stage]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
