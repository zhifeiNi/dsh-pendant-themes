#!/usr/bin/env node
/**
 * Zero-dependency validator for dsh-pendant-themes packs/*.pendant.json
 * Usage:
 *   node scripts/validate-packs.mjs
 *   node scripts/validate-packs.mjs packs/my-pack.pendant.json
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = dirname(__dirname)
const PACKS_DIR = join(ROOT, 'packs')

const VALID_CATEGORIES = new Set(['classic', 'illustration', 'vibe', 'seasonal'])
const VALID_CORD_MODES = new Set(['', 'single', 'double'])
const VALID_PHYSICS_MODES = new Set(['', 'perched'])
const VALID_MODEL_DISPLAY = new Set(['', 'auto', 'embedded', 'none'])
const VALID_BASES = new Set(['minimal-text', 'doodle-text', 'enamel', 'acrylic', 'omamori', 'capsule'])
const VALID_ORNAMENTS = new Set(['none', 'christmas', 'windchime', 'moon-stars', 'sakura', 'snow', 'ribbon', 'cat'])
const MAX_PACK_BYTES = 2 * 1024 * 1024
const MAX_SVG_BYTES = 65536

export function collectPackFiles(dir = PACKS_DIR) {
  if (!existsSync(dir)) return []
  const results = []
  const walk = (cur) => {
    const entries = readdirSync(cur, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
    for (const ent of entries) {
      const full = join(cur, ent.name)
      if (ent.isDirectory()) {
        walk(full)
      } else if (ent.isFile() && ent.name.endsWith('.json')) {
        results.push(full)
      }
    }
  }
  walk(dir)
  return results
}

export function validatePackFile(filePath, globalThemeIds = new Set()) {
  const errors = []
  const warnings = []
  const fileName = basename(filePath)

  if (!fileName.endsWith('.pendant.json')) {
    errors.push(`文件名 "${fileName}" 必须以 .pendant.json 结尾`)
  }

  const stat = statSync(filePath)
  if (stat.size > MAX_PACK_BYTES) {
    errors.push(`文件体积 ${(stat.size / 1024 / 1024).toFixed(2)}MB 超过 2MB 上限`)
  }

  let data
  try {
    data = JSON.parse(readFileSync(filePath, 'utf8'))
  } catch (err) {
    return { ok: false, errors: [`JSON 解析失败：${err.message}`], warnings, data: null }
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, errors: ['顶层必须是 JSON 对象'], warnings, data: null }
  }

  const packId = String(data.packId || '').trim()
  const packName = String(data.packName || '').trim()
  const version = String(data.version || '').trim()

  if (!packId || !/^[a-z0-9][a-z0-9_-]{0,47}$/.test(packId)) {
    errors.push(`packId "${packId}" 不合法（须为小写字母/数字开头，仅含 a-z 0-9 - _，且 ≤ 48 字符）`)
  } else if (fileName !== `${packId}.pendant.json`) {
    warnings.push(`建议将文件名与 packId 保持一致：${packId}.pendant.json（当前为 ${fileName}）`)
  }

  if (!packName || packName.length > 48) {
    errors.push('packName 必填且不能超过 48 字符')
  }

  if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
    errors.push(`version "${version}" 须为语义化版本号（如 "1.0.0"）`)
  }

  if (!Array.isArray(data.themes) || data.themes.length === 0) {
    errors.push('themes 必须是非空数组')
    return { ok: false, errors, warnings, data }
  }

  if (data.themes.length > 50) {
    warnings.push(`单包包含 ${data.themes.length} 款主题，建议控制在 50 款以内以保证拉取速度`)
  }

  const localIds = new Set()
  for (let i = 0; i < data.themes.length; i++) {
    const t = data.themes[i]
    const label = t?.name || t?.id || `themes[${i}]`
    if (!t || typeof t !== 'object') {
      errors.push(`themes[${i}] 必须是对象`)
      continue
    }

    const id = String(t.id || '').trim()
    if (!id || !/^[a-z0-9][a-z0-9_-]{0,63}$/.test(id)) {
      errors.push(`「${label}」的 id "${id}" 不合法（须为 kebab-case 且 ≤ 64 字符）`)
    } else {
      if (localIds.has(id)) errors.push(`包内存在重复的主题 id "${id}"`)
      if (globalThemeIds.has(id)) errors.push(`主题 id "${id}" 与其他主题包冲突，请加上 packId 前缀`)
      localIds.add(id)
      globalThemeIds.add(id)
    }

    const name = String(t.name || '').trim()
    if (!name || name.length > 32) {
      errors.push(`「${label}」的 name 必填且 ≤ 32 字符`)
    }

    if (!VALID_CATEGORIES.has(String(t.category || ''))) {
      errors.push(`「${label}」的 category "${t.category}" 非法（仅支持 classic / illustration / vibe / seasonal）`)
    }

    if (t.cordMode !== undefined && !VALID_CORD_MODES.has(String(t.cordMode))) {
      errors.push(`「${label}」的 cordMode "${t.cordMode}" 非法（仅支持 "single" / "double" / ""）`)
    }

    if (t.physicsMode !== undefined && !VALID_PHYSICS_MODES.has(String(t.physicsMode))) {
      errors.push(`「${label}」的 physicsMode "${t.physicsMode}" 非法（仅支持 "" / "perched"）`)
    }

    if (t.modelDisplay !== undefined && !VALID_MODEL_DISPLAY.has(String(t.modelDisplay))) {
      errors.push(`「${label}」的 modelDisplay "${t.modelDisplay}" 非法（仅支持 "" / "auto" / "embedded" / "none"）`)
    }

    if (t.accent && !/^#[0-9a-fA-F]{6}$/.test(String(t.accent))) {
      warnings.push(`「${label}」的 accent "${t.accent}" 建议使用标准 6 位十六进制色值（如 #60A5FA）`)
    }

    if (typeof t.svg === 'string' && t.svg.trim()) {
      const svg = t.svg.trim()
      if (!/^<svg[\s>]/i.test(svg) || !/<\/svg>\s*$/i.test(svg)) {
        errors.push(`「${label}」的 svg 必须以 <svg 开头并以 </svg> 结尾`)
      }
      if (svg.length > MAX_SVG_BYTES) {
        errors.push(`「${label}」的 svg 超过 64KB 体积上限`)
      }
      if (/<script[\s>]/i.test(svg)) errors.push(`「${label}」的 svg 禁止包含 <script>`)
      if (/<foreignObject[\s>]/i.test(svg)) errors.push(`「${label}」的 svg 禁止包含 <foreignObject>`)
      if (/\son[a-z]+\s*=/i.test(svg) || /javascript:/i.test(svg)) {
        errors.push(`「${label}」的 svg 禁止包含事件属性或 javascript: 协议`)
      }
      if (/<image[^>]+(?:href|xlink:href)\s*=\s*["']\s*https?:\/\//i.test(svg) || /@import\s+url\s*\(/i.test(svg)) {
        errors.push(`「${label}」的 svg 禁止引用外部网络图片或样式链接`)
      }
      const openTag = svg.match(/^<svg\b[^>]*>/i)?.[0] || ''
      const wMatch = openTag.match(/\bwidth\s*=\s*["']([^"']+)["']/i)
      const hMatch = openTag.match(/\bheight\s*=\s*["']([^"']+)["']/i)
      if (!wMatch || !hMatch) {
        errors.push(`「${label}」的 <svg> 根节点必须显式标注 width 与 height`)
      } else if (/%/.test(wMatch[1]) || /%/.test(hMatch[1])) {
        errors.push(`「${label}」的 <svg> 宽高禁止使用百分比`)
      } else {
        const w = parseFloat(wMatch[1])
        const h = parseFloat(hMatch[1])
        if (w > 260 || h > 220) {
          warnings.push(`「${label}」的 SVG 尺寸（${w}×${h}）偏大，建议控制在 72~220 × 60~140`)
        }
      }
      if (!svg.includes('{{MODEL_TITLE}}')) {
        if (/<text\b[^>]*>[^<]*(deepseek|gemini|claude|gpt-[0-9]|qwen)[^<]*<\/text>/i.test(svg)) {
          warnings.push(`「${label}」疑似在 <text> 中写死了模型名，建议改用 {{MODEL_TITLE}} 占位符`)
        }
      }
    } else {
      if (!t.base || !VALID_BASES.has(t.base)) {
        errors.push(`「${label}」未提供 svg 时，必须指定合法的 base（${Array.from(VALID_BASES).join(' / ')}）`)
      }
      if (t.ornament && !VALID_ORNAMENTS.has(t.ornament)) {
        errors.push(`「${label}」的 ornament "${t.ornament}" 不在内置列表中`)
      }
    }
  }

  return { ok: errors.length === 0, errors, warnings, data }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cliArgs = process.argv.slice(2)
  const files = cliArgs.length > 0
    ? cliArgs.map((p) => resolve(p))
    : collectPackFiles(PACKS_DIR)

  if (files.length === 0) {
    console.error('❌ 未在 packs/ 目录找到任何主题包文件')
    process.exit(1)
  }

  const globalIds = new Set()
  const globalPackIds = new Set()
  let hasError = false
  let totalThemes = 0

  for (const file of files) {
    const res = validatePackFile(file, globalIds)
    const rel = relative(ROOT, file).replace(/\\/g, '/')
    if (res.data?.packId) {
      if (globalPackIds.has(res.data.packId)) {
        res.ok = false
        res.errors.push(`存在重复的 packId "${res.data.packId}"，不同子目录的主题包 packId 也必须全局唯一`)
      }
      globalPackIds.add(res.data.packId)
    }
    if (res.ok) {
      totalThemes += res.data.themes.length
      console.log(`✓ ${rel} (${res.data.packName} v${res.data.version}, ${res.data.themes.length} 款挂件)`)
    } else {
      hasError = true
      console.error(`✗ ${rel}`)
      for (const e of res.errors) console.error(`    [ERROR] ${e}`)
    }
    for (const w of res.warnings) console.warn(`    [WARN]  ${w}`)
  }

  if (hasError) {
    console.error('\n校验未通过，请修复上述 ERROR 后重试。')
    process.exit(1)
  }
  console.log(`\n✅ 全部通过！共校验 ${files.length} 个主题包、${totalThemes} 款挂件。`)
}
