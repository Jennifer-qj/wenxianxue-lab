# 文献学实验室 · Wenxianxue Lab

[![Deploy to GitHub Pages](https://github.com/Jennifer-qj/wenxianxue-lab/actions/workflows/deploy.yml/badge.svg)](https://github.com/Jennifer-qj/wenxianxue-lab/actions/workflows/deploy.yml)
[![Quality checks](https://github.com/Jennifer-qj/wenxianxue-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/Jennifer-qj/wenxianxue-lab/actions/workflows/ci.yml)

一个面向汉语言文学专业本科生、文献学初学者与感兴趣公众的互动学习网站。作者：王启嘉，北京师范大学文理学院，汉语言文学（辅修数字人文）。

可从古籍图解、十四章阅读、主题路径或练习题库开始学习。

项目参考杜泽逊《文献学概要（修订本）》，发布原创整理、图示和练习。十四章已收录；当前 9/143 个学习单元完成纸本核验，其余 134 个单元完成文字稿预对读，仍待纸本复核。

## 三分钟体验

如果第一次来，不必先读完功能清单：

1. 打开[十分钟项目导览](https://jennifer-qj.github.io/wenxianxue-lab/tour/)，用前 3 分钟经历一次“猜测—证据—修订”。
2. 进入[第五章·文献的版本](https://jennifer-qj.github.io/wenxianxue-lab/chapters/ch05/)，查看一章怎样被拆成知识、证据与任务。
3. 打开[知识图谱](https://jennifer-qj.github.io/wenxianxue-lab/graph/)，选择“一条版本判断怎样成立”，沿问题而不是沿目录浏览。
4. 想直接看最终学习产物，可以打开[只读示例成果册](https://jennifer-qj.github.io/wenxianxue-lab/progress/?welcome=0&portfolio=sample#portfolio)。

## 项目目标

1. 将《文献学概要》的全书知识转化为可探索、可练习、可复习的学习系统。
2. 通过知识图谱、互动实验和原创内容，展示对文献学知识的再组织与数字化表达。

## 项目由什么组成

| 模块 | 读者可以做什么 | 当前规模 |
| --- | --- | ---: |
| 全书学习系统 | 沿 7 条路径或 14 章学习，在章内完成导读、研读、练习与复盘 | 143 个学习单元、154 道练习 |
| 知识探索 | 检索概念、拖动图谱、筛选关系，并沿问题导览或最短路径理解跨章联系 | 176 个概念、98 条关系 |
| 互动实验 | 做版本鉴定、四部分类、校勘、谱系推理与跨章案卷；写下理由、边界和信心，而非只选答案 | 9 项技能实验、15 个章节案例、2 项跨章案卷 |
| 个人学习档案 | 保存错题、札记、收藏、实验草稿与复盘；可选择加密云备份，用私人恢复码换设备继续 | 默认本地保存，可导入导出；云服务使用免费额度 |
| 公开校对 | 在全书指挥台按优先级、章节和本机进度筛选134项任务，再进入具体单元核对、记录、导出或导入复核包；反馈入口可下载证据包 | 14 章复核工作台、1 个跨章总队列 |

每个公开学习单元都有稳定标识、来源身份和复核状态。当前功能完整度不等于学术核验完成度；[内容审计页](https://jennifer-qj.github.io/wenxianxue-lab/audit/)会公开二者的差别。

## 质量与隐私

- 发布前自动检查内容结构、学术状态、站内链接、关键学习旅程、构建体积、加密隔离与版本冲突测试。
- 学习记录默认只留在当前浏览器，不设实名账号、不做用户画像。主动开启云备份后，AES-GCM 加密档案存入 Cloudflare D1；恢复码仅由读者保管，不进入备份文件或云数据库。
- 云档案通过原子版本检查防止多设备静默覆盖，恢复/替换前保留安全副本。免费额度耗尽或断网时本地保存不受影响；云档案目前限制 500KB，文件备份上限 2MB。
- 学习档案支持 v1—v5 迁移、损坏检测和写入失败回滚；重要阶段仍建议主动导出。恢复码丢失不能通过邮箱找回；恢复码泄露者能访问或删除对应档案。
- 访问次数仅在读者主动同意后统计；云档案数量不等于用户人数。基础设施仍可能处理网络运行所必需的数据。
- 网站不保存原书 OCR、扫描件或大段转录；详情见 [RIGHTS.md](./RIGHTS.md)。

## 在线入口

- 网站首页：https://jennifer-qj.github.io/wenxianxue-lab/
- 十分钟项目导览：https://jennifer-qj.github.io/wenxianxue-lab/tour/
- 作者手记：https://jennifer-qj.github.io/wenxianxue-lab/story/
- 使用指南：https://jennifer-qj.github.io/wenxianxue-lab/guide/
- 更新日志与开放数据：https://jennifer-qj.github.io/wenxianxue-lab/updates/
- 个人学习工作台：https://jennifer-qj.github.io/wenxianxue-lab/notebook/
- 十四章个人成果册：https://jennifer-qj.github.io/wenxianxue-lab/progress/#portfolio
- 学术内容审计：https://jennifer-qj.github.io/wenxianxue-lab/audit/
- 参与共校：https://jennifer-qj.github.io/wenxianxue-lab/contribute/
- 第二章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch02/
- 第三章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch03/
- 第四章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch04/
- 第五章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch05/
- 第六章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch06/
- 第七章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch07/
- 第八章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch08/
- 第九章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch09/
- 第十章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch10/
- 第十一章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch11/
- 第十二章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch12/
- 第十三章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch13/
- 第十四章纸本复核工作台：https://jennifer-qj.github.io/wenxianxue-lab/review/ch14/
- 参与用户测试：https://jennifer-qj.github.io/wenxianxue-lab/usability/
- 汇总用户测试：https://jennifer-qj.github.io/wenxianxue-lab/usability/results/
- 完整制作方法：https://jennifer-qj.github.io/wenxianxue-lab/making-of/
- 项目展示：https://jennifer-qj.github.io/wenxianxue-lab/showcase/
- 无障碍说明：https://jennifer-qj.github.io/wenxianxue-lab/accessibility/

## 后续维护

- 继续依据纸本逐条核验页码与学术表述
- 扩充跨章关系、实验反馈层次和高质量案例材料

## 纠错、引用与维护

- 内容或网站问题请使用 [GitHub Issues](https://github.com/Jennifer-qj/wenxianxue-lab/issues/new/choose)。
- 提交修改前请阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)。
- 项目引用信息见 [CITATION.cff](./CITATION.cff)。
- 代码、原创内容与第三方材料的使用边界见 [RIGHTS.md](./RIGHTS.md)。
- 本地学习数据与安全问题的处理方式见 [SECURITY.md](./SECURITY.md)。
- Pull Request 会自动执行内容门禁、233 页公开页面审计、构建、断链检查和测试；依赖更新由 Dependabot 按月检查。

## 版权与内容原则

本项目参考杜泽逊《文献学概要（修订本）》，但不是该书的在线电子版。

- 不在公开仓库保存原书 OCR、扫描件或大段逐字转录。
- 网站内容以原创概括、评论、互动案例和自制图示为主。
- 仅经纸本核验的页码作为公开引用锚点；待核验内容会明确标记状态。
- 当前仓库未声明开放许可。公开访问不等于自动允许复制、改编或再发布；具体边界见 [RIGHTS.md](./RIGHTS.md)。

原书文字、图片及其他第三方材料的权利归各自权利人所有。本项目与原书作者、出版社不存在官方隶属或授权关系。

## 本地开发

```bash
pnpm install
pnpm dev
```

## 构建

```bash
pnpm build
```

推送至 `main` 后，GitHub Actions 将自动构建并部署到 GitHub Pages。
