# 中国主要银行汇率与银行卡测算

基于 Next.js、tRPC 与 shadcn/ui 构建的移动端优先数据面板，展示：

- 各大银行指定日期、币种的购汇/结汇汇率（暂以可复现随机数模拟）
- 银行单页展示不同币种汇率明细
- 银行卡多步骤换汇测算（交易货币 → 卡组织结算货币 → 人民币），包含返现、转换费
- 卡组织汇率使用 Redis 缓存的随机模拟数据，可按需替换为真实卡组织接口

## 开发环境

```bash
pnpm install
pnpm dev
```

应用默认监听 <http://localhost:3000>。

## 环境变量

复制 `.env.example` 创建 `.env` 文件，并按需补充以下变量：

| 变量 | 说明 |
| --- | --- |
| `DATABASE_URL` | Prisma 数据库连接 |
| `REDIS_URL` | Redis 连接串，用于缓存卡组织汇率；未配置时退化为内存缓存 |

> 🛠️ 需要接入真实卡组织 API 时，可修改 `src/server/services/card-org.ts` 中的 `getCardOrgRate` 实现，并继续沿用缓存逻辑。

## 功能概览

- `src/server/services/bank-rates.ts`：针对指定银行/日期/币种生成可复制的随机汇率，后续可替换为真实数据源。
- `src/server/services/card-org.ts`：封装卡组织报价获取与 Redis 缓存逻辑，目前返回可复现的随机数据。
- `src/server/api/routers/rates.ts`：tRPC 路由，提供银行列表、币种列表、汇率数据与银行卡测算。
- `src/app/_components/exchange-dashboard.tsx`：使用 shadcn/ui 组件构建的主界面，包含两个 Tab（银行汇率、银行卡测算）。

## 后续扩展建议

1. 将银行汇率模拟数据替换为真实接口（如中国银行、招商银行官方开放平台），并写入 Redis 缓存。
2. 为不同卡组织实现专属 provider（例如 Mastercard Currency Converter API 需要 OAuth 签名）。
3. 增加历史曲线、汇率提醒等交互，或导出计算结果。
