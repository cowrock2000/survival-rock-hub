# 生存狂-Rock｜城市安全屋档案馆（`survival-rock-hub`）

YouTube 频道 **生存狂-Rock（`@生存狂-Rock`）** 的四语离线生存手册、实战工具箱与装备避坑站原型。

> **当前仓库状态**：私有（Private），已预留 **Gemini Agent 自动维护**、**YouTube RSS 同步**、**独立站打包** 与 **Google AdSense 接入** 骨架。

---

## 目录结构

```text
.
├── index.html                        # 当前完整可运行的单文件四语站点（离线可用、零依赖）
├── data/
│   ├── site.config.json              # 站点总配置（YouTube ID、RSS、Worker、AdSense 占位）
│   ├── videos.json                   # 影片知识库结构化数据源（供 Agent 维护）
│   ├── gear.json                     # 装备避坑榜数据源（供 Agent 维护）
│   └── comments.sample.json          # 实测反馈多语留言数据结构示例
├── scripts/
│   └── sync_youtube.mjs              # 零依赖 Node 22 脚本：检测 YouTube RSS 新片
├── .github/workflows/
│   └── youtube-sync.yml              # GitHub Actions 定时同步并提草稿 PR（默认手动触发）
├── AGENTS.md                         # Gemini Agent 维护规范、术语表与安全审核红线
├── ads.txt.example                   # AdSense ads.txt 模板（审核通过后启用）
├── robots.txt                        # SEO robots 文件
└── sitemap.xml.example               # 独立站 Sitemap 模板
```

---

## 当前功能亮点

- **四语自动检测与切换**：繁體中文 (`zh-Hant`) / 简体中文 (`zh-Hans`) / English (`en`) / Español (`es`)，内建离线词库。
- **双主题 + 纸本打印模式**：暗色战术档案风 ↔ 浅色纸本手册模式，支持 `@media print` 干净打印。
- **7 大离线实战工具箱**：
  1. 用电＋折叠太阳能板补能评估（含高功率加热电器“智商税”警戒）
  2. 家庭储水与屯粮计算器
  3. 应急饮水消毒换算器（煮沸海拔修正 + 无香漂白水参考滴数/mL）
  4. 食物保存速查表 + 罐头开罐前安全红线自检
  5. 区域 LoRa / Meshtastic 参考频段 + 可编辑打印家庭纸本通联卡
  6. 家庭物资 FIFO 轮换保质期追踪器（`localStorage` 本地保存）
  7. 城市安全屋 / 72H 避难包核对清单
- **装备避坑榜**：按领域与「推荐 / 谨慎 / 智商税」筛选。
- **实测反馈互动区**：多语示例留言 + YouTube 式「一键翻译 / 查看原文」交互原型。

---

## 后续路线（随时平滑升级）

### 1. 启用 YouTube RSS 自动检测 + Gemini Agent 维护
- 手动测试脚本：
  ```bash
  node scripts/sync_youtube.mjs
  ```
- 启用每日自动巡检：编辑 `.github/workflows/youtube-sync.yml`，取消 `schedule` 注释。
- 检测到新视频后会写入 `data/pending_videos.json` 并自动提 PR；再交给 Gemini Agent 按 `AGENTS.md` 规范生成四语 `videos.json` 卡片，站长 1 分钟审核后 Merge。

### 2. 打包为独立站 + 接入评论按需翻译
- 下一步可将 `index.html` 迁移为 **Vite / Astro 静态工程**，直接从 `data/*.json` 构建输出独立的多语 SEO 页面（`/zh-hant/`、`/zh-hans/`、`/en/`、`/es/`）。
- 推荐托管：**Cloudflare Pages** 或 **Vercel**（绑定自定义域名，私有仓库也可直接自动部署，无需公开代码！）。
- 网友实时评论与按需翻译：用 **Cloudflare Workers + D1 + KV + Turnstile**，API Key 放 Worker 后端并缓存翻译结果。

### 3. Google AdSense 联动上线前检查清单
- [ ] 绑定独立域名（HTTPS）并确保站点已公开可访问
- [ ] 新增 **隐私政策（Privacy Policy）**、**使用条款与免责声明**、**关于与联系我们** 独立页面
- [ ] 将 `videos.json` / 工具箱拆出独立 URL，保证充足原创图文内容（提升过审率）
- [ ] 审核通过后填入 `data/site.config.json` 的 `adsense.client` / `slots`，并将 `ads.txt.example` 改名为 `ads.txt`
- [ ] 注意：**建议在打印样式 (`@media print`) 中隐藏广告位**，保持“纸本野外手冊”体验纯净

---

## 本地预览

无需安装任何依赖，直接用浏览器双击打开 `index.html`，或运行：

```bash
python3 -m http.server 8080
# 浏览器打开 http://localhost:8080
```
