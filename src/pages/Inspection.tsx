import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTireStore } from '../store/tireStore';
import { StatusBadge } from '../components/StatusBadge';
import { ProcessStepper } from '../components/ProcessStepper';
import { gradeLabels, gradeColors } from '../utils/helpers';
import {
  Search,
  Scan,
  X,
  Check,
  XCircle,
  Zap,
  FileText,
  Eye,
} from 'lucide-react';
import type { Tire, InspectionRecord, TireGrade } from '../types';

export default function Inspection() {
  const location = useLocation();
  const navigate = useNavigate();
  const { tires, updateInspection, getTireById } = useTireStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTire, setSelectedTire] = useState<Tire | null>(null);
  const [showInspectForm, setShowInspectForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
  const [inspectForm, setInspectForm] = useState({
    xrayResult: '',
    defects: '',
    grade: 'A' as TireGrade,
    result: 'PASS' as 'PASS' | 'FAIL',
    inspector: '李明华',
  });

  const pendingTires = tires.filter(
    (t) => t.status === 'PURCHASED' || t.status === 'INSPECTION_FAILED'
  );
  const completedTires = tires.filter(
    (t) => t.inspectionRecord && t.status !== 'PURCHASED' && t.status !== 'INSPECTION_FAILED'
  );

  const displayTires = activeTab === 'pending' ? pendingTires : completedTires;

  const filteredTires = displayTires.filter(
    (tire) =>
      tire.tireNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tire.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tireId = params.get('tireId');
    if (tireId) {
      const tire = getTireById(tireId);
      if (tire) {
        handleInspect(tire);
        navigate('/inspection', { replace: true });
      }
    }
  }, [location.search]);

  const handleInspect = (tire: Tire) => {
    setSelectedTire(tire);
    if (tire.inspectionRecord) {
      setInspectForm({
        xrayResult: tire.inspectionRecord.xrayResult,
        defects: tire.inspectionRecord.defects,
        grade: tire.inspectionRecord.grade,
        result: tire.inspectionRecord.result,
        inspector: tire.inspectionRecord.inspector,
      });
    } else {
      setInspectForm({
        xrayResult: '',
        defects: '',
        grade: 'A',
        result: 'PASS',
        inspector: '李明华',
      });
    }
    setShowInspectForm(true);
  };

  const handleSubmitInspect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTire) return;

    const record: InspectionRecord = {
      id: '',
      tireId: selectedTire.id,
      inspectDate: new Date().toISOString().split('T')[0],
      xrayResult: inspectForm.xrayResult,
      defects: inspectForm.defects,
      grade: inspectForm.grade,
      inspector: inspectForm.inspector,
      result: inspectForm.result,
    };

    updateInspection(selectedTire.id, record);
    setShowInspectForm(false);
    setSelectedTire(null);
  };

  const pendingCount = pendingTires.length;
  const passCount = completedTires.filter((t) => t.inspectionRecord?.result === 'PASS').length;
  const failCount = completedTires.filter((t) => t.inspectionRecord?.result === 'FAIL').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">检测分级</h1>
        <p className="text-sm text-industrial-400 mt-1">
          胎体X光检测、缺陷识别与质量分级判定
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-yellow/20 rounded-lg">
              <Zap size={20} className="text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{pendingCount}</p>
              <p className="text-xs text-industrial-400">待检测</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-green/20 rounded-lg">
              <Check size={20} className="text-accent-green" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{passCount}</p>
              <p className="text-xs text-industrial-400">检测合格</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-red/20 rounded-lg">
              <XCircle size={20} className="text-accent-red" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{failCount}</p>
              <p className="text-xs text-industrial-400">检测不合格</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-blue/20 rounded-lg">
              <FileText size={20} className="text-accent-blue" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{completedTires.length}</p>
              <p className="text-xs text-industrial-400">总检测数</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-industrial-700 rounded-lg border border-industrial-600">
        <div className="p-4 border-b border-industrial-600">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex gap-1 bg-industrial-600 p-1 rounded w-fit">
              <button
                onClick={() => setActiveTab('pending')}
                className={`px-4 py-1.5 text-sm font-medium rounded transition-colors flex items-center gap-2 ${
                  activeTab === 'pending'
                    ? 'bg-accent-orange text-white'
                    : 'text-industrial-300 hover:text-white'
                }`}
              >
                待检测
                <span
                  className={`px-1.5 py-0.5 text-xs rounded ${
                    activeTab === 'pending'
                      ? 'bg-white/20 text-white'
                      : 'bg-industrial-500 text-industrial-300'
                  }`}
                >
                  {pendingCount}
                </span>
              </button>
              <button
                onClick={() => setActiveTab('completed')}
                className={`px-4 py-1.5 text-sm font-medium rounded transition-colors flex items-center gap-2 ${
                  activeTab === 'completed'
                    ? 'bg-accent-orange text-white'
                    : 'text-industrial-300 hover:text-white'
                }`}
              >
                已检测
                <span
                  className={`px-1.5 py-0.5 text-xs rounded ${
                    activeTab === 'completed'
                      ? 'bg-white/20 text-white'
                      : 'bg-industrial-500 text-industrial-300'
                  }`}
                >
                  {completedTires.length}
                </span>
              </button>
            </div>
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
                  供应商
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  分级
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  检测日期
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
                    {tire.supplier}
                  </td>
                  <td className="py-3 px-4">
                    {tire.inspectionRecord ? (
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded ${
                          gradeColors[tire.inspectionRecord.grade]
                        }`}
                      >
                        {gradeLabels[tire.inspectionRecord.grade]}
                      </span>
                    ) : (
                      <span className="text-xs text-industrial-500">未分级</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-sm text-industrial-300">
                    {tire.inspectionRecord?.inspectDate || '-'}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={tire.status} />
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleInspect(tire)}
                      className="text-accent-orange hover:text-accent-orange-hover text-sm font-medium inline-flex items-center gap-1"
                    >
                      {tire.inspectionRecord ? (
                        <>
                          <Eye size={14} />
                          查看/重检
                        </>
                      ) : (
                        <>
                          <Scan size={14} />
                          检测
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTires.length === 0 && (
          <div className="p-12 text-center">
            <Scan size={48} className="mx-auto text-industrial-500 mb-3" />
            <p className="text-industrial-400">
              {activeTab === 'pending' ? '暂无待检测轮胎' : '暂无检测记录'}
            </p>
          </div>
        )}
      </div>

      {showInspectForm && selectedTire && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setShowInspectForm(false)}
          />
          <div className="relative bg-industrial-700 rounded-lg border border-industrial-500 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-industrial-700 p-4 border-b border-industrial-600 flex items-center justify-between z-10">
              <div>
                <h3 className="font-semibold text-white">X光检测与分级</h3>
                <p className="text-xs text-industrial-400 font-mono">
                  {selectedTire.tireNumber} - {selectedTire.brand} {selectedTire.size}
                </p>
              </div>
              <button
                onClick={() => setShowInspectForm(false)}
                className="p-1 hover:bg-industrial-600 rounded transition-colors"
              >
                <X size={20} className="text-industrial-400" />
              </button>
            </div>

            <div className="p-4 border-b border-industrial-600">
              <div className="bg-industrial-900 rounded-lg p-6 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-32 h-32 mx-auto mb-3 rounded-full border-2 border-accent-blue/30 flex items-center justify-center bg-accent-blue/5">
                    <Scan size={48} className="text-accent-blue" />
                  </div>
                  <p className="text-sm text-industrial-300">X光检测影像</p>
                  <p className="text-xs text-industrial-500 mt-1">
                    连接设备后实时显示
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitInspect} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-1">
                  X光检测结果
                </label>
                <textarea
                  value={inspectForm.xrayResult}
                  onChange={(e) =>
                    setInspectForm({ ...inspectForm, xrayResult: e.target.value })
                  }
                  placeholder="描述胎体钢丝、带束层等内部结构情况"
                  rows={3}
                  className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-1">
                  缺陷描述
                </label>
                <textarea
                  value={inspectForm.defects}
                  onChange={(e) =>
                    setInspectForm({ ...inspectForm, defects: e.target.value })
                  }
                  placeholder="如：钉孔位置、裂纹长度、钢丝断裂情况等"
                  rows={2}
                  className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white placeholder-industrial-400 focus:outline-none focus:border-accent-orange resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-2">
                  质量分级
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['A', 'B', 'C', 'FAILED'] as TireGrade[]).map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => {
                        setInspectForm({
                          ...inspectForm,
                          grade,
                          result: grade === 'FAILED' ? 'FAIL' : 'PASS',
                        });
                      }}
                      className={`py-2 rounded text-sm font-medium transition-colors border ${
                        inspectForm.grade === grade
                          ? gradeColors[grade] + ' border-transparent'
                          : 'bg-industrial-600 text-industrial-300 border-industrial-500 hover:border-industrial-400'
                      }`}
                    >
                      {gradeLabels[grade]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-2">
                  检测结论
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setInspectForm({ ...inspectForm, result: 'PASS' })}
                    className={`flex-1 py-2 rounded text-sm font-medium transition-colors border flex items-center justify-center gap-2 ${
                      inspectForm.result === 'PASS'
                        ? 'bg-accent-green/20 text-accent-green border-accent-green/30'
                        : 'bg-industrial-600 text-industrial-300 border-industrial-500'
                    }`}
                  >
                    <Check size={16} />
                    合格
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectForm({ ...inspectForm, result: 'FAIL' })}
                    className={`flex-1 py-2 rounded text-sm font-medium transition-colors border flex items-center justify-center gap-2 ${
                      inspectForm.result === 'FAIL'
                        ? 'bg-accent-red/20 text-accent-red border-accent-red/30'
                        : 'bg-industrial-600 text-industrial-300 border-industrial-500'
                    }`}
                  >
                    <XCircle size={16} />
                    不合格
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-industrial-300 mb-1">
                  检验员
                </label>
                <input
                  type="text"
                  value={inspectForm.inspector}
                  onChange={(e) =>
                    setInspectForm({ ...inspectForm, inspector: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-industrial-600 border border-industrial-500 rounded text-white focus:outline-none focus:border-accent-orange"
                />
              </div>

              <div className="pt-2">
                <h4 className="text-sm font-medium text-industrial-300 mb-3">
                  生产进度
                </h4>
                <ProcessStepper currentStage={selectedTire.currentStage} />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInspectForm(false)}
                  className="flex-1 px-4 py-2 bg-industrial-600 hover:bg-industrial-500 border border-industrial-500 text-white rounded transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-accent-orange hover:bg-accent-orange-hover text-white font-medium rounded transition-colors"
                >
                  确认检测
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
