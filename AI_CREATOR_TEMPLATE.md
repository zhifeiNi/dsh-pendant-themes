# 🎀 DeepSeek Harness 模型小挂件 · AI 主题包创作模板（v1.0）

> **使用方式**：把**你的参考图**（或画面描述）连同**本 Markdown 文档**一起发送给任意支持图像/代码的大模型（DeepSeek / Gemini / Claude / GPT），即可直接生成 100% 符合 `dsh-model-pendant` 插件规范、可直接导入的 `.pendant.json` 主题包！

---

## 一、给 AI 的直接指令（复制发给模型）

> 请根据我提供的参考图/创意描述，严格遵守下方规范，为 DeepSeek Harness 模型小挂件插件（`dsh-model-pendant`）设计并输出一个**合法、完整、可直接保存为 `.pendant.json` 导入**的 JSON 主题包。
>
> **核心要求**：
> 1. **100% 原创矢量 SVG**，精致可爱、层次丰富、带柔和 CSS 动效。
> 2. **原生融合模型名**：请把动态占位符 `{{MODEL_TITLE}}`（以及可选的 `{{EFFORT}}`、`{{SOURCE}}`）直接自然地融入挂件本身的画稿载体中（例如：木牌、宫灯窗格、短册纸签、云朵横幅、像素屏幕、茶杯杯身等），让文字与挂件浑然一体；如果我明确要求做“纯装饰挂件”，则不画文字并设置 `"modelDisplay": "none"`。
> 3. **严禁写死模型名**（不要在 `<text>` 中写死 DeepSeek / Gemini / Claude / GPT）。
> 4. **只输出纯 JSON 代码块**，确保 JSON 语法合法、XML 标签闭合、无任何外部链接与脚本。

---

## 二、标准 JSON 结构模板

```json
{
  "specVersion": "1.0",
  "packId": "my-cute-pack",
  "packName": "我的可爱主题包",
  "version": "1.0.0",
  "author": "创作者署名",
  "icon": "🎀",
  "description": "一句话介绍这套挂件的风格与亮点",
  "tags": ["原创", "动效"],
  "themes": [
    {
      "id": "my-cute-pack-item-1",
      "name": "四到八字中文名",
      "icon": "✨",
      "category": "illustration",
      "accent": "#60A5FA",
      "cordMode": "single",
      "physicsMode": "",
      "anchorOffsetY": -6,
      "modelDisplay": "embedded",
      "desc": "一句话描述挂件画面与动效细节",
      "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 180 240\" width=\"90\" height=\"120\" fill=\"none\">...</svg>"
    }
  ]
}
```

### 字段速查

| 字段 | 必填 | 合法值 / 说明 |
| :--- | :---: | :--- |
| `packId` | 是 | 小写英文、数字、`-`、`_`（≤ 48 字符） |
| `packName` | 是 | 主题包中文名（≤ 24 字符） |
| `version` | 是 | 语义化版本，如 `"1.0.0"` |
| `themes[].id` | 是 | 全局唯一 kebab-case，建议以 `<packId>-` 开头 |
| `themes[].name` | 是 | 挂件展示名（建议 4~8 字） |
| `themes[].icon` | 是 | 单个代表性 Emoji |
| `themes[].category` | 是 | 仅限 4 选 1：`classic`（经典基础）/ `illustration`（趣味插画）/ `vibe`（风格氛围）/ `seasonal`（应季节日） |
| `themes[].accent` | 是 | 6 位十六进制主色（如 `"#60A5FA"`） |
| `themes[].cordMode` | 推荐 | `"single"`（单绳旋转）/ `"double"`（双绳摇摆）/ `""`（跟随用户） |
| `themes[].physicsMode` | 选填 | 常规垂挂留 `""`；横线趴趴款填 `"perched"` |
| `themes[].anchorOffsetY` | 推荐 | 顶部贴线补偿像素：垂挂款 `-4 ~ -8`，趴线款 `-28 ~ -40` |
| `themes[].modelDisplay` | 推荐 | `"embedded"`（SVG 已内嵌 `{{MODEL_TITLE}}`，不挂外部底牌）/ `"none"`（纯装饰，不显示模型名）/ `"auto"`（未内嵌时底部悬浮极简 3D 字） |
| `themes[].svg` | 是 | 完整 `<svg ...>...</svg>` 字符串，单条 ≤ 64KB |

---

## 三、插件预埋动态接口（SVG 内可直接调用）

### 1. 实时文字占位符（切换模型/思考强度自动替换）
- `{{MODEL_TITLE}}`：当前主模型名（如 `deepseek`、`gemini`、`claude`）
- `{{MODEL_SUB}}`：副版本号（如 `V4.1-Flash`、`4 Neon`，可能为空）
- `{{EFFORT}}`：思考强度短标（`OFF` / `LOW` / `MED` / `HIGH` / `MAX`）
- `{{SOURCE}}`：模型来源（`DSH` / `CLI` / `API`）

