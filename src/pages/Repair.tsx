import { useState } from 'react';
import { useTireStore } from '../store/tireStore';
import { StatusBadge } from '../components/StatusBadge';
import { ProcessStepper } from '../components/ProcessStepper';
import {
  Search,
  Wrench,
  X,
  Check,
  AlertTriangle,
  MapPin,
  Hammer,
  CircleDotIcon,
} from 'lucide-react';
import type { Tire, RepairRecord } from '../types';

const defectTypes = ['钉孔', '胎侧擦伤', '胎冠裂纹', '趾口损伤', '胎面脱层', '其他'];
const repairMethods = ['蘑菇钉修补', '冷补', '热补', '填充修补', '内衬修补', '无需修补'];
const patchTypes = ['6mm蘑菇钉', '8mm蘑菇钉', '冷补胶片', '橡胶填充剂', '内衬片', '无'];

export default function Repair() {
  const { tires, updateRepair } = useTireStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTire, setSelectedTire] = useState<Tire | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [repairForm, setRepairForm] = useState({
    defectType: '',
    defectLocation: '',
    repairMethod: '',
    patchType: '',
    repairer: '刘强',
    qualityResult: 'PASS' as 'PASS' | 'FAIL',
  });

  const pendingTires = tires.filter((t) => t.status === 'GROUND' || t.status === 'REPAIRING');
  const completedTires = tires.filter((t) => t.repairRecord);
  const allTires = [...pendingTires, ...completedTires];

  const filteredTires = allTires.filter(
    (tire) =>
      tire.tireNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tire.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRepair = (tire: Tire) => {
    setSelectedTire(tire);
    if (tire.repairRecord) {
      setRepairForm({
        defectType: tire.repairRecord.defectType,
        defectLocation: tire.repairRecord.defectLocation,
        repairMethod: tire.repairRecord.repairMethod,
        patchType: tire.repairRecord.patchType,
        repairer: tire.repairRecord.repairer,
        qualityResult: tire.repairRecord.qualityResult,
      });
    } else {
      setRepairForm({
        defectType: tire.inspectionRecord?.defects && tire.inspectionRecord.defects !== '无'
          ? '钉孔'
          : '无',
        defectLocation: '',
        repairMethod: tire.inspectionRecord?.defects && tire.inspectionRecord.defects !== '无'
          ? '蘑菇钉修补'
          : '无需修补',
        patchType: tire.inspectionRecord?.defects && tire.inspectionRecord.defects !== '无'
          ? '6mm蘑菇钉'
          : '无',
        repairer: '刘强',
        qualityResult: 'PASS',
      });
    }
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTire) return;

    const record: RepairRecord = {
      id: '',
      tireId: selectedTire.id,
      repairDate: new Date().toISOString().split('T')[0],
      defectType: repairForm.defectType,
      defectLocation: repairForm.defectLocation,
      repairMethod: repairForm.repairMethod,
      patchType: repairForm.patchType,
      repairer: repairForm.repairer,
      qualityResult: repairForm.qualityResult,
    };

    updateRepair(selectedTire.id, record);
    setShowForm(false);
    setSelectedTire(null);
  };

  const hasDefects = repairForm.defectType !== '无' && repairForm.defectType !== '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white">缺陷修补</h1>
        <p className="text-sm text-industrial-400 mt-1">
          钉孔缺陷修补、伤口处理与补片粘贴
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-yellow/20 rounded-lg">
              <Wrench size={20} className="text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{pendingTires.length}</p>
              <p className="text-xs text-industrial-400">待修补</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-green/20 rounded-lg">
              <Check size={20} className="text-accent-green" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{completedTires.length}</p>
              <p className="text-xs text-industrial-400">已修补</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-blue/20 rounded-lg">
              <AlertTriangle size={20} className="text-accent-blue" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {completedTires.filter(t => t.repairRecord?.defectType !== '无' && t.repairRecord?.defectType !== '').length}
              </p>
              <p className="text-xs text-industrial-400">有缺陷修补</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-orange/20 rounded-lg">
              <Hammer size={20} className="text-accent-orange" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">98%</p>
              <p className="text-xs text-industrial-400">修补合格率</p>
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
                  缺陷类型
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  修补方法
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  修补工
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
                    {tire.repairRecord?.defectType || tire.inspectionRecord?.defects || '-'}
                  </td>
                  <td className="py-3 px-4 text-sm text-industrial-300">
                    {tire.repairRecord?.repairMethod || '-'}
                  </td>
                  <td className="py-3 px-4 text-sm text-industrial-300">
                    {tire.repairRecord?.repairer || '-'}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={tire.status} />
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleRepair(tire)}
                      className="text-accent-orange hover:text-accent-orange-hover text-sm font-medium inline-flex items-center gap-1"
                    >
                      <Wrench size={14} />
                      {tire.repairRecord ? '查看' : '修补'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTires.length === 0 && (
          <div className="p-12 text-center">
            <Wrench size={48} className="mx-auto text-industrial-500 mb-3" />
            <p className="text-industrial-400">暂无待修补轮胎</p>
          </div>
        )}
      </div>

      {/* Repair Form Modal */}
      {showForm && selectedTire && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setShowForm(false)}
          />
          <div className="relative bg-industrial-700 rounded-lg border border-industrial-500 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-industrial-700 p-4 border-b border-industrial-600 flex items-center justify-between z-10">
              <div>
                <h3 className="font-semibold text-white">缺陷修补登记</h3>
                <p className="text-xs text-industrial-400 font-mono">
                  {selectedTire.tireNumber} - {selectedTire.brand}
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
              {/* Tire Diagram Placeholder */}
              <div className="bg-industrial-600/50 rounded-lg p-4 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-24 h-24 mx-auto mb-2 rounded-full border-4 border-industrial-500 flex items-center justify-center relative">
                    <CircleDotIcon size={32} className="text-industrial-400" />
                    {hasDefects && (
                      <div className="absolute top-4 right-2 w-3 h-3 bg-accent-red rounded-full animate-pulse" />
                    )}
                  </div>
                  <p className="text-xs text-industrial-400">
                    {hasDefects ? '缺陷位置示意' : '无缺陷，无需修补'}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-2">
                  缺陷类型
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {defectTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        setRepairForm({ ...repairForm, defectType: type })
                      }
                      className={`py-2 px-2 rounded text-xs font-medium transition-colors border ${
                        repairForm.defectType === type
                          ? 'bg-accent-orange/20 text-accent-orange border-accent-orange/30'
                          : 'bg-industrial-600 text-industrial-300 border-industrial-500 hover:border-industrial-400'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {hasDefects && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-industrial-300 mb-1">
                      缺陷位置
                    </label>
                    <div className="relative">
                      <MapPin
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-industrial-400"
                      />
                      <input
                        type="text"
                        value={repairForm.defectLocation}
                        onChange={(e) =>
                          setRepairForm({ ...repairForm, defectLocation: e.target.value })
                        }
                        placeholder="如：胎冠中部、左侧胎肩等"
                        className="w-full pl-9 pr-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-industrial-300 mb-2">
                      修补方法
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {repairMethods.map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() =>
                            setRepairForm({ ...repairForm, repairMethod: method })
                          }
                          className={`py-2 px-3 rounded text-xs font-medium transition-colors border text-left ${
                            repairForm.repairMethod === method
                              ? 'bg-accent-blue/20 text-accent-blue border-accent-blue/30'
                              : 'bg-industrial-600 text-industrial-300 border-industrial-500 hover:border-industrial-400'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-industrial-300 mb-2">
                      补片类型
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {patchTypes.map((patch) => (
                        <button
                          key={patch}
                          type="button"
                          onClick={() =>
                            setRepairForm({ ...repairForm, patchType: patch })
                          }
                          className={`py-2 px-2 rounded text-xs font-medium transition-colors border ${
                            repairForm.patchType === patch
                              ? 'bg-accent-green/20 text-accent-green border-accent-green/30'
                              : 'bg-industrial-600 text-industrial-300 border-industrial-500 hover:border-industrial-400'
                          }`}
                        >
                          {patch}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-1">
                  修补工
                </label>
                <input
                  type="text"
                  value={repairForm.repairer}
                  onChange={(e) =>
                    setRepairForm({ ...repairForm, repairer: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange"
                />
              </div>

              {hasDefects && (
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-2">
                    质量确认
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setRepairForm({ ...repairForm, qualityResult: 'PASS' })
                      }
                      className={`flex-1 py-2 rounded text-sm font-medium transition-colors border flex items-center justify-center gap-2 ${
                        repairForm.qualityResult === 'PASS'
                          ? 'bg-accent-green/20 text-accent-green border-accent-green/30'
                          : 'bg-industrial-600 text-industrial-300 border-industrial-500'
                      }`}
                    >
                      <Check size={16} />
                      合格
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRepairForm({ ...repairForm, qualityResult: 'FAIL' })
                      }
                      className={`flex-1 py-2 rounded text-sm font-medium transition-colors border flex items-center justify-center gap-2 ${
                        repairForm.qualityResult === 'FAIL'
                          ? 'bg-accent-red/20 text-accent-red border-accent-red/30'
                          : 'bg-industrial-600 text-industrial-300 border-industrial-500'
                      }`}
                    >
                      <X size={16} />
                      不合格
                    </button>
                  </div>
                </div>
              )}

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
                  确认修补
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
