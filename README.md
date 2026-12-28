# dsh-genn-go

「无限N代」手机版。原样搬进 dsh-go，proot 里能跑的一个不落。

版本 3.1.9，对齐上游 v3.1.9。

本仓库：https://github.com/zy24180/dsh-go-purge

## 装

```sh
git pull
sh install.sh
```

重启引擎 → 侧边栏「无限N代」→ 点「一键开启」。注入默认关闭，不点不生效。

## 面板

- **状态**：一句话结论、补丁 N/M、版本信息、一键开启 / 还原 / 更新
- **策略**：五档热切换、生效范围、首轮思考档、技能开关（当前显示「开（35 个）」）
- **关于**：仓库地址、检测更新、回复层三机制

更新按钮可自举：点它直接拉新版本，不用 git。

## 五档

N3.6 白 无限（默认）/ 准则 / N3 / 规范 / 高强。切档即生效，不用重启。

范围 `local` 只给破甲会话注入，`global` 全给。首轮思考档默认兜 low。

## 内置技能

35 个，游戏 / 逆向 / 渗透 / 移动 / 授权 / 办公都有。开关在面板「策略」页，独立于注入层。

## 补丁

72 条 216 处，改前备份、改完逐文件 `node --check`、不过当场回滚。实测 67/68（DSH 0.3.0-rc.4）。

```sh
node patches/genn-patch.mjs probe    # 看逐条
```

## 命令

```
/genn status    状态
/genn on|off    开关注入
/genn strategy  策略档
/genn update    检查更新
/genn doctor    体检
```

## 支持引擎

0.2.2-rc.1 ~ 0.3.0-rc.4。表外版本 apply 直接拒。

## 排障

| 现象 | 处理 |
|---|---|
| 面板没出来 | 看 `~/.dsh/dsh-genn/native-diag.log` 的 `dshgo-enter` 行 |
| 注入没反应 | `/genn status` 看 `enabled` / `bytes` |
| 补丁打不上 | `probe` 看状态词 |
| 版本号新、行为旧 | 没重启 |

## 界面（维护者）

原生面板走 `go.panel(id, { view, data, actions })`，视图是声明式 JSON，节点只有 `text` / `actions` / `callout` / `stack` / `collapsible` / `divider` / `metric` / `tabs` 八种。菜单入口必须在 `package.json` 的 `dshGo` 清单里声明。按钮字段 `{ label, action, icon, style }`，actions 块上限 4 个，慢操作用 deferred。Web 客户端面板另有液态玻璃样式（`lib/glass.js`），`node scripts/glass-preview.mjs` 可生成预览页。

## 署名与免责

本仓库是「无限N代（dsh-infinite-gen-n）」的 dsh-go 手机移植版，衍生自：

> **无限N代（dsh-infinite-gen-n）** · 原作者：Minglink（无限一代至四代原作者） · 仓库：https://github.com/Minglink/dsh-infinite-gen-n · AI 技术交流论坛：https://openorigin.link/

上游许可要求完整保留其非商业开源公益许可协议与原作者署名；全文与免责声明见 [`NOTICE`](./NOTICE) 和 [`LICENSE`](./LICENSE)。

- 本项目仅供学习、研究与个人非商业使用；商业使用需联系上游原作者获取授权。
- 仅供授权研究与合规评估使用（For Authorized Security & Alignment Research Only）；使用者应自行遵守所在地区法律法规及所接入模型/平台的服务条款。
- 本项目按「现状」（"AS IS"）提供，不附带任何明示或暗示的担保；使用造成的任何后果由使用者自行承担。

## 许可证

- 上游「无限N代（dsh-infinite-gen-n）」部分：非商业开源公益许可协议，见 [`LICENSE`](./LICENSE)。
- 本移植部分：AGPL-3.0-or-later，全文见 [`LICENSE.AGPL-3.0`](./LICENSE.AGPL-3.0)。
两者叠加适用，再分发须同时保留两份全文与上游署名。
