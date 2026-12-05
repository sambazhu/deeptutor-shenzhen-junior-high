'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Compass,
  Target,
  BookOpen,
  Sparkles,
  HelpCircle,
  X,
  ArrowRight,
} from 'lucide-react'
import { apiFetch, apiUrl } from '@/lib/api'

interface StudentWelcomeGuideProps {
  onPick: (prompt: string, kbs?: string[]) => void
  disabled?: boolean
}

interface KbListEntry {
  name?: string
  statistics?: {
    raw_documents?: number
  }
  metadata?: {
    last_indexed_count?: number
  }
}

export default function StudentWelcomeGuide({ onPick, disabled }: StudentWelcomeGuideProps) {
  const router = useRouter()
  const [showHelpModal, setShowHelpModal] = useState(false)
  const [wrongCount, setWrongCount] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    async function loadWrongbookCount() {
      try {
        const res = await apiFetch(apiUrl('/api/knowledge-bases/list'), { cache: 'no-store' })
        if (!res.ok) return
        const payload = await res.json()
        const list: KbListEntry[] = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.knowledge_bases)
            ? payload.knowledge_bases
            : []
        const wb = list.find((item) => item?.name === 'qiuyu-wrongbook')
        if (!wb) return
        const rawDocs = wb.statistics?.raw_documents ?? wb.metadata?.last_indexed_count
        if (typeof rawDocs === 'number' && !cancelled) {
          setWrongCount(Math.max(0, rawDocs - 1))
        }
      } catch {
        // Non-fatal: keep fallback text when offline or unready
      }
    }
    void loadWrongbookCount()
    return () => {
      cancelled = true
    }
  }, [])

  const wrongbookBadge = wrongCount !== null ? `已同步 ${wrongCount} 题` : '已同步错题库'
  const wrongbookSubtitle =
    wrongCount !== null
      ? `微信台账已同步 · 包含 ${wrongCount} 道错题库与深圳初一上册教材。点击下方卡片即可开始：`
      : '微信台账已同步 · 包含个人错题库与深圳初一上册教材。点击下方卡片即可开始：'

  const scenarios = [
    {
      id: 'wrongbook',
      title: '错题攻坚与变式',
      badge: wrongbookBadge,
      desc: '调取微信台账最新错题，针对薄弱点出同类型初一变式题巩固',
      icon: Target,
      color: 'amber',
      action: () => {
        onPick(
          '请查看我的错题知识库（qiuyu-wrongbook），针对最近错误率较高的知识点，帮我出一道同类型的初一变式题让我练手。',
          ['qiuyu-wrongbook']
        )
      },
    },
    {
      id: 'lab3d',
      title: '3D 科学互动沙盘',
      badge: '9 个三维课件',
      desc: '三维动态观察地球自转昼夜更替、太阳直射点四季移动与水循环',
      icon: Compass,
      color: 'indigo',
      action: () => {
        router.push('/lab')
      },
    },
    {
      id: 'textbook',
      title: '期末核心考点速攻',
      badge: '44 本深圳教材',
      desc: '紧扣深圳初一上册期末范围，梳理生物、英语、语文、地理高频考点',
      icon: BookOpen,
      color: 'blue',
      action: () => {
        onPick(
          '请结合深圳七年级上册教材与我近期的错题，帮我梳理期末最容易丢分的核心考点清单（生物动植物类群/地理比例尺与地球运动/历史秦汉大一统），并用表格对比总结。',
          ['sz-g7-biology-rj', 'sz-g7-geography-xj', 'sz-g7-history-tb']
        )
      },
    },
    {
      id: 'socratic',
      title: '答题规范与苏格拉底伴读',
      badge: '启发+写全步骤',
      desc: '一步步启发思路，专练数学五步证明、历史材料分点与英语三单检查',
      icon: Sparkles,
      color: 'emerald',
      action: () => {
        onPick(
          '我遇到了一道题目，请作为我的苏格拉底辅导老师：不要直接给答案，先一步步启发我思路，再帮我检查答题格式和步骤有没有漏点。题目如下：\n'
        )
      },
    },
  ]

  const quickPills = [
    {
      label: '📐 数学：线段动点/直线分类防漏解',
      prompt: '请针对我错题本里的“点在直线上多解问题与线段双中点/动点证明五步链”，给我出 2 道期末典型变式题，先引导我画图再核对步骤。',
      kbs: ['qiuyu-wrongbook', 'sz-g7-math-bsd'],
    },
    {
      label: '🧬 生物：动植物类群与细胞易错抽背',
      prompt: '请结合人教版七年级生物教材（P49-76 动植物类群特征及细胞结构），按“易混点对比表 + 3 道期末抽背填空题”带我过一遍。',
      kbs: ['qiuyu-wrongbook', 'sz-g7-biology-rj'],
    },
    {
      label: '🔤 英语：三单/序数词与作文改错专练',
      prompt: '请针对我期中英语丢分的“第三人称单数加 s、序数词拼写（如 ninth）以及高频拼写错误”，出一套 5 句微改错练习并带讲解。',
      kbs: ['qiuyu-wrongbook', 'sz-g7-english-hj'],
    },
    {
      label: '📜 历史/语文：材料三件套与邀请函格式',
      prompt: '请帮我复习历史材料题“表态+分点理由+结合材料”三件套，并用一道例题带我默写语文应用文邀请函的标准格式骨架。',
      kbs: ['qiuyu-wrongbook', 'sz-g7-history-tb', 'sz-g7-chinese-tb'],
    },
  ]

  return (
    <div className="w-full max-w-[960px] mx-auto px-6 py-4 space-y-4">
      {/* 顶部温和问候与指引按钮 */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--foreground)] flex items-center gap-2">
            <span>秋宇，今天想攻克什么知识？</span>
            <span className="text-lg">👋</span>
          </h2>
          <p className="text-xs text-[var(--muted-foreground)] mt-1">
            {wrongbookSubtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => router.push('/partners')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 transition-all border border-emerald-500/30 shadow-xs"
            title="点击前往伴学伙伴列表，找呱呱专属伴学答疑"
          >
            <span>🐸 伴学伙伴「呱呱」</span>
            <ArrowRight size={13} />
          </button>
          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[var(--primary)] bg-[var(--accent)] hover:opacity-90 transition-opacity border border-[var(--border)]"
          >
            <HelpCircle size={14} />
            <span>学习向导</span>
          </button>
        </div>
      </div>

      {/* 四大学习场景核心大卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
        {scenarios.map((item) => {
          const Icon = item.icon
          const colorStyles: Record<string, { border: string; bg: string; iconBg: string; text: string; badgeBg: string }> = {
            amber: {
              border: 'border-amber-200 dark:border-amber-900/60 hover:border-amber-400',
              bg: 'bg-amber-50/50 dark:bg-amber-950/20',
              iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
              text: 'group-hover:text-amber-600 dark:group-hover:text-amber-400',
              badgeBg: 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300',
            },
            indigo: {
              border: 'border-indigo-200 dark:border-indigo-900/60 hover:border-indigo-400',
              bg: 'bg-indigo-50/50 dark:bg-indigo-950/20',
              iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
              text: 'group-hover:text-indigo-600 dark:group-hover:text-indigo-400',
              badgeBg: 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300',
            },
            blue: {
              border: 'border-blue-200 dark:border-blue-900/60 hover:border-blue-400',
              bg: 'bg-blue-50/50 dark:bg-blue-950/20',
              iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
              text: 'group-hover:text-blue-600 dark:group-hover:text-blue-400',
              badgeBg: 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300',
            },
            emerald: {
              border: 'border-emerald-200 dark:border-emerald-900/60 hover:border-emerald-400',
              bg: 'bg-emerald-50/50 dark:bg-emerald-950/20',
              iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
              text: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400',
              badgeBg: 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300',
            },
          }
          const theme = colorStyles[item.color]

          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={item.action}
              className={`group text-left p-4 rounded-2xl border ${theme.border} ${theme.bg} hover:shadow-md transition-all flex items-start gap-3.5 cursor-pointer disabled:opacity-50`}
            >
              <div
                className={`w-10 h-10 rounded-xl ${theme.iconBg} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}
              >
                <Icon size={20} />
              </div>
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3
                    className={`text-xs sm:text-sm font-bold text-[var(--foreground)] ${theme.text} transition-colors`}
                  >
                    {item.title}
                  </h3>
                  <span
                    className={`text-[10.5px] px-2 py-0.5 rounded-full font-medium shrink-0 ${theme.badgeBg}`}
                  >
                    {item.badge}
                  </span>
                </div>
                <p className="text-[11.5px] text-[var(--muted-foreground)] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      {/* 常用快捷提问胶囊 */}
      <div className="space-y-2 pt-1">
        <p className="text-[11.5px] font-semibold text-[var(--muted-foreground)] flex items-center gap-1.5">
          <span>🔥</span>
          <span>初一高频提问（点击直接填入输入框）：</span>
        </p>
        <div className="flex flex-wrap gap-2 text-xs">
          {quickPills.map((pill, idx) => (
            <button
              key={idx}
              type="button"
              disabled={disabled}
              onClick={() => onPick(pill.prompt, pill.kbs)}
              className="bg-[var(--card)] hover:bg-[var(--accent)] hover:text-[var(--primary)] border border-[var(--border)] px-3 py-1.5 rounded-xl transition-all text-left text-xs text-[var(--foreground)] shadow-xs disabled:opacity-50"
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* 新手学习向导模态弹窗 */}
      {showHelpModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          onClick={() => setShowHelpModal(false)}
        >
          <div
            className="w-full max-w-lg bg-[var(--card)] border border-[var(--border)] rounded-3xl p-6 shadow-xl space-y-5 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
                  💡
                </div>
                <h3 className="text-base font-bold text-[var(--foreground)]">
                  初一学生伴读指南 · 三步搞懂每个知识点
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="p-1 rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs leading-relaxed text-[var(--foreground)]">
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-[var(--secondary)]/40 border border-[var(--border)]/70">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white font-bold text-xs">
                  1
                </span>
                <div className="space-y-0.5">
                  <h4 className="font-semibold text-sm">遇到作业错题卡壳了？</h4>
                  <p className="text-[var(--muted-foreground)]">
                    直接给题目拍照上传或输入文字，点击「苏格拉底伴读」。老师会一步一步提问启发你，带你自己想通解法，绝不提前剧透答案！
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-[var(--secondary)]/40 border border-[var(--border)]/70">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-white font-bold text-xs">
                  2
                </span>
                <div className="space-y-0.5">
                  <h4 className="font-semibold text-sm">空间概念脑子里转不过来？</h4>
                  <p className="text-[var(--muted-foreground)]">
                    点击左侧「3D 科学实验室」，在三维地球上用鼠标任意旋转、拖动回归年时间轴，亲眼看懂太阳直射点移动、晨昏线与四季昼夜变化。
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-[var(--secondary)]/40 border border-[var(--border)]/70">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-500 text-white font-bold text-xs">
                  3
                </span>
                <div className="space-y-0.5">
                  <h4 className="font-semibold text-sm">考前复习查漏补缺怎么做？</h4>
                  <p className="text-[var(--muted-foreground)]">
                    点击「错题攻坚」，AI 会调取微信台账里积累的{wrongCount !== null ? ` ${wrongCount} 道` : ''}真实错题，给你出同难度的变式题巩固消灭；或者提问“帮我梳理生物/地理期末考点”，权威教材秒查！
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="px-5 py-2 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                我知道啦，开始学习 🚀
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
