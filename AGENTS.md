# AGENTS.md — Gemini Agent 维护规范

本仓库是 **生存狂-Rock（@生存狂-Rock）** 的城市安全屋档案馆。设计目标：**数据与页面分离、四语精准一致、零误发安全事故**。

## 1. 可编辑范围（安全边界）
- **优先只修改 `data/` 下的 JSON 文件**：
  - `data/videos.json`：影片知识档案（1 支视频 = 1 条对象）
  - `data/gear.json`：装备避坑榜条目
  - `data/pending_videos.json`：RSS 自动抓取的待处理新片队列（整理进 `videos.json` 后移除对应项）
  - `data/site.config.json`：仅在用户明确要求时更新站点 URL、Worker 地址或 AdSense 配置
- **禁止未经确认就修改**：核心计算逻辑（电源损耗时率、饮水消毒配比、高海拔煮沸时长、罐头红线逻辑）以及 `adsense.enabled` 开关。
- **严禁直接向 `main` 盲发**：涉及新内容整理时，优先提交 Pull Request 给站长做 1 分钟人工审核。

## 2. 四语字段与专业术语表
每条 `videos.json` 与 `gear.json` 内容都必须完整包含四个语种键：
- `zh-Hant`（繁体中文，台港澳习惯）
- `zh-Hans`（简体中文，大陆/新马习惯）
- `en`（英文，自然务实，避免机翻腔）
- `es`（西班牙文，中性国际西语）

核心术语统一译法：
| 繁中 | 簡中 | English | Español |
| :--- | :--- | :--- | :--- |
| 智商稅 | 智商税 | Overpriced trap / Hype tax | Trampa de sobreprecio |
| 信號靜默 | 信号静默 | Signal silence (OPSEC) | Silencio de señal |
| 戶外電源 | 户外电源 | Portable power station | Estación de energía portátil |
| 高壓滅菌罐頭 | 高压灭菌罐头 | Pressure canning | Conserva en olla a presión / autoclave |
| 離線加密通訊 | 离线加密通讯 | Off-grid encrypted mesh | Red cifrada sin conexión |
| 先進先出輪換 | 先进先出轮换 | FIFO rotation | Rotación FIFO |

## 3. 安全审核红线（PR 描述中必须显式标注）
若新视频涉及以下任何主题，PR 正文中必须单独列出「待站长核对项」：
1. 肉类/低酸食品罐头灭菌温度、压力或保存期限
2. 饮水消毒化学配比或浓度
3. 各地区无线电 / LoRa 合法频段与发射功率
4. 涉及具体品牌型号的评测结论或联盟购买链接

## 4. 校验步骤
每次更新后运行：
```bash
node -e "for (const f of ['data/site.config.json','data/videos.json','data/gear.json']) JSON.parse(require('fs').readFileSync(f,'utf8')); console.log('JSON OK');"
```
