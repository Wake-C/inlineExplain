<div align="center">

<img src="frontend/brand-icon.png" width="84" height="84" alt="Peekturn Desktop 图标">

<h1>Peekturn Desktop</h1>

**macOS 屏幕取词与上下文解释工具，鼠标指到英文词按快捷键直接看释义与发音**

中文 · [English](README.en.md) · [项目主页](https://wake-c.github.io/zh/projects/peekturn-desktop/)

<p>
  <a href="https://github.com/Wake-C/inlineExplain/releases/latest"><img src="https://img.shields.io/badge/release-v0.2.0-0066DC?style=flat-square" alt="最新版本 v0.2.0"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-425268?style=flat-square" alt="Apache-2.0 许可证"></a>
  <img src="https://img.shields.io/badge/macOS-15%2B%20Apple%20Silicon-425268?style=flat-square" alt="macOS 15+ Apple Silicon">
</p>

</div>

<p align="center">
  <img src="docs/images/zh-popover-light.png" width="48%" alt="Peekturn Desktop 浅色浮窗，结合河流语境解释 bank">
  <img src="docs/images/zh-popover-dark.png" width="48%" alt="Peekturn Desktop 深色浮窗，结合河流语境解释 bank">
</p>

## 功能

- **屏幕取词**：指向网页、PDF 或视频字幕里的单词，按 Option+S 直接识别，不用选中或复制
- **语境解释**：截取鼠标附近可见句子发给模型，给出当前句意、音标、例句和近反义词
- **本地识别**：屏幕截图只留在内存，由本机 Apple Vision OCR 解析，不落盘不记录
- **发音朗读**：点词头喇叭播有道美音，不可用时回退 macOS 语音，例句使用 macOS 语音
- **不抢焦点**：浮窗为无焦点面板，保持原应用输入焦点和全屏空间，按 Escape 或点外部关闭
- **自备模型**：默认支持 DeepSeek，也可填 OpenAI、OpenRouter 或兼容 Chat Completions 的地址

## 快速开始

支持 macOS 15 及以上 Apple Silicon 设备，需要自备模型 API Key。

1. 从 [Releases](https://github.com/Wake-C/inlineExplain/releases/latest) 下载 DMG，拖到**应用程序**文件夹后打开。
2. 点击菜单栏图标打开**设置**，选预设并填模型和 API Key，Key 只存 macOS 钥匙串。
3. 允许**屏幕录制**权限。系统提示重启时，退出并重新打开。
4. 鼠标指向英文词按 `Option+S`。快捷键冲突时，在设置中改为 `Option+Shift+S`。

设置里同时提供浅色、深色与跟随系统主题，中英文解释分别保存自定义 Prompt，自动朗读单词默认关闭。

<p align="center">
  <img src="docs/images/zh-settings.png" width="520" alt="Peekturn Desktop 中文设置界面">
</p>

<details>
<summary><strong>首次打开提示与签名说明</strong></summary>

<br>

发布包使用自签名证书，尚未经过 Apple 公证。仅在信任本项目和下载来源时，前往**系统设置 → 隐私与安全性 → 仍要打开**。

从 0.1.6 及更早的 ad-hoc 签名版本升级，可能需要重新授予屏幕录制权限。新版采用固定签名身份，跨版本权限保留仍需实机验证。更新不会清除已保存的模型设置。

</details>

<details>
<summary><strong>数据流向与使用边界</strong></summary>

<br>

| 内容 | 处理方式 |
| :--- | :--- |
| 屏幕截图 | 仅按快捷键时采集，本机 Apple Vision OCR 识别，只留在内存中 |
| 单词和上下文 | 发送给你配置的模型服务，用于生成解释 |
| 单词发音 | 手动播放或开启自动朗读后，将单个英文词发给有道词典免 Key 非官方接口 |
| API Key | 仅存 macOS 钥匙串，按服务来源隔离，不写入配置文件 |

应用不保存或记录截图、阅读文字和解释结果。有道接口的可用性不受本项目控制。

受保护视频、过小文字和复杂排版可能无法识别，模型解释也可能出错。目前支持单个英文词，暂不支持短语选择、阅读历史、单词卡片或自动更新。

</details>

<details>
<summary><strong>从源码构建与开发</strong></summary>

<br>

环境要求：macOS 15+（Apple Silicon）、Xcode Command Line Tools、Python 3、Node.js 18+ 和 `go.mod` 中声明的 Go 版本。

```sh
./scripts/build.sh    # 构建并签名本地 .app
./scripts/test.sh     # 运行前端、Go、Swift 及 Apple Vision OCR 检查
./scripts/package.sh  # 生成发布用 DMG 与校验文件
```

更多说明见 [开发指南](docs/development.md)、[架构](docs/architecture.md) 和 [打包与发布](docs/releasing.md)。

</details>

## 许可证

除 [NOTICE](NOTICE) 列出的第三方依赖（含 MIT 协议的 Phosphor Icons）外，Peekturn Desktop 采用 [Apache License 2.0](LICENSE)。
