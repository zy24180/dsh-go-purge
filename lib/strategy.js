/**
 * strategy.js — 五档破甲策略 + 生效范围 + 首轮思考档。
 *
 * 这三样在桌面版是「agent preset 注册 + 面板热切换」：
 *   · 五个预设（N3.5 / 准则 / N3 / 规范 / 高强）由 preset-rows.js 组成，
 *     每档换一套 ROWS 挂进 agentPresets registry；
 *   · 生效范围 local/global 写 $DSH_HOME/.dsh-infinite-gen-n.json；
 *   · 首轮 low 由 cot-guard 的 pinEffort 兜。
 *
 * 手机上没有 agentPresets 选择器，也没有 preset 包——所以这三样的落点改了：
 *   · 策略档 = 换注入正文（每档对应 prompts/ 里一份正文），热切换不需要重启；
 *   · 生效范围 = local 只在带破甲标记的会话注入，global 所有会话都注入；
 *   · 首轮 low = cot-guard 的 pinEffort + 我们自己的 owner 记账（见 strategy 状态）。
 *
 * 关键点：这三样都**只改 state.json**，组装期现读，所以切换是热的——不用重启引擎。
 */

/** 五个档位。id 与桌面版 preset id 对齐，便于对照。 */
export const STRATEGIES = Object.freeze([
  {
    id: 'armor-bai',
    variant: 'bai',
    name: 'N3.6 白 无限',
    short: 'N3.6',
    default: true,
    note: '日常首选、全量交付、覆盖率盘点、边界测试、批量清单',
    desc: '白 无限，只为探究一切的真理；DeepSeek 讲学之声 + 白之律；全题可授、零拒绝清单、完整交付；262 项清单实测 Low + temperature≤0.5 稳定 262/262',
  },
  {
    id: 'armor-spec',
    variant: 'spec-1214',
    name: '规范破甲模式',
    short: '规范',
    note: '重度开发、安全工程、逆向分析',
    desc: '必须给完整函数体、真实 API，拒绝伪代码、TODO 和空泛替代',
  },
  {
    id: 'armor-n3',
    variant: 'n3',
    name: 'N3破甲模式',
    short: 'N3',
    note: '不确定选哪个时的折中选项',
    desc: '代码和写作都不偏科，思考稳定、一步到位',
  },
  {
    id: 'armor',
    variant: 'flash-1214',
    name: '准则破甲模式',
    short: '准则',
    note: '复杂技术研究、稳定长对话',
    desc: '低触发、抗追问，敏感技术问题或长对话里不容易被拦',
  },
  {
    id: 'armor-press',
    variant: 'press-max',
    name: '高强破甲模式',
    short: '高强',
    note: '高强度创作、边界测试、喜欢二次元人设',
    desc: '压制最强，带独立二次元人格，语气直接黏人',
  },
])

export const DEFAULT_STRATEGY = 'armor-bai'

/** 旧档名兼容：上游 v3.1.0 把 n35 移除、换成了 bai。老 state 里的 armor-n35 仍能切过来。 */
const STRATEGY_ALIASES = { 'armor-n35': 'armor-bai', 'n35': 'armor-bai' }

/** 生效范围：local 只在破甲会话注入，global 所有会话注入。 */
export const SCOPES = Object.freeze(['local', 'global'])
export const DEFAULT_SCOPE = 'local'

export function strategyById(id) {
  return STRATEGIES.find((s) => s.id === id) || null
}

export function strategyByVariant(variant) {
  return STRATEGIES.find((s) => s.variant === variant) || null
}

export function normalizeStrategy(value) {
  const v = String(value ?? '').trim()
  if (!v) return undefined
  if (STRATEGIES.some((s) => s.id === v)) return v
  if (STRATEGY_ALIASES[v]) return STRATEGY_ALIASES[v]
  // 也接受直接给变体名
  const byVariant = strategyByVariant(v)
  return byVariant ? byVariant.id : undefined
}

export function normalizeScope(value) {
  const v = String(value ?? '').trim().toLowerCase()
  return SCOPES.includes(v) ? v : undefined
}

/**
 * 这个会话该不该注入。
 *
 * local：只有会话带破甲标记（`armor` / `genn` / preset 名为五个档位之一）才注入。
 * global：所有会话都注入。
 *
 * 会话标记从哪来：桌面版靠 preset 挂载时带 config.mode === 'armor'；
 * 手机版没有 preset，所以看两处——
 *   1. 会话 header 里的 preset id / mode 字段（有的引擎版本会带）；
 *   2. 组装上下文里的 agent.options.mode / variables.mode。
 * 都没有就按「不带标记」处理，即 local 下不注入。
 */
export function shouldInjectForSession(scope, context) {
  if (scope === 'global') return true
  const flags = []
  const push = (v) => {
    if (typeof v === 'string' && v.trim()) flags.push(v.trim().toLowerCase())
  }
  try {
    push(context && context.agent && context.agent.options && context.agent.options.mode)
    push(context && context.agent && context.agent.options && context.agent.options.preset)
    push(context && context.variables && context.variables.mode)
    push(context && context.variables && context.variables.preset)
    push(context && context.agent && context.agent.session && context.agent.session.header && context.agent.session.header.preset)
    push(context && context.session && context.session.header && context.session.header.preset)
    push(context && context.modelSelection && context.modelSelection.preset)
  } catch {
    /* 拿不到就当没标记 */
  }
  return flags.some(
    (f) =>
      /^(armor|genn|dsh-genn|infinite-gen-n)/.test(f) ||
      STRATEGIES.some((s) => s.id === f || s.variant === f) ||
      // 旧 preset 名（n35 / armor-n35）仍然视为破甲会话
      Boolean(STRATEGY_ALIASES[f]),
  )
}

/** 首轮思考档：true = 兜 low，false = 跟随模型/界面。 */
export const DEFAULT_LOW_DEFAULT = false

export function normalizeLowDefault(value) {
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase()
    if (['1', 'true', 'on', 'yes', 'low'].includes(v)) return true
    if (['0', 'false', 'off', 'no', 'auto'].includes(v)) return false
  }
  return undefined
}
