# 浏览器扩展商店下载助手

**Browser Extension Store Downloader**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

> 在非官方浏览器中，从 Edge、Chrome、Opera、Firefox 扩展商店直接下载安装包（CRX / ZIP / XPI）。

---

## 简介

**浏览器扩展商店下载助手** 是一个用户脚本（UserScript），用于在非官方浏览器环境中，从主流扩展商店详情页直接下载扩展安装包，方便离线安装、备份、审计和学习研究。

本仓库为脚本原始仓库，核心源码为 `main.js`，版本 `3.4.0`，作者 **HISIN（FU8130）**，采用 MIT License 开源。

- 项目仓库：https://github.com/FU8130/BrowserExtensionDownloadAssistant
- Greasy Fork 发布页：https://greasyfork.org/scripts/590562

## 功能特性

- 支持从 Chrome、Edge、Firefox、Opera 扩展商店下载安装包
- 页面右下角自动显示悬浮下载按钮
- 支持油猴菜单命令下载当前页面扩展
- 谷歌 / Edge 商店支持输入 32 位扩展 ID 下载
- 支持 CRX → ZIP 转换（剥离 CRX 文件头）
- 下载失败自动重试，仍失败则打开下载地址兜底
- 支持 SPA 站点内跳转，无需刷新即可更新悬浮按钮
- 纯 JavaScript 用户脚本，无构建步骤，便于修改和二次开发

## 支持的商店与格式

| 扩展商店 | 页面匹配 | 输出格式 |
| --- | --- | --- |
| Chrome Web Store | `chromewebstore.google.com/detail/*`、`chrome.google.com/webstore/*` | CRX，可转 ZIP |
| Microsoft Edge Add-ons | `microsoftedge.microsoft.com/addons/*` | CRX，可转 ZIP |
| Firefox Add-ons (AMO) | `addons.mozilla.org/*` | XPI |
| Opera Add-ons | `addons.opera.com/*` | 默认保存为 CRX，实际以商店返回内容为准 |

> Firefox / Opera 使用扩展 slug，不是 32 位扩展 ID；输入 ID 下载仅支持谷歌商店和 Edge 商店。

## 安装

本脚本依赖 `GM_xmlhttpRequest` 和 `GM_registerMenuCommand`，**必须通过用户脚本管理器运行**，不能直接在浏览器控制台运行。

### 推荐：通过用户脚本管理器安装

1. 安装 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)。
2. 选择一种方式安装脚本：
   - 从 Greasy Fork 发布页安装：https://greasyfork.org/scripts/590562
   - 或在本仓库将 `main.js` 的内容粘贴到用户脚本管理器中并保存。
3. 确认脚本已启用。
4. 打开支持的扩展商店详情页，右下角会出现下载面板。

> 如果手动粘贴 `main.js`，脚本头部带有 Greasy Fork 的 `@downloadURL` / `@updateURL`，用户脚本管理器会按发布页检查更新。如需固定使用本仓库版本，可自行修改这两行。

## 使用

### 悬浮按钮

打开扩展商店详情页后，页面右下角会出现面板：

- **下载 CRX / XPI**：直接保存安装包
- **下载 ZIP**：对 CRX 做转换后保存 ZIP（Firefox 页面不显示此按钮）

### 油猴菜单

点击浏览器工具栏中的 Tampermonkey / Violentmonkey 图标，可使用：

- `⬇ 下载当前页面扩展 (CRX/XPI)`
- `📦 下载当前页面扩展 (ZIP)`
- `⬇ 输入扩展 ID 下载 (谷歌/Edge)`

### 输入扩展 ID 下载

仅支持谷歌商店和 Edge 商店。扩展 ID 为 32 位字母（a–p），例如：

`abcdefghijklmnopabcdefghijklmnop`

## 权限说明

脚本通过 `GM_xmlhttpRequest` 跨域请求以下域名：

- `edge.microsoft.com`
- `msedgeextensions.f.tlu.dl.delivery.mp.microsoft.com`
- `clients2.google.com`
- `clients2.googleusercontent.com`
- `storage.googleapis.com`
- `addons.mozilla.org`
- `addons.opera.com`

下载过程中若发生重定向到其他主机，可能需要补充 `@connect` 规则。

## 项目结构

- `main.js`：用户脚本源码
- `LICENSE`：MIT 许可证
- `README.md`：项目说明

## 开发

克隆仓库：

`git clone https://github.com/FU8130/BrowserExtensionDownloadAssistant.git`

进入目录：

`cd BrowserExtensionDownloadAssistant`

修改 `main.js` 后，在 Tampermonkey / Violentmonkey 中更新脚本，并到目标商店详情页测试。项目当前没有额外构建流程。

## 免责声明

本项目仅用于下载公开可获取的浏览器扩展安装包，便于离线安装、备份、审计和学习研究。

- 请遵守各扩展商店的服务条款和相关法律法规。
- 请尊重扩展作者的版权和许可协议。
- 本项目不用于绕过付费、授权、访问控制或其他限制。
- Chrome、Edge、Opera、Firefox 等名称和商标归其各自所有者所有。

## 贡献

欢迎提交 Issue 或 Pull Request。

- 问题反馈：https://github.com/FU8130/BrowserExtensionDownloadAssistant/issues
- 拉取请求：https://github.com/FU8130/BrowserExtensionDownloadAssistant/pulls

## License

本项目采用 [MIT License](./LICENSE) 开源。作者：**HISIN（FU8130）**。
