import { useState, useEffect } from 'react';
import { useTireStore } from '../store/tireStore';
import { StatusBadge } from '../components/StatusBadge';
import { ProcessStepper } from '../components/ProcessStepper';
import {
  Search,
  Flame,
  X,
  Play,
  Square,
  Thermometer,
  Gauge,
  Clock,
  Factory,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { Tire, VulcanizationRecord, CurvePoint } from '../types';

const tanks = [
  { id: '1号罐', status: 'running', capacity: 8 },
  { id: '2号罐', status: 'running', capacity: 6 },
  { id: '3号罐', status: 'idle', capacity: 10 },
];

function generateInitialCurve(): CurvePoint[] {
  const points: CurvePoint[] = [];
  for (let i = 0; i <= 10; i += 2) {
    points.push({ time: i, temperature: 25 + i * 3, pressure: 0.1 + i * 0.04 });
  }
  return points;
}

export default function Vulcanization() {
  const { tires, updateVulcanization } = useTireStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTire, setSelectedTire] = useState<Tire | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [activeTank, setActiveTank] = useState('1号罐');
  const [curveData, setCurveData] = useState<CurvePoint[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  const pendingTires = tires.filter((t) => t.status === 'TREAD_APPLIED');
  const vulcanizingTires = tires.filter((t) => t.status === 'VULCANIZING');
  const completedTires = tires.filter((t) => t.status === 'VULCANIZED');
  const allTires = [...pendingTires, ...vulcanizingTires, ...completedTires];

  const filteredTires = allTires.filter(
    (tire) =>
      tire.tireNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tire.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRunning && elapsedTime < 60) {
      interval = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
        setCurveData((prev) => {
          const lastPoint = prev[prev.length - 1];
          const newTime = lastPoint.time + 1;
          let newTemp = lastPoint.temperature;
          let newPressure = lastPoint.pressure;

          if (newTime < 20) {
            newTemp = Math.min(150, lastPoint.temperature + 4);
            newPressure = Math.min(2.5, lastPoint.pressure + 0.1);
          } else if (newTime < 40) {
            newTemp = 150 + (Math.random() - 0.5) * 2;
            newPressure = 2.5 + (Math.random() - 0.5) * 0.1;
          } else {
            newTemp = Math.max(30, lastPoint.temperature - 3);
            newPressure = Math.max(0.2, lastPoint.pressure - 0.08);
          }

          return [...prev, { time: newTime, temperature: Math.round(newTemp * 10) / 10, pressure: Math.round(newPressure * 100) / 100 }];
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isRunning, elapsedTime]);

  const handleStart = (tire: Tire) => {
    setSelectedTire(tire);
    setCurveData(generateInitialCurve());
    setIsRunning(false);
    setElapsedTime(10);
    setShowForm(true);
  };

  const toggleVulcanization = () => {
    setIsRunning(!isRunning);
  };

  const handleComplete = () => {
    if (!selectedTire) return;

    const record: VulcanizationRecord = {
      id: '',
      tireId: selectedTire.id,
      tankId: activeTank,
      startTime: new Date(Date.now() - elapsedTime * 60000).toLocaleString('zh-CN'),
      endTime: new Date().toLocaleString('zh-CN'),
      targetTemp: 150,
      targetPressure: 2.5,
      vulcCurveData: curveData,
      operator: '孙师傅',
      result: 'PASS',
    };

    updateVulcanization(selectedTire.id, record);
    setShowForm(false);
    setSelectedTire(null);
    setIsRunning(false);
  };

  const totalDuration = 60;
  const progress = Math.min(100, (elapsedTime / totalDuration) * 100);

  const currentTemp = curveData.length > 0 ? curveData[curveData.length - 1].temperature : 25;
  const currentPressure = curveData.length > 0 ? curveData[curveData.length - 1].pressure : 0.1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white">硫化定型</h1>
        <p className="text-sm text-industrial-400 mt-1">
          硫化罐温压控制、硫化时间管理与曲线监控
        </p>
      </div>

      {/* Tank Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tanks.map((tank) => (
          <div
            key={tank.id}
            className={`bg-industrial-700 rounded-lg p-4 border cursor-pointer transition-all ${
              activeTank === tank.id
                ? 'border-accent-orange'
                : 'border-industrial-600 hover:border-industrial-500'
            }`}
            onClick={() => setActiveTank(tank.id)}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Factory size={20} className="text-accent-blue" />
                <span className="font-medium text-white">{tank.id}</span>
              </div>
              <span
                className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded ${
                  tank.status === 'running'
                    ? 'bg-accent-green/20 text-accent-green'
                    : 'bg-industrial-500 text-industrial-300'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                    tank.status === 'running'
                      ? 'bg-accent-green animate-pulse'
                      : 'bg-industrial-400'
                  }`}
                />
                {tank.status === 'running' ? '运行中' : '空闲'}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-industrial-400">容量</span>
              <span className="text-white font-medium">{tank.capacity} 条</span>
            </div>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-yellow/20 rounded-lg">
              <Clock size={20} className="text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{pendingTires.length}</p>
              <p className="text-xs text-industrial-400">待硫化</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-orange/20 rounded-lg">
              <Flame size={20} className="text-accent-orange" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{vulcanizingTires.length}</p>
              <p className="text-xs text-industrial-400">硫化中</p>
            </div>
          </div>
        </div>
        <div className="bg-industrial-700 rounded-lg p-4 border border-industrial-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent-green/20 rounded-lg">
              <Square size={20} className="text-accent-green" />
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
              <Thermometer size={20} className="text-accent-blue" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">150°C</p>
              <p className="text-xs text-industrial-400">目标温度</p>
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
                  硫化罐
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  目标温度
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
                    {tire.vulcanizationRecord?.tankId || '-'}
                  </td>
                  <td className="py-3 px-4 text-sm text-industrial-300">
                    {tire.vulcanizationRecord
                      ? `${tire.vulcanizationRecord.targetTemp}°C`
                      : '-'}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={tire.status} />
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleStart(tire)}
                      className="text-accent-orange hover:text-accent-orange-hover text-sm font-medium inline-flex items-center gap-1"
                    >
                      <Flame size={14} />
                      {tire.vulcanizationRecord ? '查看' : '硫化'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTires.length === 0 && (
          <div className="p-12 text-center">
            <Flame size={48} className="mx-auto text-industrial-500 mb-3" />
            <p className="text-industrial-400">暂无待硫化轮胎</p>
          </div>
        )}
      </div>

      {/* Vulcanization Monitor Modal */}
      {showForm && selectedTire && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => {
              if (!isRunning) setShowForm(false);
            }}
          />
          <div className="relative bg-industrial-700 rounded-lg border border-industrial-500 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-industrial-700 p-4 border-b border-industrial-600 flex items-center justify-between z-10">
              <div>
                <h3 className="font-semibold text-white flex items-center gap-2">
                  <Flame size={20} className="text-accent-orange" />
                  硫化监控 - {activeTank}
                </h3>
                <p className="text-xs text-industrial-400 font-mono">
                  {selectedTire.tireNumber} - {selectedTire.brand} {selectedTire.size}
                </p>
              </div>
              {!isRunning && (
                <button
                  onClick={() => setShowForm(false)}
                  className="p-1 hover:bg-industrial-600 rounded transition-colors"
                >
                  <X size={20} className="text-industrial-400" />
                </button>
              )}
            </div>

            <div className="p-4 space-y-4">
              {/* Real-time Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-industrial-600/50 rounded-lg p-4 text-center">
                  <Thermometer size={24} className="mx-auto text-accent-orange mb-2" />
                  <p className="text-2xl font-display font-bold text-white">
                    {currentTemp.toFixed(1)}
                    <span className="text-sm font-normal text-industrial-400 ml-1">°C</span>
                  </p>
                  <p className="text-xs text-industrial-400 mt-1">当前温度</p>
                </div>
                <div className="bg-industrial-600/50 rounded-lg p-4 text-center">
                  <Gauge size={24} className="mx-auto text-accent-blue mb-2" />
                  <p className="text-2xl font-display font-bold text-white">
                    {currentPressure.toFixed(2)}
                    <span className="text-sm font-normal text-industrial-400 ml-1">MPa</span>
                  </p>
                  <p className="text-xs text-industrial-400 mt-1">当前压力</p>
                </div>
                <div className="bg-industrial-600/50 rounded-lg p-4 text-center">
                  <Clock size={24} className="mx-auto text-accent-green mb-2" />
                  <p className="text-2xl font-display font-bold text-white">
                    {elapsedTime}
                    <span className="text-sm font-normal text-industrial-400 ml-1">min</span>
                  </p>
                  <p className="text-xs text-industrial-400 mt-1">已用时间</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-industrial-300">硫化进度</span>
                  <span className="text-sm text-white font-medium">
                    {progress.toFixed(0)}%
                  </span>
                </div>
                <div className="h-3 bg-industrial-500 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-accent-orange via-accent-yellow to-accent-green transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1 text-xs text-industrial-500">
                  <span>0 min</span>
                  <span>30 min (保温)</span>
                  <span>60 min</span>
                </div>
              </div>

              {/* Chart */}
              <div className="bg-industrial-600/30 rounded-lg p-4">
                <h4 className="text-sm font-medium text-industrial-300 mb-3">
                  温压曲线
                </h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={curveData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#3d444c" />
                      <XAxis
                        dataKey="time"
                        stroke="#5a636e"
                        fontSize={12}
                        label={{ value: '时间 (min)', position: 'insideBottom', offset: -5, fill: '#8b95a1', fontSize: 11 }}
                      />
                      <YAxis
                        yAxisId="left"
                        stroke="#ff6b35"
                        fontSize={12}
                        domain={[0, 180]}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        stroke="#3d5a80"
                        fontSize={12}
                        domain={[0, 3]}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e2228',
                          border: '1px solid #3d444c',
                          borderRadius: '4px',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                        formatter={(value: number, name: string) => [
                          name === 'temperature' ? `${value}°C` : `${value} MPa`,
                          name === 'temperature' ? '温度' : '压力',
                        ]}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: '12px' }}
                        formatter={(value) => (value === 'temperature' ? '温度 (°C)' : '压力 (MPa)')}
                      />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="temperature"
                        stroke="#ff6b35"
                        strokeWidth={2}
                        dot={false}
                        name="temperature"
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="pressure"
                        stroke="#3d5a80"
                        strokeWidth={2}
                        dot={false}
                        name="pressure"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Target Params */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-industrial-400 mb-1">目标温度</p>
                  <p className="text-sm text-white">150 °C</p>
                </div>
                <div>
                  <p className="text-xs text-industrial-400 mb-1">目标压力</p>
                  <p className="text-sm text-white">2.5 MPa</p>
                </div>
              </div>

              {/* Process Progress */}
              <div className="pt-2">
                <h4 className="text-sm font-medium text-industrial-300 mb-3">
                  生产进度
                </h4>
                <ProcessStepper currentStage={selectedTire.currentStage} />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                {elapsedTime < 60 ? (
                  <button
                    onClick={toggleVulcanization}
                    className={`flex-1 px-4 py-2.5 font-medium rounded transition-colors flex items-center justify-center gap-2 ${
                      isRunning
                        ? 'bg-accent-red hover:bg-accent-red/80 text-white'
                        : 'bg-accent-orange hover:bg-accent-orange-hover text-white'
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <Square size={18} />
                        暂停硫化
                      </>
                    ) : (
                      <>
                        <Play size={18} />
                        开始硫化
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleComplete}
                    className="flex-1 px-4 py-2.5 bg-accent-green hover:bg-accent-green/80 text-white font-medium rounded transition-colors flex items-center justify-center gap-2"
                  >
                    <Flame size={18} />
                    完成硫化
                  </button>
                )}
                {!isRunning && elapsedTime < 60 && (
                  <button
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2.5 bg-industrial-600 hover:bg-industrial-500 border border-industrial-500 text-white rounded transition-colors"
                  >
                    取消
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
