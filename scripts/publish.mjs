#!/usr/bin/env node
/**
 * One-click publish & dual-remote sync script for dsh-pendant-themes:
 *   1. Validates all packs/*.pendant.json
 *   2. Rebuilds registry.json
 *   3. Auto-commits changes if working tree is dirty
 *   4. Pushes to Gitee (direct, no proxy) AND GitHub (auto-detects Windows system proxy!)
 *
 * Usage:
 *   node scripts/publish.mjs
 *   node scripts/publish.mjs "feat: add christmas 2026 pack"
 *   node scripts/publish.mjs --dry-run
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = dirname(__dirname)

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const customMsg = args.filter((a) => !a.startsWith('--')).join(' ').trim()

function run(cmd, cmdArgs, opts = {}) {
  const res = spawnSync(cmd, cmdArgs, {
    cwd: ROOT,
    stdio: opts.capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    encoding: 'utf8',
    shell: false,
  })
  if (res.status !== 0 && !opts.allowFail) {
    throw new Error(`命令执行失败: ${cmd} ${cmdArgs.join(' ')}`)
  }
  return res
}

function detectWindowsProxy() {
  if (process.platform !== 'win32') return process.env.HTTPS_PROXY || process.env.HTTP_PROXY || ''
  try {
    const out = execFileSync(
      'powershell.exe',
      [
        '-NoProfile',
        '-Command',
        "$p = Get-ItemProperty 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings'; if ($p.ProxyEnable -eq 1 -and $p.ProxyServer) { Write-Output $p.ProxyServer }",
      ],
      { encoding: 'utf8', timeout: 5000 },
    ).trim()
    if (!out) return ''
    return /^https?:\/\//i.test(out) ? out : `http://${out}`
  } catch {
    return ''
  }
}

function nowStamp() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

console.log('==============================================')
console.log('🎀 DSH 主题库 · 一键校验 & 双平台同步发布')
console.log('==============================================\n')

// 1. Validate all packs
console.log('[1/4] 正在校验 packs/*.pendant.json ...')
run(process.execPath, ['scripts/validate-packs.mjs'])

// 2. Rebuild registry.json
console.log('\n[2/4] 正在更新 registry.json ...')
run(process.execPath, ['scripts/build-registry.mjs'])

// 3. Git stage & commit if needed
console.log('\n[3/4] 检查 Git 变更 ...')
const status = run('git', ['status', '--porcelain'], { capture: true }).stdout.trim()
if (status) {
  const msg = customMsg || `chore: publish theme packs (${nowStamp()})`
  if (dryRun) {
    console.log(`[dry-run] 检测到变更，将提交: "${msg}"`)
  } else {
    run('git', ['add', '-A'])
    run('git', ['commit', '-m', msg])
    console.log(`✓ 已提交变更: ${msg}`)
  }
} else {
  console.log('✓ 工作区无新变更，将直接同步最新提交到双平台')
}

// 4. Push to Gitee (direct) & GitHub (auto proxy)
console.log('\n[4/4] 正在同步推送到 Gitee 与 GitHub ...')
const proxy = detectWindowsProxy()
if (proxy) {
  console.log(`ℹ️ 检测到本机系统代理: ${proxy}（仅用于 GitHub，Gitee 直连）`)
} else {
  console.log('ℹ️ 未检测到系统代理，GitHub 与 Gitee 均将直连推送')
}

if (dryRun) {
  console.log('[dry-run] 将执行: git -c http.proxy= -c https.proxy= push gitee main')
  console.log(
    proxy
      ? `[dry-run] 将执行: git -c http.proxy=${proxy} -c https.proxy=${proxy} push origin main`
      : '[dry-run] 将执行: git push origin main',
  )
  console.log('\n✅ 预演完成（未实际提交或推送）。')
  process.exit(0)
}

let giteeOk = false
let githubOk = false

console.log('\n→ 推送 Gitee (gitee/main) ...')
const gt = run('git', ['-c', 'http.proxy=', '-c', 'https.proxy=', 'push', 'gitee', 'main'], { allowFail: true })
giteeOk = gt.status === 0

console.log('\n→ 推送 GitHub (origin/main) ...')
const ghArgs = proxy
  ? ['-c', `http.proxy=${proxy}`, '-c', `https.proxy=${proxy}`, 'push', 'origin', 'main']
  : ['push', 'origin', 'main']
const gh = run('git', ghArgs, { allowFail: true })
githubOk = gh.status === 0

console.log('\n==============================================')
console.log(`Gitee  推送结果: ${giteeOk ? '✅ 成功' : '❌ 失败'}`)
console.log(`GitHub 推送结果: ${githubOk ? '✅ 成功' : '❌ 失败'}`)
console.log('==============================================')

if (!giteeOk || !githubOk) {
  process.exit(1)
}
console.log('\n🎉 双平台全部同步完成！用户端刷新即可看到最新上新。')
