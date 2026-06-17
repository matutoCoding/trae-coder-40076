import { useState } from 'react';
import { useTireStore } from '../store/tireStore';
import { StatusBadge } from '../components/StatusBadge';
import { ProcessStepper } from '../components/ProcessStepper';
import {
  Search,
  CircleDot,
  X,
  Gauge,
  TrendingDown,
  Target,
  Ruler,
} from 'lucide-react';
import type { Tire, GrindingRecord } from '../types';

export default function Grinding() {
  const { tires, updateGrinding } = useTireStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTire, setSelectedTire] = useState<Tire | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [grindForm, setGrindForm] = useState({
    originalThickness: '',
    targetThickness: '',
    actualThickness: '',
    operator: '王大伟',
  });

  const pendingTires = tires.filter((t) => t.status === 'INSPECTED' || t.status === 'GRINDING');
  const completedTires = tires.filter((t) => t.grindingRecord);
  const allTires = [...pendingTires, ...completedTires];

  const filteredTires = allTires.filter(
    (tire) =>
      tire.tireNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tire.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleGrind = (tire: Tire) => {
    setSelectedTire(tire);
    if (tire.grindingRecord) {
      setGrindForm({
        originalThickness: String(tire.grindingRecord.originalThickness),
        targetThickness: String(tire.grindingRecord.targetThickness),
        actualThickness: String(tire.grindingRecord.actualThickness),
        operator: tire.grindingRecord.operator,
      });
    } else {
      setGrindForm({
        originalThickness: '18.0',
        targetThickness: '14.0',
        actualThickness: '',
        operator: '王大伟',
      });
    }
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTire) return;

    const originalThickness = parseFloat(grindForm.originalThickness);
    const actualThickness = parseFloat(grindForm.actualThickness || grindForm.targetThickness);

    const record: GrindingRecord = {
      id: '',
      tireId: selectedTire.id,
      grindDate: new Date().toISOString().split('T')[0],
      originalThickness,
      targetThickness: parseFloat(grindForm.targetThickness),
      actualThickness,
      grindingAmount: Math.round((originalThickness - actualThickness) * 10) / 10,
      operator: grindForm.operator,
    };

    updateGrinding(selectedTire.id, record);
    setShowForm(false);
    setSelectedTire(null);
  };

  const grindingAmount = grindForm.originalThickness && grindForm.actualThickness
    ? (parseFloat(grindForm.originalThickness) - parseFloat(grindForm.actualThickness)).toFixed(1)
    : '0';

  const progressPercent = grindForm.originalThickness
    ? Math.min(100, (parseFloat(grindForm.actualThickness || grindForm.targetThickness) / parseFloat(grindForm.originalThickness)) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white">打磨清理</h1>
        <p className="text-sm text-industrial-400 mt-1">
          磨胎余量控制、胎面打磨与胎体清理
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-yellow/20 rounded-lg">
              <CircleDot size={20} className="text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{pendingTires.length}</p>
              <p className="text-xs text-industrial-400">待打磨</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-green/20 rounded-lg">
              <Gauge size={20} className="text-accent-green" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{completedTires.length}</p>
              <p className="text-xs text-industrial-400">已完成</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-blue/20 rounded-lg">
              <TrendingDown size={20} className="text-accent-blue" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">4.2</p>
              <p className="text-xs text-industrial-400">平均磨除量(mm)</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-orange/20 rounded-lg">
              <Target size={20} className="text-accent-orange" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">95%</p>
              <p className="text-xs text-industrial-400">余量达标率</p>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-industrial-700 rounded-lg border border-industrial-600">
        <div className="p-4 border-b border-industrial-600">
        <div className="relative w-full sm:w-64">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-industrial-400"
          />
          <input
            type="text"
            placeholder="搜索轮胎编号、品牌..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-sm text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-industrial-600/50">
            <tr>
              <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                轮胎编号
              </th>
              <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                品牌规格
              </th>
              <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                原始厚度
              </th>
              <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                目标厚度
              </th>
              <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                磨除量
              </th>
              <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                状态
              </th>
              <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-industrial-600">
            {filteredTires.map((tire) => (
              <tr key={tire.id} className="hover:bg-industrial-600/30 transition-colors">
                <td className="py-3 px-4">
                  <span className="font-mono text-sm text-white font-medium">
                    {tire.tireNumber}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <p className="text-sm text-white">{tire.brand}</p>
                  <p className="text-xs text-industrial-400">{tire.size}</p>
                </td>
                <td className="py-3 px-4 text-sm text-industrial-300">
                  {tire.grindingRecord
                    ? `${tire.grindingRecord.originalThickness} mm`
                    : '-'}
                </td>
                <td className="py-3 px-4 text-sm text-industrial-300">
                  {tire.grindingRecord
                    ? `${tire.grindingRecord.targetThickness} mm`
                    : '-'}
                </td>
                <td className="py-3 px-4 text-sm text-white">
                  {tire.grindingRecord
                    ? `${tire.grindingRecord.grindingAmount} mm`
                    : '-'}
                </td>
                <td className="py-3 px-4">
                  <StatusBadge status={tire.status} />
                </td>
                <td className="py-3 px-4">
                  <button
                    onClick={() => handleGrind(tire)}
                    className="text-accent-orange hover:text-accent-orange-hover text-sm font-medium inline-flex items-center gap-1"
                  >
                    <Ruler size={14} />
                    {tire.grindingRecord ? '查看' : '打磨'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredTires.length === 0 && (
        <div className="p-12 text-center">
          <CircleDot size={48} className="mx-auto text-industrial-500 mb-3" />
          <p className="text-industrial-400">暂无待打磨轮胎</p>
        </div>
      )}
    </div>

      {/* Grinding Form Modal */}
      {showForm && selectedTire && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setShowForm(false)}
          />
          <div className="relative bg-industrial-700 rounded-lg border border-industrial-500 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-industrial-700 p-4 border-b border-industrial-600 flex items-center justify-between z-10">
              <div>
                <h3 className="font-semibold text-white">打磨参数设置</h3>
                <p className="text-xs text-industrial-400 font-mono">
                  {selectedTire.tireNumber}
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="p-1 hover:bg-industrial-600 rounded transition-colors"
              >
                <X size={20} className="text-industrial-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              {/* Thickness Visualization */}
              <div className="bg-industrial-600/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-industrial-400">磨除进度</span>
                  <span className="text-sm font-medium text-white">
                    {grindForm.actualThickness || grindForm.targetThickness} / {grindForm.originalThickness} mm
                  </span>
                </div>
                <div className="h-3 bg-industrial-500 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-accent-orange to-accent-yellow transition-all duration-300"
                    style={{
                      width: `${progressPercent}%`,
                    }}
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-industrial-500">目标厚度</span>
                  <span className="text-xs text-accent-orange">
                    磨除 {grindingAmount} mm
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-1">
                    原始厚度(mm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={grindForm.originalThickness}
                    onChange={(e) =>
                      setGrindForm({ ...grindForm, originalThickness: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-1">
                    目标厚度(mm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={grindForm.targetThickness}
                    onChange={(e) =>
                      setGrindForm({ ...grindForm, targetThickness: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-1">
                    实际厚度(mm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={grindForm.actualThickness}
                    onChange={(e) =>
                      setGrindForm({ ...grindForm, actualThickness: e.target.value })
                    }
                    placeholder="测量后填写"
                    className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-1">
                  操作工
                </label>
                <input
                  type="text"
                  value={grindForm.operator}
                  onChange={(e) =>
                    setGrindForm({ ...grindForm, operator: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange"
                />
              </div>

              {/* Process Progress */}
              <div className="pt-2">
                <h4 className="text-sm font-medium text-industrial-300 mb-3">
                  生产进度
                </h4>
                <ProcessStepper currentStage={selectedTire.currentStage} />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2 bg-industrial-600 hover:bg-industrial-500 border border-industrial-500 text-white rounded transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-accent-orange hover:bg-accent-orange-hover text-white font-medium rounded transition-colors"
                >
                  确认打磨
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
