# 🎀 DSH 模型小挂件 · 官方开源主题库（`dsh-pendant-themes`）

本仓库专门用于托管 **DeepSeek Harness 模型小挂件插件（`dsh-model-pendant`）** 的官方及社区开源挂件主题包（`.pendant.json`），**不包含插件本体源码**。

---

## 🚀 用户如何使用（自动检测上新 + 在线预览 + 一键安装）

1. 打开 DeepSeek Harness → 左侧边栏进入 **`模型挂件`** → 点击顶部 **`📦 主题包`** → 切换到 **`🌐 官方主题库`**。
2. 在「仓库源」输入框粘贴本仓库的 `registry.json` Raw 地址，点击 **`+ 添加仓库源`**：
   - **国内推荐（Gitee）**：
     `https://gitee.com/nizhifei-gitee/dsh-pendant-themes/raw/main/registry.json`
   - **海外 / 备用（GitHub）**：
     `https://raw.githubusercontent.com/zhifeiNi/dsh-pendant-themes/main/registry.json`
   > 建议把国内源和 GitHub 源都加上，插件支持多源自动容灾；之后有新主题包或版本更新时，顶部 `📦 主题包` 会自动亮起上新提示。
3. 点击任意主题包的 **`👁 在线预览`** 查看全部挂件实景效果，满意后点击 **`⬇️ 一键安装`** 即可离线永久使用。

---

## 📦 已收录主题包清单

<!-- PACKS_TABLE:START -->
> 共收录 **3** 个主题包、**8** 款挂件（由 `scripts/build-registry.mjs` 自动同步，无需手改）

| 主题包 | 版本 | 挂件数 | 标签 | 更新日期 | 文件路径 |
| :--- | :---: | :---: | :--- | :---: | :--- |
| 🦁 **醒狮萌猫新春大挂饰** | `v1.1.0` | 1 款 | `官方` `新春` `醒狮` `内嵌名牌` `动效` | 2026-12-19 | [`packs/lion-dance-cny-chime.pendant.json`](./packs/lion-dance-cny-chime.pendant.json) |
| ✨ **原创旗舰 V3 主题包** | `v1.1.0` | 5 款 | `官方` `旗舰` `原创` `内嵌名牌` `动效` | 2026-12-19 | [`packs/original-flagship-v3.pendant.json`](./packs/original-flagship-v3.pendant.json) |
| 🎀 **官方入门精选包** | `v1.1.0` | 2 款 | `官方` `原创` `内嵌名牌` `轻量` | 2026-12-19 | [`packs/starter-pack.pendant.json`](./packs/starter-pack.pendant.json) |
<!-- PACKS_TABLE:END -->

---

## 📁 仓库结构

> 支持在 `packs/` 下按系列或年份建子目录分类（如 `packs/seasonal/`、`packs/2026/`），脚本会自动递归扫描并更新清单。

```text
dsh-pendant-themes/
├── registry.json                # 插件读取的总索引清单（由 scripts/build-registry.mjs 自动生成）
├── README.md                    # 仓库说明、订阅指引与自动同步的主题包清单表
├── THEME_PACK_SPEC.md           # 主题包开发与投稿规范 v1.0
├── packs/                       # 所有标准主题包（支持任意子目录分类）
│   ├── original-flagship-v3.pendant.json
│   └── starter-pack.pendant.json
└── scripts/
    ├── validate-packs.mjs       # 零依赖校验脚本：检查格式、尺寸、安全性
    ├── build-registry.mjs       # 零依赖生成脚本：递归扫描 packs/ 自动更新 registry.json 与 README
    └── publish.mjs              # 一键自动校验、提交并推送双平台
```

---

## 🛠️ 官方维护 / 发新主题包流程

每次新增或更新主题包，只需 3 步：

1. 将制作好的主题包文件放入 `packs/<packId>.pendant.json`（升级旧包时递增包内 `"version"`，例如 `"1.0.0"` → `"1.1.0"`）。
2. 运行校验并自动更新索引清单：
   ```bash
   node scripts/validate-packs.mjs
   node scripts/build-registry.mjs
   ```
3. `git add . && git commit -m "feat: add new pendant pack" && git push` 推送到 GitHub / Gitee，所有用户端即可自动收到上新红点！

---

## 🤝 欢迎社区投稿

欢迎画师、设计师与开发者提交原创挂件主题包 PR！
- 想让 AI 根据参考图直接生成合规主题包？请直接下载/复制 **[AI_CREATOR_TEMPLATE.md](./AI_CREATOR_TEMPLATE.md)**，连同参考图一起发给大模型即可。
- 完整字段与安全规范见 [THEME_PACK_SPEC.md](./THEME_PACK_SPEC.md)，提交前请确保本地执行 `node scripts/validate-packs.mjs` 全部通过（0 错误）。
