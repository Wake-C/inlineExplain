<div align="center">

<img src="frontend/brand-icon.png" width="76" height="76" alt="Peekturn Desktop 淡奶油层叠纸艺探头小猫应用图标">

# Peekturn Desktop

**在任何应用里，连同上下文一起读懂英文单词。**

**简体中文** · [English](README.en.md) · [项目主页 ↗](https://wake-c.github.io/zh/projects/peekturn-desktop/) · [下载 macOS 版 ↗](https://github.com/Wake-C/inlineExplain/releases/latest) · [快速开始](#快速开始) · [隐私](#哪些内容会离开你的-mac)

<sub>macOS 15+ · Apple Silicon · 自备模型 API Key · Apache-2.0</sub>

</div>

<p align="center">
  <img src="docs/images/zh-popover-light.png" width="48%" alt="Peekturn Desktop 浅色浮窗（Crystal Liquid Glass），结合河流语境解释 bank。">
  <img src="docs/images/zh-popover-dark.png" width="48%" alt="Peekturn Desktop 深色浮窗（Focus Dark），结合河流语境解释 bank。">
</p>

<p align="center"><sub>实机前端渲染 · 浅色 Crystal Liquid Glass 与深色 Focus Dark 浮窗</sub></p>

鼠标指向一个英文单词，按 <kbd>⌥</kbd> <kbd>S</kbd>。Peekturn Desktop 从屏幕上识别**这个词和附近的句子**，在原文旁直接解释它在当前语境中的意思。无需浏览器插件，也不用先选中或复制。

## 阅读留在原来的地方

网页、PDF、文档，或视频里当前可见的英文字幕，都可以作为取词来源。Peekturn Desktop 通过屏幕截图和本机 Apple Vision OCR 识别文字；能否识别取决于文字是否可见、清晰且允许截图。

| 你做的事 | Peekturn Desktop 做的事 |
| :--- | :--- |
| 指向一个英文单词，按 **Option+S** | 识别鼠标下的词，以及它周围可见的文字 |
| 看原文旁的解释 | 结合附近的句子说明词义，附上音标、例句和近反义词 |
| 按 **Escape** 或点击外部 | 收起卡片，继续阅读 |

释义卡片采用单屏免滚动的编排布局，搭配 **Crystal Liquid Glass** 浅色毛玻璃与 **Focus Dark** 深色主题，图标使用 MIT 协议的 **Phosphor Icons**（Regular + Fill 双字重）。浮窗保持原应用焦点，全屏阅读时也不会切走空间。它只读取屏幕上可见的语境，不会读取整篇文档或屏幕外的句子。

## 想听发音，点一下

- 词头旁的喇叭播放有道词典美音，服务不可用时自动退回 macOS 语音。
- 设置中的**自动朗读单词**可在取词时播放发音，默认关闭。
- 例句也能朗读，使用 macOS 语音。
- 解释默认简体中文，可随时切换英文。两种语言分别保存自定义 Prompt。

## 快速开始

1. [下载 DMG](https://github.com/Wake-C/inlineExplain/releases/latest)，将应用拖到**应用程序（Applications）**文件夹，再从那里打开。
2. 点击菜单栏图标打开**设置**，选择服务预设并填写模型和 API Key。默认是 `https://api.deepseek.com` 和 `deepseek-chat`，也支持 OpenAI、OpenRouter 及其他兼容 Chat Completions 的 HTTPS 服务或本机 `localhost` HTTP 服务。模型服务可能收费。
3. 授予**屏幕录制**权限。如果 macOS 提示需要重启，退出并重新打开应用。
4. 鼠标指向英文单词，按 **Option+S**。快捷键冲突时，可在设置中改为 **Option+Shift+S**。

<p align="center">
  <img src="docs/images/zh-settings.png" width="540" alt="Peekturn Desktop 中文设置界面，展示解释服务预设、钥匙串 API Key 状态、外观主题和屏幕录制权限。">
</p>

> **macOS 首次打开提示**
>
> 发布包使用自签名证书，尚未通过 Apple 公证。仅在信任本项目及下载来源时，前往**系统设置 → 隐私与安全性 → 仍要打开**。
>
> 从 0.1.6 及以前的 ad-hoc 签名版本升级，可能需要重新授予屏幕录制权限。新版使用固定签名身份，跨版本权限保留仍需实机验证。更新不会清除已保存的模型服务设置。

## 哪些内容会离开你的 Mac？

| 内容 | 处理方式 |
| :--- | :--- |
| 屏幕截图 | 仅按快捷键时采集，在本机 Apple Vision OCR 识别，只保留在内存中 |
| 单词和一小段上下文 | 发送给你配置的模型服务，用于生成解释 |
| 单词发音 | 手动播放或开启自动朗读后，将单个英文词发送给有道词典的免 Key 非官方接口 |
| API Key | 仅存于 macOS 钥匙串，按服务来源隔离，不写入配置文件 |

应用不保存或记录截图、阅读文字和解释结果。有道接口的可用性不受本项目控制。

**使用边界：**受保护的视频、过小的文字和复杂排版可能无法识别，模型解释也可能出错。目前支持单词取词，暂不支持短语选择、阅读历史、单词卡片或自动更新。

## 开发

[开发指南](docs/development.md) · [架构](docs/architecture.md) · [打包与发布](docs/releasing.md)

在 macOS 15+（Apple Silicon）上安装 Xcode Command Line Tools、Python 3、Node.js 18+ 和 `go.mod` 中声明的 Go 版本后，可在仓库根目录执行：

```sh
./scripts/build.sh    # 构建并签名本地 .app
./scripts/test.sh     # 运行前端、Go、Swift 及 Apple Vision OCR 检查
./scripts/package.sh  # 生成发布用 DMG 与校验文件
```

## 许可证

除 [NOTICE](NOTICE) 中列出的开源依赖（包括 MIT 协议的 Phosphor Icons 等第三方库）外，Peekturn Desktop 采用 [Apache License 2.0](LICENSE)。第三方库保留各自的许可证条款。
