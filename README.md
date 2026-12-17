# Author · 自用网页版

面向个人使用的纯网页端小说创作工作台。本项目基于开源项目 Author（AGPL-3.0）精简而来，已与原仓库脱钩：不再同步上游，也不包含桌面端、移动端、官方账号云服务及自动更新。

## 现在包含什么

- **写作**：章节 / 分卷、富文本编辑器、大纲、设定集、写作模式、字数与 Token 统计、快照（时光机）。
- **AI**：OpenAI 兼容、Gemini、Claude 等模型配置，内联续写 / 润色、聊天侧栏、上下文与向量检索、联网搜索、浏览器朗读与自有 TTS。
- **数据**：浏览器 IndexedDB / localStorage 本地优先；项目存档导入导出，以及 TXT、Markdown、DOCX、EPUB、PDF 导出。
- **自有同步**：可选的 WebDAV（坚果云、123 云盘、NAS、Nextcloud 等）与同一局域网内的临时分享。
- **自托管**：本地 Node.js 运行，或使用附带的 Dockerfile / Docker Compose（可选 Caddy 自动 HTTPS）。

## 已经移除什么

- Electron 桌面壳、安装包配置、系统钥匙串、桌面网关、桌面自动更新及其测试。
- Android 原生应用入口、APK 下载菜单与移动端推广素材、图标。
- 官方 Author Cloud 账号注册登录、云同步、服务条款同意闸门、Firebase / Firestore 配置与官方客服群入口。
- 在线更新检查、源码在线更新接口、Vercel Analytics / Speed Insights 与 Vercel 专用构建路径。
- 上游发布流水线、OG 开源边界检查、密钥扫描器、多语言营销文档、备案与搜索收录模板等仓库维护内容。

> 浏览器窗口变窄时的响应式布局仍保留，方便在平板或手机浏览器中访问同一个自托管网页；这不是原生移动端代码。

## 快速开始

环境：Node.js 22+（推荐）与 npm 10+。

```powershell
# 在项目根目录执行
npm install

# 可选：配置服务端 AI 密钥或自托管选项
Copy-Item .env.example .env.local

# 开发模式
npm run dev
```

打开 <http://localhost:3000>。不配置服务端密钥也可以直接在应用内「设置 → API 配置」中填写自己的模型配置。

生产模式运行：

```powershell
npm run build
npm start
```

`npm run build` 会生成 `.next/standalone`，并在 postbuild 阶段检查构建产物没有带入 `.env`、私钥、日志或本地数据目录，随后把 `public` 与 `.next/static` 复制到独立运行目录。`npm start` 直接运行 `.next/standalone/server.js`。

## 常用命令

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 生产构建并执行 standalone 安全检查 |
| `npm start` | 启动生产构建 |
| `npm run lint` | 使用 ESLint 检查代码 |
| `npm test` | 运行保留的 Node 单元测试 |
| `npm run check` | 依次执行 lint、测试与生产构建 |

## 数据与密钥

- **默认数据位置**：当前浏览器的 IndexedDB / localStorage。浏览器按“协议 + 主机 + 端口”隔离数据，换地址或换浏览器后不会自动看到旧稿。清理站点数据前请先导出项目存档。
- **AI 配置**：在浏览器设置里填写的 Base URL、模型与 API Key 保存在该浏览器本地；TTS 临时密钥仅保存在当前标签页的 sessionStorage。服务端 `.env.local` 中配置的密钥不会发送到浏览器，但只能用于对应的固定服务端 Base URL。
- **可选服务端文件存储**：设置 `AUTHOR_ENABLE_FILE_STORAGE=1` 和项目目录外的绝对路径 `DATA_DIR` 后启用，仅适合可信的单用户部署。详见 [.env.example](.env.example)。
- **安全提醒**：本版本没有多用户账号和权限系统，面向自用。不要把未加认证的实例直接暴露公网；需要远程访问时在反向代理层增加 HTTPS 与访问控制。`AUTHOR_ALLOW_PRIVATE_NETWORK=1` 只应在可信的本机 / NAS 环境中开启。

## Docker 部署（可选）

仅本机访问：

```powershell
# 可选：复制 .env.example 为 .env 并填写配置
docker compose up -d --build
```

带域名与自动 HTTPS：把 [Caddyfile](Caddyfile) 中的 `author.example.com` 换成自己的域名，再执行：

```powershell
docker compose -f docker-compose.caddy.yml up -d --build
```

默认数据卷映射到项目下的 `data/`，已在 `.gitignore` 与 `.dockerignore` 中忽略。

## 目录概览

```text
app/
  api/            网页端 API 路由（AI、解析、TTS、存储、WebDAV、局域网）
  components/     编辑器、侧栏、设置、同步等界面
  lib/            存储、同步、AI、导入导出等纯逻辑
  locales/        中 / 英 / 俄界面文案
public/           品牌、图标、provider 图标、KaTeX 等静态资源
scripts/          standalone 构建产物安全检查
tests/            保留功能的 Node 测试
```

## 许可与来源

本项目继承原项目的 AGPL-3.0 许可证，见 [LICENSE](LICENSE)。原项目版权归其作者所有；为个人使用进行的删改不改变原许可证义务。Git 历史仍保留用于追溯，但已移除指向原仓库的 Git 远端，后续只在本仓库独立开发。
