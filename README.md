# 浏览器扩展下载助手

**Browser Extension Download Assistant**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/FU8130/BrowserExtensionDownloadAssistant?style=social)](https://github.com/FU8130/BrowserExtensionDownloadAssistant)

> 在非官方浏览器中，从 Edge、Chrome、Opera、Firefox 扩展商店直接下载扩展安装包（CRX / ZIP / XPI）。

---

## 简介

**浏览器扩展下载助手** 是一个用于下载浏览器扩展商店安装包的脚本工具。它可以帮助你在非官方浏览器环境中，从主流扩展商店获取扩展安装包，方便离线安装、备份、审计和学习研究。

项目核心逻辑位于 [`main.js`](./main.js)，无复杂构建依赖，使用 MIT License 开源。

## 功能特性

- 支持从多个浏览器扩展商店下载安装包
- 支持常见扩展包格式：`CRX`、`ZIP`、`XPI`
- 适用于非官方浏览器环境
- 纯 JavaScript 实现，核心文件为 `main.js`
- 轻量、无构建步骤，便于修改和二次开发
- MIT 开源许可

## 支持的商店与格式

| 扩展商店 | 输出格式 |
| --- | --- |
| Chrome Web Store | CRX |
| Microsoft Edge Add-ons | CRX |
| Opera Add-ons | CRX / ZIP（以商店实际提供为准） |
| Firefox Add-ons | XPI |

> 实际输出格式可能因商店页面、扩展类型和浏览器策略而有所不同。

## 安装与运行

当前仓库核心文件为 `main.js`。你可以根据实际运行环境选择以下方式之一。

### 方式一：用户脚本管理器

如果 `main.js` 已适配用户脚本管理器，可使用 Tampermonkey、Violentmonkey 等工具：

1. 安装 Tampermonkey 或 Violentmonkey。
2. 新建一个用户脚本。
3. 将 `main.js` 的内容粘贴到脚本编辑器中。
4. 保存并启用脚本。
5. 打开目标扩展商店详情页，按脚本提示使用。

### 方式二：浏览器开发者工具

也可以直接在扩展商店详情页运行脚本：

1. 打开目标扩展的商店详情页。
2. 按 `F12` 打开开发者工具，切换到 Console。
3. 将 `main.js` 的内容粘贴到控制台并运行。
4. 根据脚本输出或提示完成下载。
5. 在浏览器下载目录中查看安装包。

> 部分浏览器会限制向控制台粘贴代码，可能需要按页面提示输入允许粘贴的指令。具体交互以 `main.js` 的实际实现为准。

## 使用步骤

1. 打开 Chrome、Edge、Opera 或 Firefox 扩展商店中的目标扩展详情页。
2. 运行 `main.js`。
3. 等待脚本解析并触发下载。
4. 在下载目录中检查生成的 `CRX`、`ZIP` 或 `XPI` 文件。
5. 根据需要用于离线安装、备份或审计。

## 项目结构

```text
.
├── main.js      # 核心脚本
├── LICENSE      # MIT 许可证
└── README.md    # 项目说明
```

## 开发

```bash
git clone https://github.com/FU8130/BrowserExtensionDownloadAssistant.git
cd BrowserExtensionDownloadAssistant
```

修改 `main.js` 后，在目标扩展商店页面进行测试即可。项目当前没有额外构建流程。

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

本项目采用 [MIT License](./LICENSE) 开源。
