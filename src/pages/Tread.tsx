import { useState } from 'react';
import { useTireStore } from '../store/tireStore';
import { StatusBadge } from '../components/StatusBadge';
import { ProcessStepper } from '../components/ProcessStepper';
import {
  Search,
  Layers,
  X,
  Thermometer,
  Clock,
  Gauge,
  Package,
} from 'lucide-react';
import type { Tire, TreadRecord } from '../types';

const treadTypes = ['长途高速型', '载重驱动型', '经济型', '混合路面型', '雪地型'];
const treadBrands = ['迈劲', '路迈', '倍耐力', '米其林', '固特异'];

export default function Tread() {
  const { tires, updateTread } = useTireStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTire, setSelectedTire] = useState<Tire | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [treadForm, setTreadForm] = useState({
    treadType: '长途高速型',
    treadBrand: '迈劲',
    preVulcTemp: '95',
    preVulcTime: '8',
    windingPressure: '0.8',
    operator: '赵德胜',
  });

  const pendingTires = tires.filter((t) => t.status === 'REPAIRED');
  const completedTires = tires.filter((t) => t.treadRecord);
  const allTires = [...pendingTires, ...completedTires];

  const filteredTires = allTires.filter(
    (tire) =>
      tire.tireNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tire.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTread = (tire: Tire) => {
    setSelectedTire(tire);
    if (tire.treadRecord) {
      setTreadForm({
        treadType: tire.treadRecord.treadType,
        treadBrand: tire.treadRecord.treadBrand,
        preVulcTemp: String(tire.treadRecord.preVulcTemp),
        preVulcTime: String(tire.treadRecord.preVulcTime),
        windingPressure: String(tire.treadRecord.windingPressure),
        operator: tire.treadRecord.operator,
      });
    } else {
      setTreadForm({
        treadType: '长途高速型',
        treadBrand: '迈劲',
        preVulcTemp: '95',
        preVulcTime: '8',
        windingPressure: '0.8',
        operator: '赵德胜',
      });
    }
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTire) return;

    const record: TreadRecord = {
      id: '',
      tireId: selectedTire.id,
      applyDate: new Date().toISOString().split('T')[0],
      treadType: treadForm.treadType,
      treadBrand: treadForm.treadBrand,
      preVulcTemp: parseFloat(treadForm.preVulcTemp),
      preVulcTime: parseInt(treadForm.preVulcTime),
      windingPressure: parseFloat(treadForm.windingPressure),
      operator: treadForm.operator,
    };

    updateTread(selectedTire.id, record);
    setShowForm(false);
    setSelectedTire(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white">贴胎面</h1>
        <p className="text-sm text-industrial-400 mt-1">
          贴面胶预硫化、缠贴新胎面与胎面压实
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-yellow/20 rounded-lg">
              <Layers size={20} className="text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{pendingTires.length}</p>
              <p className="text-xs text-industrial-400">待贴面</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-green/20 rounded-lg">
              <Package size={20} className="text-accent-green" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{completedTires.length}</p>
              <p className="text-xs text-industrial-400">已贴面</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-blue/20 rounded-lg">
              <Thermometer size={20} className="text-accent-blue" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">95°C</p>
              <p className="text-xs text-industrial-400">预硫化温度</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-orange/20 rounded-lg">
              <Gauge size={20} className="text-accent-orange" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">0.8MPa</p>
              <p className="text-xs text-industrial-400">缠绕压力</p>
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
                  胎面类型
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  预硫化温度
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  缠绕压力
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
                    {tire.treadRecord?.treadType || '-'}
                  </td>
                  <td className="py-3 px-4 text-sm text-industrial-300">
                    {tire.treadRecord
                      ? `${tire.treadRecord.preVulcTemp}°C`
                      : '-'}
                  </td>
                  <td className="py-3 px-4 text-sm text-industrial-300">
                    {tire.treadRecord
                      ? `${tire.treadRecord.windingPressure} MPa`
                      : '-'}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={tire.status} />
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleTread(tire)}
                      className="text-accent-orange hover:text-accent-orange-hover text-sm font-medium inline-flex items-center gap-1"
                    >
                      <Layers size={14} />
                      {tire.treadRecord ? '查看' : '贴面'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTires.length === 0 && (
          <div className="p-12 text-center">
            <Layers size={48} className="mx-auto text-industrial-500 mb-3" />
            <p className="text-industrial-400">暂无待贴面轮胎</p>
          </div>
        )}
      </div>

      {/* Tread Form Modal */}
      {showForm && selectedTire && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setShowForm(false)}
          />
          <div className="relative bg-industrial-700 rounded-lg border border-industrial-500 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-industrial-700 p-4 border-b border-industrial-600 flex items-center justify-between z-10">
              <div>
                <h3 className="font-semibold text-white">贴胎面操作</h3>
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
              {/* Tread Type */}
              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-2">
                  胎面类型
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {treadTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        setTreadForm({ ...treadForm, treadType: type })
                      }
                      className={`py-2 px-3 rounded text-xs font-medium transition-colors border text-left ${
                        treadForm.treadType === type
                          ? 'bg-accent-orange/20 text-accent-orange border-accent-orange/30'
                          : 'bg-industrial-600 text-industrial-300 border-industrial-500 hover:border-industrial-400'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-2">
                  胎面品牌
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {treadBrands.map((brand) => (
                    <button
                      key={brand}
                      type="button"
                      onClick={() =>
                        setTreadForm({ ...treadForm, treadBrand: brand })
                      }
                      className={`py-2 px-2 rounded text-xs font-medium transition-colors border ${
                        treadForm.treadBrand === brand
                          ? 'bg-accent-blue/20 text-accent-blue border-accent-blue/30'
                          : 'bg-industrial-600 text-industrial-300 border-industrial-500 hover:border-industrial-400'
                      }`}
                    >
                      {brand}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-1">
                    <div className="flex items-center gap-1">
                      <Thermometer size={14} />
                      预硫化温度
                    </div>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={treadForm.preVulcTemp}
                      onChange={(e) =>
                        setTreadForm({ ...treadForm, preVulcTemp: e.target.value })
                      }
                      className="w-full px-3 py-2 pr-8 bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-industrial-400">
                      °C
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-1">
                    <div className="flex items-center gap-1">
                      <Clock size={14} />
                      预硫化时间
                    </div>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={treadForm.preVulcTime}
                      onChange={(e) =>
                        setTreadForm({ ...treadForm, preVulcTime: e.target.value })
                      }
                      className="w-full px-3 py-2 pr-8 bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-industrial-400">
                      min
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-1">
                    <div className="flex items-center gap-1">
                      <Gauge size={14} />
                      缠绕压力
                    </div>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      value={treadForm.windingPressure}
                      onChange={(e) =>
                        setTreadForm({ ...treadForm, windingPressure: e.target.value })
                      }
                      className="w-full px-3 py-2 pr-10 bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-industrial-400">
                      MPa
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-1">
                  操作工
                </label>
                <input
                  type="text"
                  value={treadForm.operator}
                  onChange={(e) =>
                    setTreadForm({ ...treadForm, operator: e.target.value })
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
                  确认贴面
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
