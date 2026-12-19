#!/usr/bin/env node
/**
 * Zero-dependency registry.json generator for dsh-pendant-themes.
 * Scans packs/*.pendant.json, validates every pack, and writes registry.json
 * with relative `downloadUrl` paths so the same repo works seamlessly on both
 * Gitee / GitCode and GitHub!
 *
 * Usage:
 *   node scripts/build-registry.mjs
 *   node scripts/build-registry.mjs --check
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validatePackFile } from './validate-packs.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = dirname(__dirname)
const PACKS_DIR = join(ROOT, 'packs')
const REGISTRY_PATH = join(ROOT, 'registry.json')

const checkOnly = process.argv.includes('--check')

if (!existsSync(PACKS_DIR)) {
  console.error('❌ 缺少 packs/ 目录')
  process.exit(1)
}

const files = readdirSync(PACKS_DIR)
  .filter((f) => f.endsWith('.pendant.json'))
  .sort()

if (files.length === 0) {
  console.error('❌ packs/ 目录中没有任何 .pendant.json 文件')
  process.exit(1)
}

const globalIds = new Set()
const packs = []

for (const file of files) {
  const full = join(PACKS_DIR, file)
  const res = validatePackFile(full, globalIds)
  if (!res.ok) {
    console.error(`❌ ${file} 校验失败，无法生成 registry.json：`)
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
    downloadUrl: `packs/${basename(file)}`,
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

if (checkOnly) {
  const prev = existsSync(REGISTRY_PATH) ? readFileSync(REGISTRY_PATH, 'utf8') : ''
  if (prev !== nextJson) {
    console.error('❌ registry.json 已过期，请运行 `node scripts/build-registry.mjs` 更新后再提交。')
    process.exit(1)
  }
  console.log('✓ registry.json 与 packs/ 完全同步')
  process.exit(0)
}

writeFileSync(REGISTRY_PATH, nextJson, 'utf8')
console.log(`✅ 已生成 registry.json：共收录 ${packs.length} 个主题包`)
