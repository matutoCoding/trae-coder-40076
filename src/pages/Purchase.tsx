import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTireStore } from '../store/tireStore';
import { StatusBadge } from '../components/StatusBadge';
import { ProcessStepper } from '../components/ProcessStepper';
import {
  Plus,
  Search,
  Filter,
  X,
  Package,
  Calendar,
  DollarSign,
  Truck,
  Info,
  ArrowRight,
} from 'lucide-react';
import type { Tire, PurchaseRecord } from '../types';

export default function Purchase() {
  const navigate = useNavigate();
  const { tires, addTire } = useTireStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedTire, setSelectedTire] = useState<Tire | null>(null);
  const [formData, setFormData] = useState({
    tireNumber: '',
    brand: '',
    size: '',
    pattern: '',
    originalMileage: '',
    supplier: '',
    price: '',
    tireCondition: '',
    receiver: '张建国',
  });

  const filteredTires = tires.filter(
    (tire) =>
      tire.tireNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tire.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tire.supplier.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().split('T')[0];
    const purchaseRecord: PurchaseRecord = {
      id: '',
      tireId: '',
      purchaseDate: today,
      supplier: formData.supplier,
      price: Number(formData.price),
      tireCondition: formData.tireCondition,
      receiver: formData.receiver,
    };

    addTire({
      tireNumber: formData.tireNumber,
      brand: formData.brand,
      size: formData.size,
      pattern: formData.pattern,
      originalMileage: Number(formData.originalMileage),
      status: 'PURCHASED',
      currentStage: 'purchase',
      purchaseDate: today,
      purchasePrice: Number(formData.price),
      supplier: formData.supplier,
      purchaseRecord,
    });

    setShowForm(false);
    setFormData({
      tireNumber: '',
      brand: '',
      size: '',
      pattern: '',
      originalMileage: '',
      supplier: '',
      price: '',
      tireCondition: '',
      receiver: '张建国',
    });
  };

  const purchasedTires = tires.filter((t) => t.status === 'PURCHASED');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">旧胎收购</h1>
          <p className="text-sm text-industrial-400 mt-1">
            管理旧胎收购登记，当前待检测 <span className="text-accent-orange font-medium">{purchasedTires.length}</span> 条
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-accent-orange hover:bg-accent-orange-hover text-white font-medium rounded transition-colors"
        >
          <Plus size={18} />
          收购登记
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-blue/20 rounded-lg">
              <Package size={20} className="text-accent-blue" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{tires.length}</p>
              <p className="text-xs text-industrial-400">总收购数</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-yellow/20 rounded-lg">
              <Clock size={20} className="text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{purchasedTires.length}</p>
              <p className="text-xs text-industrial-400">待检测</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-green/20 rounded-lg">
              <Truck size={20} className="text-accent-green" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">4</p>
              <p className="text-xs text-industrial-400">合作供应商</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-orange/20 rounded-lg">
              <DollarSign size={20} className="text-accent-orange" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                ¥{tires.reduce((sum, t) => sum + t.purchasePrice, 0)}
              </p>
              <p className="text-xs text-industrial-400">收购总额</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-industrial-700 rounded-lg border border-industrial-600">
        <div className="p-4 flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-industrial-400"
            />
            <input
              type="text"
              placeholder="搜索轮胎编号、品牌、供应商..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange transition-colors"
            />
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-industrial-600 hover:bg-industrial-500 border border-industrial-500 text-industrial-200 rounded transition-colors">
            <Filter size={18} />
            筛选
          </button>
        </div>

        {/* Table */}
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
                  原始里程
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  供应商
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  收购价
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  收购日期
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
                <tr
                  key={tire.id}
                  className="hover:bg-industrial-600/30 transition-colors"
                >
                  <td className="py-3 px-4">
                    <span className="font-mono text-sm text-white font-medium">
                      {tire.tireNumber}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-sm text-white">{tire.brand}</p>
                    <p className="text-xs text-industrial-400">
                      {tire.size} / {tire.pattern}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-sm text-industrial-300">
                    {tire.originalMileage.toLocaleString()} km
                  </td>
                  <td className="py-3 px-4 text-sm text-industrial-300">
                    {tire.supplier}
                  </td>
                  <td className="py-3 px-4 text-sm text-white font-medium">
                    ¥{tire.purchasePrice}
                  </td>
                  <td className="py-3 px-4 text-sm text-industrial-300">
                    {tire.purchaseDate}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={tire.status} />
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => setSelectedTire(tire)}
                      className="text-accent-orange hover:text-accent-orange-hover text-sm font-medium inline-flex items-center gap-1"
                    >
                      <Info size={14} />
                      详情
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTires.length === 0 && (
          <div className="p-12 text-center">
            <Package size={48} className="mx-auto text-industrial-500 mb-3" />
            <p className="text-industrial-400">暂无收购记录</p>
          </div>
        )}
      </div>

      {/* Add Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setShowForm(false)}
          />
          <div className="relative bg-industrial-700 rounded-lg border border-industrial-500 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-industrial-700 p-4 border-b border-industrial-600 flex items-center justify-between">
              <h3 className="font-semibold text-white">旧胎收购登记</h3>
              <button
                onClick={() => setShowForm(false)}
                className="p-1 hover:bg-industrial-600 rounded transition-colors"
              >
                <X size={20} className="text-industrial-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-1">
                    轮胎编号 <span className="text-accent-red">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.tireNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, tireNumber: e.target.value })
                    }
                    placeholder="如：LT-2024-0001"
                    className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-1">
                    品牌 <span className="text-accent-red">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.brand}
                    onChange={(e) =>
                      setFormData({ ...formData, brand: e.target.value })
                    }
                    placeholder="如：米其林"
                    className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-1">
                    规格 <span className="text-accent-red">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.size}
                    onChange={(e) =>
                      setFormData({ ...formData, size: e.target.value })
                    }
                    placeholder="如：11R22.5"
                    className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-1">
                    花纹
                  </label>
                  <input
                    type="text"
                    value={formData.pattern}
                    onChange={(e) =>
                      setFormData({ ...formData, pattern: e.target.value })
                    }
                    placeholder="如：X Line Energy"
                    className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-1">
                    原始里程(km)
                  </label>
                  <input
                    type="number"
                    value={formData.originalMileage}
                    onChange={(e) =>
                      setFormData({ ...formData, originalMileage: e.target.value })
                    }
                    placeholder="如：150000"
                    className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-industrial-300 mb-1">
                    收购价格(元) <span className="text-accent-red">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    placeholder="如：280"
                    className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-1">
                  供应商 <span className="text-accent-red">*</span>
                </label>
                <select
                  required
                  value={formData.supplier}
                  onChange={(e) =>
                    setFormData({ ...formData, supplier: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange"
                >
                  <option value="">请选择供应商</option>
                  <option value="鑫源物流">鑫源物流</option>
                  <option value="运通货运">运通货运</option>
                  <option value="旺达运输">旺达运输</option>
                  <option value="顺捷物流">顺捷物流</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-1">
                  胎体状况
                </label>
                <textarea
                  value={formData.tireCondition}
                  onChange={(e) =>
                    setFormData({ ...formData, tireCondition: e.target.value })
                  }
                  placeholder="描述胎体外观、磨损情况等"
                  rows={3}
                  className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-1">
                  验收人
                </label>
                <input
                  type="text"
                  value={formData.receiver}
                  onChange={(e) =>
                    setFormData({ ...formData, receiver: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange"
                />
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
                  确认登记
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedTire && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setSelectedTire(null)}
          />
          <div className="relative bg-industrial-700 rounded-lg border border-industrial-500 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-industrial-700 p-4 border-b border-industrial-600 flex items-center justify-between z-10">
              <div>
                <h3 className="font-semibold text-white">轮胎详情</h3>
                <p className="text-xs text-industrial-400 font-mono">
                  {selectedTire.tireNumber}
                </p>
              </div>
              <button
                onClick={() => setSelectedTire(null)}
                className="p-1 hover:bg-industrial-600 rounded transition-colors"
              >
                <X size={20} className="text-industrial-400" />
              </button>
            </div>

            <div className="p-4 space-y-6">
              {/* Process Stepper */}
              <div>
                <h4 className="text-sm font-medium text-industrial-300 mb-3">
                  生产进度
                </h4>
                <ProcessStepper currentStage={selectedTire.currentStage} />
              </div>

              {/* Basic Info */}
              <div>
                <h4 className="text-sm font-medium text-industrial-300 mb-3">
                  基本信息
                </h4>
                <div className="bg-industrial-600/50 rounded-lg p-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-industrial-400 mb-1">品牌</p>
                    <p className="text-sm text-white font-medium">
                      {selectedTire.brand}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-industrial-400 mb-1">规格</p>
                    <p className="text-sm text-white font-medium">
                      {selectedTire.size}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-industrial-400 mb-1">花纹</p>
                    <p className="text-sm text-white font-medium">
                      {selectedTire.pattern || '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-industrial-400 mb-1">原始里程</p>
                    <p className="text-sm text-white font-medium">
                      {selectedTire.originalMileage.toLocaleString()} km
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-industrial-400 mb-1">当前状态</p>
                    <StatusBadge status={selectedTire.status} />
                  </div>
                </div>
              </div>

              {/* Purchase Info */}
              {selectedTire.purchaseRecord && (
                <div>
                  <h4 className="text-sm font-medium text-industrial-300 mb-3">
                    收购信息
                  </h4>
                  <div className="bg-industrial-600/50 rounded-lg p-4 space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-industrial-400 mb-1">供应商</p>
                        <p className="text-sm text-white">
                          {selectedTire.purchaseRecord.supplier}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-industrial-400 mb-1">收购价格</p>
                        <p className="text-sm text-white font-medium">
                          ¥{selectedTire.purchaseRecord.price}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-industrial-400 mb-1">收购日期</p>
                        <p className="text-sm text-white">
                          {selectedTire.purchaseRecord.purchaseDate}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-industrial-400 mb-1">胎体状况</p>
                      <p className="text-sm text-white">
                        {selectedTire.purchaseRecord.tireCondition}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-industrial-400 mb-1">验收人</p>
                      <p className="text-sm text-white">
                        {selectedTire.purchaseRecord.receiver}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Action */}
              {selectedTire.status === 'PURCHASED' && (
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setSelectedTire(null);
                      navigate(`/inspection?tireId=${selectedTire?.id}`);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-accent-orange hover:bg-accent-orange-hover text-white font-medium rounded transition-colors"
                  >
                    前往检测
                    <ArrowRight size={18} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Clock({ size, className }: { size: number; className?: string }) {
  return <div style={{ width: size, height: size }} className={className} />;
}
