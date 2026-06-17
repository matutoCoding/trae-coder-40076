import { useState } from 'react';
import { useTireStore } from '../store/tireStore';
import { StatusBadge } from '../components/StatusBadge';
import { ProcessStepper } from '../components/ProcessStepper';
import {
  Search,
  CheckCircle2,
  X,
  Check,
  XCircle,
  Disc,
  Eye,
  Ruler,
  Flag,
  Warehouse,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import type { Tire, FinalInspection } from '../types';

type InspectionStep = 'balance' | 'appearance' | 'pattern' | 'mileage' | 'result';

const steps: { key: InspectionStep; label: string; icon: typeof Disc }[] = [
  { key: 'balance', label: '动平衡检测', icon: Disc },
  { key: 'appearance', label: '外观裂纹检查', icon: Eye },
  { key: 'pattern', label: '花纹深度测量', icon: Ruler },
  { key: 'mileage', label: '翻新里程标识', icon: Flag },
  { key: 'result', label: '检验结论', icon: CheckCircle2 },
];

export default function FinalInspection() {
  const { tires, updateFinalInspection, warehouseTire } = useTireStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTire, setSelectedTire] = useState<Tire | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showWarehouseModal, setShowWarehouseModal] = useState(false);
  const [warehouseLocation, setWarehouseLocation] = useState('');
  const [currentStep, setCurrentStep] = useState<InspectionStep>('balance');
  const [inspectionForm, setInspectionForm] = useState({
    balanceValue: '',
    balanceResult: 'PASS' as 'PASS' | 'FAIL',
    appearanceResult: 'PASS' as 'PASS' | 'FAIL',
    appearanceNotes: '',
    patternDepth: '',
    ratedMileage: '300000',
    mileageMark: '30万公里',
    finalResult: 'PASS' as 'PASS' | 'FAIL',
    inspector: '陈质量',
  });

  const pendingTires = tires.filter((t) => t.status === 'VULCANIZED');
  const completedTires = tires.filter(
    (t) => t.status === 'FINAL_INSPECTED' || t.status === 'WAREHOUSED'
  );
  const allTires = [...pendingTires, ...completedTires];

  const filteredTires = allTires.filter(
    (tire) =>
      tire.tireNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tire.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleInspect = (tire: Tire) => {
    setSelectedTire(tire);
    if (tire.finalInspection) {
      setInspectionForm({
        balanceValue: String(tire.finalInspection.balanceValue),
        balanceResult: tire.finalInspection.balanceResult,
        appearanceResult: tire.finalInspection.appearanceResult,
        appearanceNotes: tire.finalInspection.appearanceNotes || '',
        patternDepth: String(tire.finalInspection.patternDepth),
        ratedMileage: String(tire.finalInspection.ratedMileage),
        mileageMark: tire.finalInspection.mileageMark,
        finalResult: tire.finalInspection.finalResult,
        inspector: tire.finalInspection.inspector,
      });
    } else {
      setInspectionForm({
        balanceValue: '20',
        balanceResult: 'PASS',
        appearanceResult: 'PASS',
        appearanceNotes: '',
        patternDepth: '16.5',
        ratedMileage: '300000',
        mileageMark: '30万公里',
        finalResult: 'PASS',
        inspector: '陈质量',
      });
    }
    setCurrentStep('balance');
    setShowForm(true);
  };

  const handleSubmit = () => {
    if (!selectedTire) return;

    const record: FinalInspection = {
      id: '',
      tireId: selectedTire.id,
      inspectDate: new Date().toISOString().split('T')[0],
      balanceValue: parseFloat(inspectionForm.balanceValue),
      balanceResult: inspectionForm.balanceResult,
      appearanceResult: inspectionForm.appearanceResult,
      appearanceNotes: inspectionForm.appearanceNotes,
      patternDepth: parseFloat(inspectionForm.patternDepth),
      ratedMileage: parseFloat(inspectionForm.ratedMileage),
      mileageMark: inspectionForm.mileageMark,
      finalResult: inspectionForm.finalResult,
      inspector: inspectionForm.inspector,
    };

    updateFinalInspection(selectedTire.id, record);
    setShowForm(false);
    setSelectedTire(null);
  };

  const handleWarehouse = (tire: Tire) => {
    setSelectedTire(tire);
    setWarehouseLocation('');
    setShowWarehouseModal(true);
  };

  const confirmWarehouse = () => {
    if (!selectedTire || !warehouseLocation) return;
    warehouseTire(selectedTire.id, warehouseLocation);
    setShowWarehouseModal(false);
    setSelectedTire(null);
  };

  const nextStep = () => {
    const currentIndex = steps.findIndex((s) => s.key === currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1].key);
    }
  };

  const prevStep = () => {
    const currentIndex = steps.findIndex((s) => s.key === currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1].key);
    }
  };

  const isStepComplete = (step: InspectionStep) => {
    switch (step) {
      case 'balance':
        return inspectionForm.balanceValue !== '';
      case 'appearance':
        return true;
      case 'pattern':
        return inspectionForm.patternDepth !== '';
      case 'mileage':
        return inspectionForm.mileageMark !== '';
      case 'result':
        return true;
      default:
        return false;
    }
  };

  const allPass =
    inspectionForm.balanceResult === 'PASS' &&
    inspectionForm.appearanceResult === 'PASS';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">成品检验</h1>
          <p className="text-sm text-industrial-400 mt-1">
            动平衡检测、外观检查、花纹深度测量与成品入库
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-yellow/20 rounded-lg">
              <CheckCircle2 size={20} className="text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{pendingTires.length}</p>
              <p className="text-xs text-industrial-400">待检验</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-green/20 rounded-lg">
              <Check size={20} className="text-accent-green" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {completedTires.filter((t) => t.finalInspection?.finalResult === 'PASS').length}
              </p>
              <p className="text-xs text-industrial-400">检验合格</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-blue/20 rounded-lg">
              <Warehouse size={20} className="text-accent-blue" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {tires.filter((t) => t.status === 'WAREHOUSED').length}
              </p>
              <p className="text-xs text-industrial-400">已入库</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-orange/20 rounded-lg">
              <Flag size={20} className="text-accent-orange" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">28万</p>
              <p className="text-xs text-industrial-400">平均里程</p>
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
                  动平衡
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  花纹深度
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  额定里程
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
                  <td className="py-3 px-4">
                    {tire.finalInspection ? (
                      <span
                        className={`text-sm ${
                          tire.finalInspection.balanceResult === 'PASS'
                            ? 'text-accent-green'
                            : 'text-accent-red'
                        }`}
                      >
                        {tire.finalInspection.balanceValue} g
                      </span>
                    ) : (
                      <span className="text-industrial-500 text-sm">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-sm text-industrial-300">
                    {tire.finalInspection
                      ? `${tire.finalInspection.patternDepth} mm`
                      : '-'}
                  </td>
                  <td className="py-3 px-4 text-sm text-white font-medium">
                    {tire.finalInspection?.mileageMark || '-'}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={tire.status} />
                  </td>
                  <td className="py-3 px-4">
                    {tire.status === 'WAREHOUSED' ? (
                      <span className="text-accent-green text-sm">已入库</span>
                    ) : tire.finalInspection?.finalResult === 'PASS' ? (
                      <button
                        onClick={() => handleWarehouse(tire)}
                        className="text-accent-orange hover:text-accent-orange-hover text-sm font-medium inline-flex items-center gap-1"
                      >
                        <Warehouse size={14} />
                        入库
                      </button>
                    ) : (
                      <button
                        onClick={() => handleInspect(tire)}
                        className="text-accent-orange hover:text-accent-orange-hover text-sm font-medium inline-flex items-center gap-1"
                      >
                        <CheckCircle2 size={14} />
                        检验
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTires.length === 0 && (
          <div className="p-12 text-center">
            <CheckCircle2 size={48} className="mx-auto text-industrial-500 mb-3" />
            <p className="text-industrial-400">暂无待检验轮胎</p>
          </div>
        )}
      </div>

      {/* Inspection Form Modal (Wizard) */}
      {showForm && selectedTire && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setShowForm(false)}
          />
          <div className="relative bg-industrial-700 rounded-lg border border-industrial-500 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-industrial-700 p-4 border-b border-industrial-600 z-10">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-white">成品检验</h3>
                  <p className="text-xs text-industrial-400 font-mono">
                    {selectedTire.tireNumber} - {selectedTire.brand} {selectedTire.size}
                  </p>
                </div>
                <button
                  onClick={() => setShowForm(false)}
                  className="p-1 hover:bg-industrial-600 rounded transition-colors"
                >
                  <X size={20} className="text-industrial-400" />
                </button>
              </div>

              {/* Step Indicator */}
              <div className="flex items-center justify-between">
                {steps.map((step, index) => {
                  const Icon = step.icon;
                  const isActive = currentStep === step.key;
                  const isComplete = isStepComplete(step.key) && index < steps.findIndex((s) => s.key === currentStep);

                  return (
                    <div key={step.key} className="flex items-center flex-1">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-accent-orange text-white'
                              : isComplete
                              ? 'bg-accent-green text-white'
                              : 'bg-industrial-500 text-industrial-300'
                          }`}
                        >
                          <Icon size={14} />
                        </div>
                        <span
                          className={`text-xs mt-1 whitespace-nowrap ${
                            isActive ? 'text-white' : 'text-industrial-400'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                      {index < steps.length - 1 && (
                        <div
                          className={`flex-1 h-0.5 mx-2 ${
                            isComplete ? 'bg-accent-green' : 'bg-industrial-500'
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-6">
              {/* Step 1: Balance */}
              {currentStep === 'balance' && (
                <div className="space-y-6">
                  <div className="text-center py-4">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-accent-blue/20 flex items-center justify-center">
                      <Disc size={40} className="text-accent-blue" />
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-1">动平衡检测</h4>
                    <p className="text-sm text-industrial-400">测量轮胎动平衡值，判断是否符合标准</p>
                  </div>

                  <div className="max-w-xs mx-auto">
                    <label className="block text-sm font-medium text-industrial-300 mb-2 text-center">
                      不平衡量 (克)
                    </label>
                    <input
                      type="number"
                      value={inspectionForm.balanceValue}
                      onChange={(e) => {
                        const val = e.target.value;
                        const num = parseFloat(val);
                        setInspectionForm({
                          ...inspectionForm,
                          balanceValue: val,
                          balanceResult: !isNaN(num) && num <= 30 ? 'PASS' : 'FAIL',
                        });
                      }}
                      className="w-full px-4 py-3 text-center text-2xl font-bold bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange font-mono"
                    />
                    <p className="text-center text-xs text-industrial-400 mt-2">
                      合格标准: ≤ 30g
                    </p>
                  </div>

                  <div className="flex justify-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setInspectionForm({ ...inspectionForm, balanceResult: 'PASS' })
                      }
                      className={`px-6 py-2 rounded font-medium transition-colors border ${
                        inspectionForm.balanceResult === 'PASS'
                          ? 'bg-accent-green/20 text-accent-green border-accent-green/30'
                          : 'bg-industrial-600 text-industrial-300 border-industrial-500'
                      }`}
                    >
                      <Check size={16} className="inline mr-1" />
                      合格
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setInspectionForm({ ...inspectionForm, balanceResult: 'FAIL' })
                      }
                      className={`px-6 py-2 rounded font-medium transition-colors border ${
                        inspectionForm.balanceResult === 'FAIL'
                          ? 'bg-accent-red/20 text-accent-red border-accent-red/30'
                          : 'bg-industrial-600 text-industrial-300 border-industrial-500'
                      }`}
                    >
                      <XCircle size={16} className="inline mr-1" />
                      不合格
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Appearance */}
              {currentStep === 'appearance' && (
                <div className="space-y-6">
                  <div className="text-center py-4">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-accent-yellow/20 flex items-center justify-center">
                      <Eye size={40} className="text-accent-yellow" />
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-1">外观裂纹检查</h4>
                    <p className="text-sm text-industrial-400">检查胎面、胎侧是否有裂纹或外观缺陷</p>
                  </div>

                  <div className="flex justify-center gap-4 mb-6">
                    <button
                      type="button"
                      onClick={() =>
                        setInspectionForm({ ...inspectionForm, appearanceResult: 'PASS' })
                      }
                      className={`px-6 py-3 rounded font-medium transition-colors border ${
                        inspectionForm.appearanceResult === 'PASS'
                          ? 'bg-accent-green/20 text-accent-green border-accent-green/30'
                          : 'bg-industrial-600 text-industrial-300 border-industrial-500'
                      }`}
                    >
                      <Check size={18} className="inline mr-2" />
                      外观合格
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setInspectionForm({ ...inspectionForm, appearanceResult: 'FAIL' })
                      }
                      className={`px-6 py-3 rounded font-medium transition-colors border ${
                        inspectionForm.appearanceResult === 'FAIL'
                          ? 'bg-accent-red/20 text-accent-red border-accent-red/30'
                          : 'bg-industrial-600 text-industrial-300 border-industrial-500'
                      }`}
                    >
                      <XCircle size={18} className="inline mr-2" />
                      外观不合格
                    </button>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-industrial-300 mb-2">
                      外观备注
                    </label>
                    <textarea
                      value={inspectionForm.appearanceNotes}
                      onChange={(e) =>
                        setInspectionForm({ ...inspectionForm, appearanceNotes: e.target.value })
                      }
                      placeholder="记录外观检查情况，如发现的裂纹、瑕疵等..."
                      rows={3}
                      className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange resize-none"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Pattern Depth */}
              {currentStep === 'pattern' && (
                <div className="space-y-6">
                  <div className="text-center py-4">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-accent-green/20 flex items-center justify-center">
                      <Ruler size={40} className="text-accent-green" />
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-1">胎面花纹深度</h4>
                    <p className="text-sm text-industrial-400">测量翻新胎面花纹深度</p>
                  </div>

                  <div className="max-w-xs mx-auto">
                    <label className="block text-sm font-medium text-industrial-300 mb-2 text-center">
                      花纹深度 (mm)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={inspectionForm.patternDepth}
                      onChange={(e) =>
                        setInspectionForm({ ...inspectionForm, patternDepth: e.target.value })
                      }
                      className="w-full px-4 py-3 text-center text-2xl font-bold bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange font-mono"
                    />
                    <p className="text-center text-xs text-industrial-400 mt-2">
                      标准值: ≥ 15mm
                    </p>
                  </div>

                  {/* Depth Visualization */}
                  <div className="max-w-md mx-auto">
                    <div className="flex items-end gap-2 h-32 bg-industrial-600/50 rounded p-4">
                      {[...Array(10)].map((_, i) => (
                        <div
                          key={i}
                          className="flex-1 bg-accent-orange/30 rounded-t transition-all duration-300"
                          style={{
                            height: `${Math.min(100, (parseFloat(inspectionForm.patternDepth || '0') / 20) * 100)}%`,
                          }}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-xs text-industrial-500 mt-1">
                      <span>胎面花纹</span>
                      <span>{inspectionForm.patternDepth || '0'} mm</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Mileage Mark */}
              {currentStep === 'mileage' && (
                <div className="space-y-6">
                  <div className="text-center py-4">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-accent-blue/20 flex items-center justify-center">
                      <Flag size={40} className="text-accent-blue" />
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-1">翻新里程标识</h4>
                    <p className="text-sm text-industrial-400">根据质量等级标注额定翻新里程</p>
                  </div>

                  <div className="max-w-sm mx-auto space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-industrial-300 mb-2">
                        额定里程 (km)
                      </label>
                      <select
                        value={inspectionForm.ratedMileage}
                        onChange={(e) => {
                          const mileage = e.target.value;
                          const mark =
                            mileage === '200000'
                              ? '20万公里'
                              : mileage === '250000'
                              ? '25万公里'
                              : mileage === '300000'
                              ? '30万公里'
                              : '35万公里';
                          setInspectionForm({
                            ...inspectionForm,
                            ratedMileage: mileage,
                            mileageMark: mark,
                          });
                        }}
                        className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange"
                      >
                        <option value="200000">200,000 km</option>
                        <option value="250000">250,000 km</option>
                        <option value="300000">300,000 km</option>
                        <option value="350000">350,000 km</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-industrial-300 mb-2">
                        里程标识
                      </label>
                      <div className="p-4 bg-industrial-600 rounded border border-industrial-500 text-center">
                        <span className="text-xl font-display font-bold text-accent-orange">
                          {inspectionForm.mileageMark}
                        </span>
                      </div>
                      <p className="text-xs text-industrial-500 text-center mt-2">
                        将烙印在胎侧
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 5: Result */}
              {currentStep === 'result' && (
                <div className="space-y-6">
                  <div className="text-center py-4">
                    <div
                      className={`w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${
                        allPass
                          ? 'bg-accent-green/20'
                          : 'bg-accent-red/20'
                      }`}
                    >
                      {allPass ? (
                        <CheckCircle2 size={40} className="text-accent-green" />
                      ) : (
                        <XCircle size={40} className="text-accent-red" />
                      )}
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-1">检验结论</h4>
                    <p className="text-sm text-industrial-400">确认最终检验结果</p>
                  </div>

                  {/* Summary */}
                  <div className="bg-industrial-600/50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-industrial-400">动平衡检测</span>
                      <span
                        className={
                          inspectionForm.balanceResult === 'PASS'
                            ? 'text-accent-green'
                            : 'text-accent-red'
                        }
                      >
                        {inspectionForm.balanceValue} g -{' '}
                        {inspectionForm.balanceResult === 'PASS' ? '合格' : '不合格'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-industrial-400">外观裂纹检查</span>
                      <span
                        className={
                          inspectionForm.appearanceResult === 'PASS'
                            ? 'text-accent-green'
                            : 'text-accent-red'
                        }
                      >
                        {inspectionForm.appearanceResult === 'PASS' ? '合格' : '不合格'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-industrial-400">花纹深度</span>
                      <span className="text-white">
                        {inspectionForm.patternDepth} mm
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-industrial-400">额定里程</span>
                      <span className="text-accent-orange font-medium">
                        {inspectionForm.mileageMark}
                      </span>
                    </div>
                    <div className="border-t border-industrial-500 pt-3 flex items-center justify-between">
                      <span className="text-white font-medium">最终结论</span>
                      <span
                        className={`text-lg font-bold ${
                          allPass ? 'text-accent-green' : 'text-accent-red'
                        }`}
                      >
                        {allPass ? '检验合格' : '检验不合格'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-industrial-300 mb-2">
                      检验员
                    </label>
                    <input
                      type="text"
                      value={inspectionForm.inspector}
                      onChange={(e) =>
                        setInspectionForm({ ...inspectionForm, inspector: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange"
                    />
                  </div>

                  <div className="flex justify-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setInspectionForm({ ...inspectionForm, finalResult: 'PASS' })
                      }
                      className={`px-8 py-2.5 rounded font-medium transition-colors border ${
                        inspectionForm.finalResult === 'PASS'
                          ? 'bg-accent-green/20 text-accent-green border-accent-green/30'
                          : 'bg-industrial-600 text-industrial-300 border-industrial-500'
                      }`}
                    >
                      <Check size={16} className="inline mr-1" />
                      合格入库
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setInspectionForm({ ...inspectionForm, finalResult: 'FAIL' })
                      }
                      className={`px-8 py-2.5 rounded font-medium transition-colors border ${
                        inspectionForm.finalResult === 'FAIL'
                          ? 'bg-accent-red/20 text-accent-red border-accent-red/30'
                          : 'bg-industrial-600 text-industrial-300 border-industrial-500'
                      }`}
                    >
                      <XCircle size={16} className="inline mr-1" />
                      不合格
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Navigation */}
            <div className="sticky bottom-0 bg-industrial-700 p-4 border-t border-industrial-600 flex justify-between">
              <button
                onClick={prevStep}
                disabled={currentStep === 'balance'}
                className={`px-4 py-2 rounded font-medium transition-colors ${
                  currentStep === 'balance'
                    ? 'text-industrial-500 cursor-not-allowed'
                    : 'text-industrial-300 hover:text-white hover:bg-industrial-600'
                }`}
              >
                上一步
              </button>

              {currentStep === 'result' ? (
                <button
                  onClick={handleSubmit}
                  className="px-6 py-2 bg-accent-orange hover:bg-accent-orange-hover text-white font-medium rounded transition-colors flex items-center gap-2"
                >
                  确认检验
                  <CheckCircle2 size={16} />
                </button>
              ) : (
                <button
                  onClick={nextStep}
                  className="px-4 py-2 bg-accent-orange hover:bg-accent-orange-hover text-white font-medium rounded transition-colors flex items-center gap-2"
                >
                  下一步
                  <ChevronRight size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Warehouse Modal */}
      {showWarehouseModal && selectedTire && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setShowWarehouseModal(false)}
          />
          <div className="relative bg-industrial-700 rounded-lg border border-industrial-500 w-full max-w-md">
            <div className="p-4 border-b border-industrial-600 flex items-center justify-between">
              <h3 className="font-semibold text-white">成品入库</h3>
              <button
                onClick={() => setShowWarehouseModal(false)}
                className="p-1 hover:bg-industrial-600 rounded transition-colors"
              >
                <X size={20} className="text-industrial-400" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div className="bg-industrial-600/50 rounded-lg p-3">
                <p className="text-sm text-industrial-400">轮胎编号</p>
                <p className="text-white font-mono font-medium">{selectedTire.tireNumber}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-1">
                  库位 <span className="text-accent-red">*</span>
                </label>
                <input
                  type="text"
                  value={warehouseLocation}
                  onChange={(e) => setWarehouseLocation(e.target.value)}
                  placeholder="如：A区-01-03"
                  className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowWarehouseModal(false)}
                  className="flex-1 px-4 py-2 bg-industrial-600 hover:bg-industrial-500 border border-industrial-500 text-white rounded transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={confirmWarehouse}
                  disabled={!warehouseLocation}
                  className={`flex-1 px-4 py-2 font-medium rounded transition-colors flex items-center justify-center gap-2 ${
                    warehouseLocation
                      ? 'bg-accent-green hover:bg-accent-green/80 text-white'
                      : 'bg-industrial-500 text-industrial-400 cursor-not-allowed'
                  }`}
                >
                  <Warehouse size={18} />
                  确认入库
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
