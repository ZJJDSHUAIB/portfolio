# 张君杰 · 数据驱动运营作品集

> 用户理解 × 数据分析 × 生命周期 × 策略设计 × 实验验证

**2027 届 · 安徽建筑大学 · 信息与计算科学**

求职方向:游戏运营 / 数据运营 / 用户运营 / 策略运营

---

## 线上作品集

📌 [https://zjjdshuaib.github.io/portfolio/](https://zjjdshuaib.github.io/portfolio/)

点击上方链接查看完整作品集(含全部图表与交互页面)。本仓库为作品集源码 + 分析脚本。

GitHub Pages 从 `main` 分支根目录发布。仓库根目录中的 `index.html`、`works/`、`css/`、`js/`、`assets/` 与 `files/` 即为线上站点文件。

---

## 项目一览

| # | 项目 | 证明能力 | 源码 |
|---|---|---|---|
| 01 | [用户行为分层与运营机会识别(PUBG)](https://zjjdshuaib.github.io/portfolio/works/pubg.html) | 数据分析 / 行为分层 | [脚本](scripts/pubg/) |
| 02 | [用户留存与流失风险分析(Cookie Cats)](https://zjjdshuaib.github.io/portfolio/works/retention.html) | 生命周期 / 留存 / AB | [脚本](scripts/retention/) |
| 03 | [用户生命周期与复购分析(Olist)](https://zjjdshuaib.github.io/portfolio/works/olist.html) | 通用方法论 / RFM | [脚本](scripts/olist/) |
| 04 | [三角洲新赛季中段激活运营方案](https://zjjdshuaib.github.io/portfolio/works/ops-plan.html) | 活动运营落地 | — |
| 05 | [三角洲行动 · 游戏运营拆解](https://zjjdshuaib.github.io/portfolio/works/delta.html) | 游戏理解 / 行业认知 | — |

---

## 我的能力

**数据分析**:Python(pandas/numpy)· SQL(多表 JOIN、窗口函数)· Excel(透视/VLOOKUP)

**运营分析**:用户分层 · RFM · 生命周期 · 留存(D1/D7) · 漏斗 · AB 测试 · ROI

**AI 工具**:熟练使用 Claude Code 等 AI 工具高效完成数据清洗、分析与报表产出

**游戏理解**:长期游玩 FPS(CS、三角洲)与 MOBA,能拆解游戏运营设计

---

## 实习经历

**安徽创意悦动文化传媒(本地生活)· 用户运营实习**
- 沉默用户高价值召回:RFM 圈选 4.2 万流失客群,AB 实验回流率 17.9%(对照组 9.1%),GMV 45 万,ROI 1:1.6
- 新用户首单留存优化:Push 文案 AB 测试点击率 +44%,新客次日留存 31%→38%

---

## 本地开发

需要 Node.js 18+ 与 Python 3。

```bash
npm install
npm run build    # 由 src/ 生成根目录静态页面
npm run check    # 构建 + 链接/内容/HTML 校验
npm run serve    # http://localhost:4173
```

页面源文件在 `src/pages/`,共用的页头、导航、Hero 与页脚在 `src/partials/`。修改内容后请运行 `npm run build`,并提交生成后的根目录 HTML,以便 GitHub Pages 继续从 `main` `/` 发布。

---

## 仓库结构

```
src/                 页面源文件与共用布局
index.html, works/   GitHub Pages 发布用静态页面
css/                 Halo 设计系统与作品集样式
js/                  站点交互与 MoltenMetal 背景
assets/              图表与站点图标
files/               可下载交付物
scripts/             公开数据集分析脚本
tools/               构建与校验脚本
```

---

## 说明

本仓库代码为公开数据集分析(PUBG/Cookie Cats/Olist),结论基于数据,运营方案为业务假设,未伪装为真实线上实验结果。
