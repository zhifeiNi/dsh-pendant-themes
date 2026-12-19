# DSH 模型小挂件 · 第三方主题包规范（v1.0）

本规范用于约束提交到 `dsh-pendant-themes` 或导入 `dsh-model-pendant` 插件的主题包（`*.pendant.json`），确保所有挂件在亮/暗色主题、不同屏幕尺寸与锚点模式下都美观、安全、丝滑。

---

## 1. 参数权责划分（主题包管什么 vs 用户调什么）

| 插件调节项 | 归属权 | 对自定义 SVG 主题的影响 | 对声明式主题的影响 |
| :--- | :---: | :--- | :--- |
| **锚点**（顶栏 / 环境卡 / 自定义 / 窗顶） | 用户 | 全局生效 | 全局生效 |
| **底边微调 / 整体缩放 / 右侧边距 / 透明度** | 用户 | 全局生效（叠加在 `anchorOffsetY` 之上） | 全局生效 |
| **仅会话页 / 物理轻晃 / 思考强度显隐 / 来源标签显隐** | 用户 | 全局生效 | 全局生效 |
| **双绳摇摆 / 单绳旋转** | 主题包优先 | 由 `cordMode` / `physicsMode` 决定默认物理模式 | 用户可自由切换 |
| **挂绳长度（14~68px）** | 用户 | **不生效**（SVG 主题的挂绳画在图内） | 生效 |
| **字体 / 强度标位置 / 吉祥物开关** | 用户 | **不生效**（SVG 主题下方统一拼接极简模型胶囊） | 生效 |

> **核心原则**：主题包只负责挂件本体造型、默认物理模式与锚点偏移；**禁止在 SVG 中硬编码模型名（如 DeepSeek / Gemini）或思考强度文字**。

---

## 2. 文件与 JSON Schema 规范

- 编码：UTF-8 合法 JSON，文件名固定为 `<packId>.pendant.json`。
- 体积：单包建议 ≤ 50 款主题、总大小 ≤ 2MB；单条 `svg` ≤ 64KB。

```json
{
  "specVersion": "1.0",
  "packId": "starter-pack",
  "packName": "官方入门精选包",
  "version": "1.0.0",
  "author": "官方出品",
  "icon": "🎀",
  "description": "一句话介绍本主题包风格与亮点",
  "tags": ["原创", "萌趣"],
  "themes": [
    {
      "id": "starter-teru-sakura",
      "name": "春樱晴天娃娃",
      "icon": "🎎",
      "category": "seasonal",
      "accent": "#F472B6",
      "cordMode": "single",
      "physicsMode": "",
      "anchorOffsetY": -4,
      "desc": "单绳垂挂的可爱樱花晴天娃娃",
      "svg": "<svg width=\"76\" height=\"84\" viewBox=\"0 0 76 84\" xmlns=\"http://www.w3.org/2000/svg\">...</svg>"
    }
  ]
}
```

### 字段约束表

| 字段 | 必填 | 合法值 / 限制 | 说明 |
| :--- | :---: | :--- | :--- |
| `packId` | 是 | 小写英文、数字、`-`、`_`（≤ 48 字符） | 全局唯一包 ID，需与文件名一致 |
| `packName` | 是 | 字符串（≤ 48 字符） | 展示名称 |
| `version` | 是 | 语义化版本 `x.y.z` | 更新主题包时递增，用于客户端触发更新提示 |
| `themes[].id` | 是 | kebab-case（≤ 64 字符） | 全局唯一，建议加 `<packId>-` 前缀防撞名 |
| `themes[].name` | 是 | 字符串（建议 2~8 字，≤ 32 字符） | 挂件名称 |
| `themes[].icon` | 是 | 单个 Emoji（≤ 4 字符） | 卡片图标 |
| `themes[].category` | 是 | `classic` / `illustration` / `vibe` / `seasonal` | 四大标准分类 |
| `themes[].accent` | 是 | `#RRGGBB` | 强调色，用于下方模型胶囊描边 |
| `themes[].cordMode` | 推荐 | `single` / `double` / `""` | 单绳旋转 / 双绳摇摆 / 跟随用户 |
| `themes[].physicsMode` | 选填 | `""` / `perched` | 常规垂挂留空；横线趴趴款填 `perched` |
| `themes[].anchorOffsetY` | 推荐 | 数字（`-48` ~ `24`） | 顶部贴线补偿：垂挂款 `-4 ~ -8`，趴线款 `-28 ~ -40` |
| `themes[].svg` | 二选一 | 完整 `<svg>...</svg>` 字符串（≤ 64KB） | 自定义 SVG 模式必填 |
| `themes[].base` + `ornament` | 二选一 | 内置底座与挂饰枚举 | 声明式模式（无 `svg` 时使用） |

---

## 3. 自定义 SVG 画布与安全红线

1. **显式尺寸**：根节点必须写明像素 `width`、`height` 与 `viewBox`（禁止写 `%`）。
   - 常规垂挂款推荐：`width: 72~120`，`height: 70~136`
   - 趴线横幅款推荐：`width: 150~220`，`height: 56~96`
2. **命名空间隔离**：`<defs>` 内的渐变/滤镜 `id` 及 `<style>` 内的类名、`@keyframes` 名称**必须带该款唯一前缀**，避免同页渲染多个挂件时样式互相污染。
3. **定位与动画分层**：禁止在同一个 `<g>` 上同时写 `transform="translate(...)"` 与 CSS `animation`（须外层 `<g>` 定位、内层 `<g>` 动画）。
4. **暗色模式友好**：背景必须透明，描边建议支持 `var(--dsh-ink-warm, #5B4E59)` 或高对比暖色轮廓。
5. **绝对禁止项**（校验脚本与插件导入器会直接拦截）：
   - `<script>`、`<foreignObject>`、`on*=` 内联事件、`javascript:` 协议
   - 任何外部网络资源（`<image href="http...">`、`@import url(...)` 等）
   - 原创要求：禁止直接搬运第三方受版权保护的商业 IP 素材