> **防长字溢出写法（强烈推荐）**：给显示 `{{MODEL_TITLE}}` 的 `<text>` 加上 `text-anchor="middle"`，并在文字区域较窄时加 `textLength` 与 `lengthAdjust="spacingAndGlyphs"`，或预留足够横向空间。

### 2. 开关显隐插槽（联动插件左侧开关）
- 给绘制思考强度徽章的 `<g>` 或 `<text>` 加上属性 **`data-dsh-slot="effort"`**：用户关闭「思考强度」开关时自动整组隐藏，不留空壳。
- 给绘制来源标签的 `<g>` 或 `<text>` 加上属性 **`data-dsh-slot="source"`**：用户关闭「来源标签」开关时自动隐藏。

### 3. 实时主题 CSS 变量（亮暗模式与状态联动）
- `var(--dsh-ink-warm, #5A4A48)`：亮色为暖棕/深灰，暗色自动提亮，确保线条清晰。
- `var(--dsh-effort-color, #F59E0B)`：随思考强度实时变色（OFF 灰 / LOW 绿 / MED 蓝 / HIGH 橙 / MAX 红）。
- `var(--dsh-brand-accent, #4D6BFE)`：随当前模型品牌色实时变色。

---

## 四、SVG 画布、美学与安全红线

1. **显式像素尺寸**：`<svg>` 根节点必须写 `viewBox` + 像素 `width` + 像素 `height`（严禁写 `%`）。
   - 常规垂挂款推荐：`width="76~120" height="80~140"`（画稿可按 2x 的 `viewBox="0 0 180 240"` 绘制，再缩放到 `width="90" height="120"`）。
   - 横线趴趴款推荐：`width="150~210" height="60~96"`。
2. **顶部居中受力点**：绳环/蝴蝶结顶端居中在 `x = 50%`、`y = 0~4`，确保贴合聊天框顶栏/环境卡底边不悬空。
3. **定位与动画分层**：严禁在同一个 `<g>` 上同时写 `transform="translate(...)"` 与 CSS `animation`（必须外层 `<g transform="...">` 定位、内层 `<g class="xxx-anim">` 做动画）。
4. **命名空间隔离**：`<defs>` 里的所有渐变/滤镜 `id`、`<style>` 里的类名和 `@keyframes` 名称，必须带该款唯一前缀（如 `my1-`），避免同页多个卡片样式互相污染。
5. **绝对禁止项**：严禁 `<script>`、`<foreignObject>`、`on*=` 事件、`javascript:` 协议、任何 `http://` / `https://` 外链图片或字体。

---

## 五、内嵌模型名 SVG 最小示例（供 AI 参考）

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220" width="90" height="110" fill="none">
  <defs>
    <style>
      .demo1-ink { stroke: var(--dsh-ink-warm, #6B4F4B); stroke-linecap: round; stroke-linejoin: round; }
      .demo1-sway { transform-origin: 90px 6px; animation: demo1Swing 4s ease-in-out infinite; }
      @keyframes demo1Swing { 0%,100% { transform: rotate(-2deg); } 50% { transform: rotate(2deg); } }
    </style>
  </defs>
  <g class="demo1-sway">
    <!-- 顶部挂绳 -->
    <line x1="90" y1="4" x2="90" y2="34" class="demo1-ink" stroke-width="2.4"/>
    <circle cx="90" cy="6" r="3.5" fill="#F59E0B" class="demo1-ink" stroke-width="1.5"/>
    <!-- 挂饰主体：可爱祈愿木牌（原生内嵌模型名 + 思考强度） -->
    <rect x="34" y="34" width="112" height="136" rx="18" fill="#FFF7E6" class="demo1-ink" stroke-width="2.4"/>
    <rect x="42" y="42" width="96" height="120" rx="12" fill="none" stroke="#F59E0B" stroke-width="1.5" stroke-dasharray="4 3"/>
    <!-- 动态主模型名 -->
    <text x="90" y="96" text-anchor="middle" font-size="18" font-weight="900" fill="var(--dsh-brand-accent, #4D6BFE)">{{MODEL_TITLE}}</text>
    <!-- 动态副型号 -->
    <text x="90" y="116" text-anchor="middle" font-size="10" font-weight="700" fill="#7C655D">{{MODEL_SUB}}</text>
    <!-- 联动「思考强度」开关的徽章插槽 -->
    <g data-dsh-slot="effort">
      <rect x="64" y="130" width="52" height="20" rx="10" fill="var(--dsh-effort-color, #F59E0B)"/>
      <text x="90" y="144" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">{{EFFORT}}</text>
    </g>
    <!-- 底部小金铃配重 -->
    <line x1="90" y1="170" x2="90" y2="194" class="demo1-ink" stroke-width="2"/>
    <circle cx="90" cy="202" r="9" fill="#FDE047" class="demo1-ink" stroke-width="2"/>
  </g>
</svg>
```
