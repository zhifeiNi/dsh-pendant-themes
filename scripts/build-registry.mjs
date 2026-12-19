#!/usr/bin/env node
/**
 * Zero-dependency registry.json & README table generator for dsh-pendant-themes.
 * Recursively scans packs/**\/*.pendant.json, validates every pack, writes registry.json
 * with relative POSIX `downloadUrl` paths (works on both Gitee & GitHub), and keeps the
 * catalog table inside README.md automatically up to date!
 *
 * Usage:
 *   node scripts/build-registry.mjs
 *   node scripts/build-registry.mjs --check
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { collectPackFiles, validatePackFile } from './validate-packs.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = dirname(__dirname)
const PACKS_DIR = join(ROOT, 'packs')
const REGISTRY_PATH = join(ROOT, 'registry.json')
const README_PATH = join(ROOT, 'README.md')

const START_MARKER = '<!-- PACKS_TABLE:START -->'
const END_MARKER = '<!-- PACKS_TABLE:END -->'

const checkOnly = process.argv.includes('--check')

if (!existsSync(PACKS_DIR)) {
  console.error('❌ 缺少 packs/ 目录')
  process.exit(1)
}

const files = collectPackFiles(PACKS_DIR).filter((f) => f.endsWith('.pendant.json'))
if (files.length === 0) {
  console.error('❌ packs/ 目录中没有任何 .pendant.json 文件')
  process.exit(1)
}

const globalIds = new Set()
const globalPackIds = new Set()
const packs = []

for (const full of files) {
  const relPath = relative(ROOT, full).replace(/\\/g, '/')
  const res = validatePackFile(full, globalIds)
  if (res.data?.packId) {
    if (globalPackIds.has(res.data.packId)) {
      res.ok = false
      res.errors.push(`存在重复的 packId "${res.data.packId}"`)
    }
    globalPackIds.add(res.data.packId)
  }
  if (!res.ok) {
    console.error(`❌ ${relPath} 校验失败，无法生成 registry.json：`)
    for (const e of res.errors) console.error(`   - ${e}`)
    process.exit(1)
  }
  const d = res.data
  packs.push({
    packId: d.packId,
    packName: d.packName,
    version: d.version,
    author: d.author || '官方出品',
    icon: d.icon || d.themes[0]?.icon || '📦',
    count: d.themes.length,
    description: d.description || `${d.packName}（共 ${d.themes.length} 款挂件）`,
    tags: Array.isArray(d.tags) ? d.tags.slice(0, 6) : [],
    updatedAt: d.updatedAt || new Date().toISOString().slice(0, 10),
    downloadUrl: relPath,
  })
}

const registry = {
  specVersion: '1.0',
  name: 'DSH 官方模型挂件主题库',
  author: 'official',
  updatedAt: new Date().toISOString().slice(0, 10),
  packs,
}

const nextJson = `${JSON.stringify(registry, null, 2)}\n`

function buildReadmeTable(list) {
  const totalThemes = list.reduce((sum, p) => sum + p.count, 0)
  const lines = [
    `> 共收录 **${list.length}** 个主题包、**${totalThemes}** 款挂件（由 \`scripts/build-registry.mjs\` 自动同步，无需手改）`,
    '',
    '| 主题包 | 版本 | 挂件数 | 标签 | 更新日期 | 文件路径 |',
    '| :--- | :---: | :---: | :--- | :---: | :--- |',
  ]
  for (const p of list) {
    const tags = p.tags.length > 0 ? p.tags.map((t) => `\`${t}\``).join(' ') : '-'
    lines.push(`| ${p.icon} **${p.packName}** | \`v${p.version}\` | ${p.count} 款 | ${tags} | ${p.updatedAt} | [\`${p.downloadUrl}\`](./${p.downloadUrl}) |`)
  }
  return `${START_MARKER}\n${lines.join('\n')}\n${END_MARKER}`
}

let nextReadme = null
if (existsSync(README_PATH)) {
  const curReadme = readFileSync(README_PATH, 'utf8')
  const startIdx = curReadme.indexOf(START_MARKER)
  const endIdx = curReadme.indexOf(END_MARKER)
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const tableBlock = buildReadmeTable(packs)
    nextReadme = curReadme.slice(0, startIdx) + tableBlock + curReadme.slice(endIdx + END_MARKER.length)
  }
}

if (checkOnly) {
  const prevReg = existsSync(REGISTRY_PATH) ? readFileSync(REGISTRY_PATH, 'utf8') : ''
  if (prevReg !== nextJson) {
    console.error('❌ registry.json 已过期，请运行 `node scripts/build-registry.mjs` 更新后再提交。')
    process.exit(1)
  }
  if (nextReadme !== null) {
    const prevReadme = readFileSync(README_PATH, 'utf8')
    if (prevReadme !== nextReadme) {
      console.error('❌ README.md 中的主题包清单表格已过期，请运行 `node scripts/build-registry.mjs` 更新后再提交。')
      process.exit(1)
    }
  }
  console.log('✓ registry.json 与 README.md 清单表格均已同步')
  process.exit(0)
}

writeFileSync(REGISTRY_PATH, nextJson, 'utf8')
if (nextReadme !== null) {
  writeFileSync(README_PATH, nextReadme, 'utf8')
}
console.log(`✅ 已生成 registry.json 并同步 README.md 清单表：共收录 ${packs.length} 个主题包`)
