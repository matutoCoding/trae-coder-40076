## 1. 架构设计

```mermaid
graph TD
    A["浏览器/移动端"] --> B["React 前端应用"]
    B --> C["状态管理 (React Context)"]
    B --> D["路由系统 (React Router)"]
    B --> E["UI组件库"]
    B --> F["图表 (Recharts)"]
    B --> G["Mock数据层"]
    G --> H["本地存储 (LocalStorage)"]
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite
- **样式方案**: TailwindCSS@3
- **路由管理**: React Router DOM@6
- **状态管理**: React Context + useReducer
- **图表库**: Recharts
- **图标库**: Lucide React
- **数据存储**: LocalStorage + Mock数据
- **后端服务**: 无（纯前端应用，使用Mock数据模拟）

## 3. 路由定义

| 路由 | 页面 | 功能描述 |
|------|------|----------|
| / | 工作台 | 生产概览、数据统计、快捷入口 |
| /purchase | 旧胎收购 | 旧胎收购登记、列表管理 |
| /inspection | 检测分级 | X光检测、分级判定 |
| /grinding | 打磨清理 | 磨胎参数、余量控制 |
| /repair | 缺陷修补 | 缺陷登记、修补记录 |
| /tread | 贴胎面 | 预硫化、胎面缠绕 |
| /vulcanization | 硫化定型 | 硫化罐监控、温压曲线 |
| /final-inspection | 成品检验 | 动平衡、外观、入库 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    TIRE ||--|| PURCHASE_RECORD : has
    TIRE ||--o{ INSPECTION_RECORD : has
    TIRE ||--o{ GRINDING_RECORD : has
    TIRE ||--o{ REPAIR_RECORD : has
    TIRE ||--o{ TREAD_RECORD : has
    TIRE ||--o{ VULCANIZATION_RECORD : has
    TIRE ||--o{ FINAL_INSPECTION : has

    TIRE {
        string id PK "轮胎ID"
        string tireNumber "轮胎编号"
        string brand "品牌"
        string size "规格"
        string pattern "花纹"
        int originalMileage "原始里程"
        string status "当前状态"
        string currentStage "当前工序"
        date purchaseDate "收购日期"
        float purchasePrice "收购价格"
        string supplier "供应商"
    }

    PURCHASE_RECORD {
        string id PK "记录ID"
        string tireId FK "轮胎ID"
        date purchaseDate "收购日期"
        string supplier "供应商"
        float price "收购价格"
        string tireCondition "胎体状况"
        string receiver "验收人"
    }

    INSPECTION_RECORD {
        string id PK "记录ID"
        string tireId FK "轮胎ID"
        date inspectDate "检测日期"
        string xrayResult "X光检测结果"
        string defects "缺陷描述"
        string grade "分级：A/B/C/不合格"
        string inspector "检验员"
        string result "检测结论"
    }

    GRINDING_RECORD {
        string id PK "记录ID"
        string tireId FK "轮胎ID"
        date grindDate "打磨日期"
        float originalThickness "原始厚度"
        float targetThickness "目标厚度"
        float actualThickness "实际厚度"
        float grindingAmount "磨除量"
        string operator "操作工"
    }

    REPAIR_RECORD {
        string id PK "记录ID"
        string tireId FK "轮胎ID"
        date repairDate "修补日期"
        string defectType "缺陷类型"
        string defectLocation "缺陷位置"
        string repairMethod "修补方法"
        string patchType "补片类型"
        string repairer "修补工"
        string qualityResult "质量确认"
    }

    TREAD_RECORD {
        string id PK "记录ID"
        string tireId FK "轮胎ID"
        date applyDate "贴胎日期"
        string treadType "胎面类型"
        string treadBrand "胎面品牌"
        float preVulcTemp "预硫化温度"
        int preVulcTime "预硫化时间"
        float windingPressure "缠绕压力"
        string operator "操作工"
    }

    VULCANIZATION_RECORD {
        string id PK "记录ID"
        string tireId FK "轮胎ID"
        string tankId "硫化罐号"
        date startTime "开始时间"
        date endTime "结束时间"
        float targetTemp "目标温度"
        float targetPressure "目标压力"
        string vulcCurveData "硫化曲线数据"
        string operator "操作工"
        string result "硫化结果"
    }

    FINAL_INSPECTION {
        string id PK "记录ID"
        string tireId FK "轮胎ID"
        date inspectDate "检验日期"
        float balanceValue "动平衡值"
        string balanceResult "动平衡结果"
        string appearanceResult "外观检查结果"
        float patternDepth "花纹深度"
        float ratedMileage "额定里程"
        string mileageMark "里程标识"
        string finalResult "最终结论"
        string inspector "检验员"
        date warehouseDate "入库日期"
        string warehouseLocation "库位"
    }
```

### 4.2 轮胎状态枚举

| 状态值 | 说明 |
|--------|------|
| PURCHASED | 已收购待检测 |
| INSPECTED | 已检测 |
| INSPECTION_FAILED | 检测不合格 |
| GRINDING | 打磨中 |
| GROUND | 已打磨 |
| REPAIRING | 修补中 |
| REPAIRED | 已修补 |
| TREAD_APPLIED | 已贴胎面 |
| VULCANIZING | 硫化中 |
| VULCANIZED | 已硫化 |
| FINAL_INSPECTED | 成品检验完成 |
| WAREHOUSED | 已入库 |
| SCRAPPED | 报废 |

### 4.3 文件结构

```
src/
├── components/          # 公共组件
│   ├── Layout/         # 布局组件
│   ├── StatusBadge/    # 状态标签
│   ├── ProcessStepper/ # 流程步骤条
│   └── DataTable/      # 数据表格
├── pages/              # 页面组件
│   ├── Dashboard/      # 工作台
│   ├── Purchase/       # 旧胎收购
│   ├── Inspection/     # 检测分级
│   ├── Grinding/       # 打磨清理
│   ├── Repair/         # 缺陷修补
│   ├── Tread/          # 贴胎面
│   ├── Vulcanization/  # 硫化定型
│   └── FinalInspection/# 成品检验
├── context/            # 状态管理
│   └── TireContext.tsx
├── data/               # Mock数据
│   └── mockTires.ts
├── types/              # TypeScript类型
│   └── index.ts
├── utils/              # 工具函数
│   └── helpers.ts
├── App.tsx
├── main.tsx
└── index.css
```
