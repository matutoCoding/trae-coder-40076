import { useTireStore } from '../store/tireStore';
import {
  Package,
  TrendingUp,
  Factory,
  CheckCircle,
  Clock,
  Percent,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const quickActions = [
  { path: '/purchase', label: '旧胎收购', icon: Package, color: 'bg-accent-blue' },
  { path: '/inspection', label: 'X光检测', icon: Zap, color: 'bg-accent-yellow' },
  { path: '/vulcanization', label: '硫化监控', icon: Factory, color: 'bg-accent-orange' },
  { path: '/final-inspection', label: '成品入库', icon: CheckCircle, color: 'bg-accent-green' },
];

const recentStages = [
  { key: 'PURCHASED', label: '待检测', color: 'text-accent-blue' },
  { key: 'INSPECTED', label: '待打磨', color: 'text-accent-yellow' },
  { key: 'GROUND', label: '待修补', color: 'text-accent-yellow' },
  { key: 'REPAIRED', label: '待贴面', color: 'text-accent-yellow' },
  { key: 'TREAD_APPLIED', label: '待硫化', color: 'text-accent-orange' },
  { key: 'VULCANIZED', label: '待检验', color: 'text-accent-green' },
];

export default function Dashboard() {
  const { tires, getDashboardStats } = useTireStore();
  const stats = getDashboardStats();

  const statCards = [
    {
      label: '在制轮胎',
      value: stats.inProduction,
      icon: Factory,
      color: 'from-accent-blue to-accent-blue/60',
      bgColor: 'bg-accent-blue/10',
    },
    {
      label: '今日收购',
      value: stats.todayPurchased,
      icon: Package,
      color: 'from-accent-yellow to-accent-yellow/60',
      bgColor: 'bg-accent-yellow/10',
    },
    {
      label: '今日完成',
      value: stats.todayFinished,
      icon: CheckCircle,
      color: 'from-accent-green to-accent-green/60',
      bgColor: 'bg-accent-green/10',
    },
    {
      label: '合格率',
      value: `${stats.passRate}%`,
      icon: Percent,
      color: 'from-accent-orange to-accent-orange/60',
      bgColor: 'bg-accent-orange/10',
    },
  ];

  const stageCounts = recentStages.map((stage) => ({
    ...stage,
    count: tires.filter((t) => t.status === stage.key).length,
  }));

  const recentTires = [...tires]
    .sort((a, b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-industrial-700 to-industrial-600 rounded-lg p-6 border border-industrial-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold text-white mb-1">
              欢迎使用轮胎翻新管理系统
            </h1>
            <p className="text-industrial-300">
              实时监控生产进度，全流程追溯质量数据
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-industrial-300">
            <Clock size={16} />
            <span>平均周期：{stats.avgCycleTime} 天/条</span>
            <TrendingUp size={16} className="text-accent-green ml-4" />
            <span className="text-accent-green">效率提升 12%</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-industrial-700 rounded-lg p-4 border border-industrial-600 hover:border-industrial-500 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2.5 rounded-lg ${card.bgColor}`}>
                  <Icon size={20} className="text-white" />
                </div>
                <span className="text-xs text-industrial-400">实时</span>
              </div>
              <p className="text-2xl font-display font-bold text-white mb-1">
                {card.value}
              </p>
              <p className="text-sm text-industrial-400">{card.label}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions & Stage Summary */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="bg-industrial-700 rounded-lg border border-industrial-600">
          <div className="p-4 border-b border-industrial-600">
            <h3 className="font-semibold text-white">快捷操作</h3>
          </div>
          <div className="p-4 grid grid-cols-2 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.path}
                  to={action.path}
                  className="flex items-center gap-3 p-4 bg-industrial-600 rounded-lg hover:bg-industrial-500 transition-colors group"
                >
                  <div className={`p-2.5 rounded-lg ${action.color}`}>
                    <Icon size={20} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-white text-sm">{action.label}</p>
                    <p className="text-xs text-industrial-400">点击进入</p>
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-industrial-400 group-hover:text-white transition-colors"
                  />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Stage Summary */}
        <div className="bg-industrial-700 rounded-lg border border-industrial-600">
          <div className="p-4 border-b border-industrial-600">
            <h3 className="font-semibold text-white">工序状态分布</h3>
          </div>
          <div className="p-4">
            <div className="space-y-3">
              {stageCounts.map((stage) => (
                <div key={stage.key} className="flex items-center gap-3">
                  <span className={`text-sm font-medium w-20 ${stage.color}`}>
                    {stage.label}
                  </span>
                  <div className="flex-1 h-6 bg-industrial-600 rounded overflow-hidden">
                    <div
                      className={`h-full ${stage.color.replace('text-', 'bg-')} transition-all duration-500`}
                      style={{
                        width: `${tires.length > 0 ? (stage.count / tires.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-mono text-white w-8 text-right">
                    {stage.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Tires */}
      <div className="bg-industrial-700 rounded-lg border border-industrial-600">
        <div className="p-4 border-b border-industrial-600 flex items-center justify-between">
          <h3 className="font-semibold text-white">最近收购</h3>
          <Link
            to="/purchase"
            className="text-sm text-accent-orange hover:text-accent-orange-hover flex items-center gap-1"
          >
            查看全部 <ArrowRight size={14} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-industrial-600">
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
                  收购日期
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-industrial-400 uppercase tracking-wider">
                  状态
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-industrial-600">
              {recentTires.map((tire) => (
                <tr key={tire.id} className="hover:bg-industrial-600/50 transition-colors">
                  <td className="py-3 px-4">
                    <span className="font-mono text-sm text-white">{tire.tireNumber}</span>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-sm text-white">{tire.brand}</p>
                    <p className="text-xs text-industrial-400">{tire.size}</p>
                  </td>
                  <td className="py-3 px-4 text-sm text-industrial-300">
                    {tire.supplier}
                  </td>
                  <td className="py-3 px-4 text-sm text-industrial-300">
                    {tire.purchaseDate}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded ${
                        tire.status === 'WAREHOUSED'
                          ? 'bg-accent-green/20 text-accent-green'
                          : tire.status === 'SCRAPPED' || tire.status === 'INSPECTION_FAILED'
                          ? 'bg-accent-red/20 text-accent-red'
                          : 'bg-accent-yellow/20 text-accent-yellow'
                      }`}
                    >
                      {
                        tire.status === 'PURCHASED' ? '已收购' :
                        tire.status === 'INSPECTED' ? '已检测' :
                        tire.status === 'INSPECTION_FAILED' ? '检测不合格' :
                        tire.status === 'GRINDING' ? '打磨中' :
                        tire.status === 'GROUND' ? '已打磨' :
                        tire.status === 'REPAIRING' ? '修补中' :
                        tire.status === 'REPAIRED' ? '已修补' :
                        tire.status === 'TREAD_APPLIED' ? '已贴面' :
                        tire.status === 'VULCANIZING' ? '硫化中' :
                        tire.status === 'VULCANIZED' ? '已硫化' :
                        tire.status === 'FINAL_INSPECTED' ? '检验完成' :
                        tire.status === 'WAREHOUSED' ? '已入库' :
                        tire.status === 'SCRAPPED' ? '报废' : ''
                      }
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
