'use client';

import { useState } from 'react';
import { useI18n } from '../lib/useI18n';
import { downloadDiagnosticReport, recordDiagnosticEvent } from '../lib/diagnostics';

/**
 * 自用网页版内置帮助：只说明当前实际保留的本地写作、AI、导出与 WebDAV/局域网功能。
 * 不再包含官方账号、客户端下载、社区或在线更新说明。
 */
const SECTIONS = {
    zh: [
        {
            id: 'start',
            title: '快速开始',
            body: (
                <>
                    <h2>快速开始</h2>
                    <p>Author 是本地优先的小说创作工具。作品默认保存在当前浏览器的 IndexedDB / localStorage 中，不会自动上传到任何官方服务。</p>
                    <h3>配置 AI</h3>
                    <ol>
                        <li>打开左下角「设置」→「API 配置」，填写服务商、Base URL、模型和 API Key，并点击测试连接。</li>
                        <li>也可以在服务端 <code>.env.local</code> 中配置 <code>API_KEY</code> / <code>API_BASE_URL</code> / <code>API_MODEL</code> 等变量，由本应用的服务端路由代发请求。</li>
                        <li>使用服务端密钥时必须同时配置固定的服务端 Base URL；在浏览器中填写的密钥优先于服务端密钥。</li>
                    </ol>
                    <h3>开始写作</h3>
                    <ul>
                        <li>在左侧边栏新建章节、分卷，直接富文本编辑；格式工具在编辑器顶部。</li>
                        <li>选中文字或按 <strong>Ctrl+J</strong> 使用内联 AI；右上角「AI」打开聊天侧栏。</li>
                        <li>左侧边栏提供设定集、大纲、快照（时光机）、导出与存档/读档。</li>
                    </ul>
                    <blockquote>数据默认只在本浏览器中。清理站点数据、更换浏览器或设备前，请先导出项目存档。</blockquote>
                </>
            ),
        },
        {
            id: 'ai',
            title: 'AI 与上下文',
            body: (
                <>
                    <h2>AI 与上下文</h2>
                    <p>AI 请求会参考你选择的章节、设定、记忆组与写作模式。可在 AI 侧栏中调整上下文引用；设定越多，越适合开启向量检索。</p>
                    <h3>模型配置</h3>
                    <ul>
                        <li>支持 OpenAI 兼容、Gemini、Claude 以及兼容接口，具体以设置页可选项为准。</li>
                        <li>API Key 保存在当前浏览器本地；TTS 的临时密钥只放在当前标签页的 sessionStorage，关闭标签页即清除。</li>
                        <li>需要连接本机或局域网模型时，在可信的自部署环境中设置 <code>AUTHOR_ALLOW_PRIVATE_NETWORK=1</code>，不要在公网实例上开启。</li>
                    </ul>
                    <h3>朗读</h3>
                    <p>编辑器支持浏览器系统语音；也可在朗读音源设置中配置自己的 OpenAI 兼容、Gemini 或自定义 TTS 服务。</p>
                    <h3>联网搜索</h3>
                    <p>可在 AI 侧栏开启联网搜索；搜索配置与密钥只保存在本机，请自行确认服务商额度与隐私条款。</p>
                </>
            ),
        },
        {
            id: 'backup',
            title: '数据与备份',
            body: (
                <>
                    <h2>数据与备份</h2>
                    <ul>
                        <li><strong>浏览器本地</strong>：章节、设定、快照、聊天记录、Token 统计与设置默认保存在当前浏览器。</li>
                        <li><strong>存档 / 读档</strong>：左侧边栏可导出整个项目为 JSON 存档，并重新导入恢复；也支持导出 TXT、Markdown、DOCX、EPUB、PDF。</li>
                        <li><strong>时光机</strong>：自动或手动快照保存在本机，可用于找回误删或损坏的章节。</li>
                        <li><strong>服务端文件存储</strong>：仅可信单用户自部署可选。设置 <code>AUTHOR_ENABLE_FILE_STORAGE=1</code> 与项目目录以外的绝对路径 <code>DATA_DIR</code> 后，服务端会额外保存可同步数据。</li>
                    </ul>
                    <blockquote>不要把 <code>DATA_DIR</code> 指向源码目录或公开静态目录；浏览器数据与服务端文件存储互不替代，重要稿件请定期导出存档。</blockquote>
                </>
            ),
        },
        {
            id: 'sync',
            title: '同步与迁移',
            body: (
                <>
                    <h2>同步与迁移</h2>
                    <p>网页版只提供可选的自有同步，不包含官方账号云同步。</p>
                    <h3>WebDAV</h3>
                    <ul>
                        <li>左侧同步按钮 → WebDAV，可配置坚果云、123 云盘或自建 NAS / Nextcloud。</li>
                        <li>可保存配置、测试连接、查看同步队列、手动推送/拉取；启用后会按队列自动同步。</li>
                        <li>WebDAV 应用密码只保存在当前浏览器，不参与同步。</li>
                    </ul>
                    <h3>局域网</h3>
                    <ul>
                        <li>由当前网页服务在内存中创建临时分享，链接仅在服务运行且未过期时有效。</li>
                        <li>同一局域网的另一台设备用浏览器打开分享链接，或粘贴链接/分享码/同步快照即可导入。</li>
                        <li>NAS 或 Docker 部署时，请确认分享地址使用另一台设备可访问的 IP 或域名。</li>
                    </ul>
                    <blockquote>同步采用后写入优先，建议同一时间只在一台设备编辑同一部作品；覆盖前可先创建快照或导出存档。</blockquote>
                </>
            ),
        },
        {
            id: 'faq',
            title: '常见问题',
            body: (
                <>
                    <h2>常见问题</h2>
                    <h3>AI 请求失败或提示未配置密钥</h3>
                    <ul>
                        <li>检查设置中的服务商、模型名、Base URL、API Key 以及账户余额。</li>
                        <li>使用服务端密钥时，确认对应的环境变量与固定的 Base URL 已设置，并重启服务。</li>
                        <li>连接本机模型或 HTTP 代理需显式开启 <code>AUTHOR_ALLOW_PRIVATE_NETWORK=1</code>。</li>
                    </ul>
                    <h3>换了端口、域名或浏览器后数据不见了</h3>
                    <p>浏览器按来源（协议、主机、端口）隔离本地数据。请使用固定访问地址，或通过项目存档、WebDAV、局域网迁移。</p>
                    <h3>需要公网访问吗</h3>
                    <p>本版本面向自用，没有多用户权限系统。若暴露到公网，请自行在反向代理层增加 HTTPS 与访问控制，且不要开启私有网络访问。</p>
                </>
            ),
        },
        {
            id: 'about',
            title: '诊断与关于',
            body: (
                <>
                    <h2>诊断与关于</h2>
                    <p>Author 自用网页版：仅保留浏览器端写作、AI、本地存储、导出与可选的自有同步。基于原作者开源项目修改，继续遵循 AGPL-3.0 许可证。</p>
                    <p>遇到界面或保存异常时，可导出诊断日志（自动脱敏 API Key、Token、密码和公网 IP）用于自行排查。</p>
                </>
            ),
        },
    ],
    en: [
        {
            id: 'start',
            title: 'Getting Started',
            body: (
                <>
                    <h2>Getting Started</h2>
                    <p>Author is a local-first writing workspace. Your work is stored in this browser&apos;s IndexedDB / localStorage by default and is never uploaded to an official service automatically.</p>
                    <h3>Configure AI</h3>
                    <ol>
                        <li>Open Settings → API Configuration, enter a provider, base URL, model and API key, then test the connection.</li>
                        <li>Alternatively, set <code>API_KEY</code>, <code>API_BASE_URL</code> and <code>API_MODEL</code> in <code>.env.local</code> so the built-in server routes call the provider.</li>
                        <li>A server-side key requires a fixed server-side base URL. Keys entered in the browser take precedence.</li>
                    </ol>
                    <h3>Write</h3>
                    <ul>
                        <li>Create chapters and volumes from the left sidebar and write in the rich-text editor.</li>
                        <li>Press <strong>Ctrl+J</strong> for inline AI, or open the AI sidebar from the top-right button.</li>
                        <li>Use the sidebar for the story bible, snapshots, exports, and project save/load.</li>
                    </ul>
                    <blockquote>Data lives in this browser. Export a project archive before clearing site data or changing browsers/devices.</blockquote>
                </>
            ),
        },
        {
            id: 'ai',
            title: 'AI & Context',
            body: (
                <>
                    <h2>AI &amp; Context</h2>
                    <p>Requests can reference selected chapters, settings, memory groups and writing mode. Configure a provider in Settings.</p>
                    <ul>
                        <li>API keys stay in this browser. Temporary TTS keys live only in sessionStorage for the current tab.</li>
                        <li>To use local or LAN model servers on a trusted self-hosted instance, set <code>AUTHOR_ALLOW_PRIVATE_NETWORK=1</code>. Never enable it on a public instance.</li>
                        <li>Read-aloud supports browser system voices and your own OpenAI-compatible, Gemini or custom TTS endpoints.</li>
                        <li>Web search, when enabled, uses the search provider configured locally on this device.</li>
                    </ul>
                </>
            ),
        },
        {
            id: 'backup',
            title: 'Data & Backup',
            body: (
                <>
                    <h2>Data &amp; Backup</h2>
                    <ul>
                        <li><strong>Browser storage</strong>: chapters, settings, snapshots, chat history and token stats stay on this device by default.</li>
                        <li><strong>Save / Load</strong>: export the whole project as a JSON archive and import it later. TXT, Markdown, DOCX, EPUB and PDF exports are also available.</li>
                        <li><strong>Time machine</strong>: automatic or manual snapshots are kept locally for recovery.</li>
                        <li><strong>Server file storage</strong> (optional, trusted single-user deployments only): set <code>AUTHOR_ENABLE_FILE_STORAGE=1</code> and an absolute <code>DATA_DIR</code> outside the source tree.</li>
                    </ul>
                    <blockquote>Never point <code>DATA_DIR</code> at source or public static directories. Export important manuscripts regularly.</blockquote>
                </>
            ),
        },
        {
            id: 'sync',
            title: 'Sync & Transfer',
            body: (
                <>
                    <h2>Sync &amp; Transfer</h2>
                    <p>This personal web edition has no official account cloud sync. Only your own WebDAV or LAN transfer is available.</p>
                    <h3>WebDAV</h3>
                    <ul>
                        <li>Configure Jianguoyun, 123 Cloud Drive or your own NAS / Nextcloud endpoint.</li>
                        <li>Save settings, test the connection, inspect the queue, or push/pull manually.</li>
                        <li>The WebDAV app password is stored only in this browser and is not synced.</li>
                    </ul>
                    <h3>LAN</h3>
                    <ul>
                        <li>The running web server creates a temporary in-memory share that expires and disappears on restart.</li>
                        <li>Another device on the same LAN can open the share link in its browser or paste a link, share code or snapshot.</li>
                    </ul>
                    <blockquote>Conflicts use last-write-wins. Edit a given work on one device at a time and keep a snapshot before overwriting.</blockquote>
                </>
            ),
        },
        {
            id: 'faq',
            title: 'FAQ',
            body: (
                <>
                    <h2>FAQ</h2>
                    <h3>AI requests fail</h3>
                    <p>Check the provider, model, base URL, API key and quota. For server keys, verify the environment variables and fixed base URL, then restart. Local model servers require <code>AUTHOR_ALLOW_PRIVATE_NETWORK=1</code> on a trusted instance.</p>
                    <h3>My data disappeared after changing port, host or browser</h3>
                    <p>Browsers isolate storage by origin. Keep a stable URL or move data using project archives, WebDAV or LAN transfer.</p>
                    <h3>Public access</h3>
                    <p>This edition is for personal use and has no multi-user access control. Add HTTPS and authentication at a reverse proxy before exposing it, and keep private-network access disabled.</p>
                </>
            ),
        },
        {
            id: 'about',
            title: 'Diagnostics & About',
            body: (
                <>
                    <h2>Diagnostics &amp; About</h2>
                    <p>Author personal web edition keeps only browser writing, AI, local storage, export and optional self-owned sync. It is based on the original open-source project and remains under AGPL-3.0.</p>
                    <p>Export diagnostics to troubleshoot UI or save issues. API keys, tokens, passwords and public IPs are redacted.</p>
                </>
            ),
        },
    ],
    ru: [
        {
            id: 'start',
            title: 'Быстрый старт',
            body: (
                <>
                    <h2>Быстрый старт</h2>
                    <p>Author — локальное пространство для писателя. По умолчанию рукописи хранятся в IndexedDB / localStorage этого браузера и не отправляются в официальный облачный сервис.</p>
                    <h3>Настройка ИИ</h3>
                    <ol>
                        <li>Откройте «Настройки» → «Конфигурация API», укажите провайдера, Base URL, модель и API-ключ, затем проверьте подключение.</li>
                        <li>Можно задать <code>API_KEY</code>, <code>API_BASE_URL</code> и <code>API_MODEL</code> в <code>.env.local</code> — запросы будет выполнять сервер приложения.</li>
                        <li>Серверному ключу нужен фиксированный серверный Base URL. Ключ из браузера имеет приоритет.</li>
                    </ol>
                    <h3>Начало работы</h3>
                    <ul>
                        <li>Создавайте главы и тома в левой панели и пишите в визуальном редакторе.</li>
                        <li><strong>Ctrl+J</strong> открывает встроенного ИИ; кнопка «AI» справа открывает чат.</li>
                        <li>В боковой панели доступны справочник, снимки, экспорт и сохранение/загрузка проекта.</li>
                    </ul>
                    <blockquote>Перед очисткой данных сайта или сменой браузера/устройства экспортируйте архив проекта.</blockquote>
                </>
            ),
        },
        {
            id: 'ai',
            title: 'ИИ и контекст',
            body: (
                <>
                    <h2>ИИ и контекст</h2>
                    <p>Запросы могут использовать выбранные главы, настройки, группы памяти и режим письма.</p>
                    <ul>
                        <li>API-ключи хранятся в этом браузере; временные ключи TTS — только в sessionStorage текущей вкладки.</li>
                        <li>Для локальных моделей на доверенном собственном сервере задайте <code>AUTHOR_ALLOW_PRIVATE_NETWORK=1</code>. Не включайте это на публичном сервере.</li>
                        <li>Озвучивание поддерживает системные голоса браузера и ваши OpenAI-совместимые, Gemini или собственные TTS-эндпоинты.</li>
                    </ul>
                </>
            ),
        },
        {
            id: 'backup',
            title: 'Данные и резервные копии',
            body: (
                <>
                    <h2>Данные и резервные копии</h2>
                    <ul>
                        <li><strong>Браузер</strong>: главы, настройки, снимки, чаты и статистика хранятся локально.</li>
                        <li><strong>Сохранить / загрузить</strong>: проект экспортируется в JSON-архив. Также доступны TXT, Markdown, DOCX, EPUB и PDF.</li>
                        <li><strong>Машина времени</strong>: автоматические и ручные снимки помогают восстановить удалённые главы.</li>
                        <li><strong>Файловое хранилище сервера</strong> (необязательно, только доверенный однопользовательский сервер): <code>AUTHOR_ENABLE_FILE_STORAGE=1</code> и абсолютный <code>DATA_DIR</code> вне исходников.</li>
                    </ul>
                    <blockquote>Не указывайте в <code>DATA_DIR</code> каталог исходников или публичную статику. Регулярно экспортируйте важные рукописи.</blockquote>
                </>
            ),
        },
        {
            id: 'sync',
            title: 'Синхронизация и перенос',
            body: (
                <>
                    <h2>Синхронизация и перенос</h2>
                    <p>В персональной веб-версии нет официальной синхронизации с аккаунтом. Доступны только ваш WebDAV и передача по локальной сети.</p>
                    <h3>WebDAV</h3>
                    <ul>
                        <li>Можно настроить Jianguoyun, 123 Cloud или собственный NAS / Nextcloud.</li>
                        <li>Доступны сохранение настроек, проверка связи, очередь, ручная отправка и загрузка.</li>
                        <li>Пароль приложения WebDAV хранится только в этом браузере и не синхронизируется.</li>
                    </ul>
                    <h3>Локальная сеть</h3>
                    <ul>
                        <li>Запущенный веб-сервер создаёт временную ссылку в памяти; она исчезает после перезапуска или истечения срока.</li>
                        <li>Другое устройство в той же сети открывает ссылку в браузере либо вставляет ссылку, код или снимок.</li>
                    </ul>
                    <blockquote>При конфликте побеждает последняя запись. Редактируйте произведение на одном устройстве за раз.</blockquote>
                </>
            ),
        },
        {
            id: 'faq',
            title: 'Частые вопросы',
            body: (
                <>
                    <h2>Частые вопросы</h2>
                    <h3>Ошибка запроса ИИ</h3>
                    <p>Проверьте провайдера, модель, Base URL, ключ и баланс. Для серверного ключа проверьте переменные окружения и фиксированный Base URL, затем перезапустите сервер. Для локальных моделей нужно <code>AUTHOR_ALLOW_PRIVATE_NETWORK=1</code> на доверенном сервере.</p>
                    <h3>Данные пропали после смены порта, домена или браузера</h3>
                    <p>Браузеры разделяют хранилище по origin. Используйте постоянный адрес или переносите данные архивом, через WebDAV либо локальную сеть.</p>
                    <h3>Публичный доступ</h3>
                    <p>Версия предназначена для личного использования и не содержит многопользовательского контроля доступа. Перед публикацией добавьте HTTPS и аутентификацию на обратном прокси и не включайте доступ к частной сети.</p>
                </>
            ),
        },
        {
            id: 'about',
            title: 'Диагностика',
            body: (
                <>
                    <h2>Диагностика</h2>
                    <p>Персональная веб-версия Author сохраняет только браузерную работу с текстом, ИИ, локальное хранилище, экспорт и собственную синхронизацию. Основана на открытом проекте и распространяется по AGPL-3.0.</p>
                    <p>При ошибках можно экспортировать диагностический журнал: API-ключи, токены, пароли и публичные IP автоматически скрываются.</p>
                </>
            ),
        },
    ],
};

export default function HelpPanel({ open, onClose }) {
    const [activeSection, setActiveSection] = useState('start');
    const { t, text, language } = useI18n();
    const [exportingLogs, setExportingLogs] = useState(false);

    const handleExportDiagnostics = async () => {
        setExportingLogs(true);
        try {
            recordDiagnosticEvent('diagnostics.export.requested', 'User requested diagnostic export from help panel', { section: activeSection }, 'info');
            await downloadDiagnosticReport({ source: 'help-panel', section: activeSection });
        } finally {
            setExportingLogs(false);
        }
    };

    if (!open) return null;

    const sections = SECTIONS[language] || SECTIONS.zh;
    const currentSection = sections.find(section => section.id === activeSection) || sections[0];

    return (
        <div className="help-overlay" onMouseDown={e => { e.currentTarget._mouseDownTarget = e.target; }} onClick={e => { if (e.currentTarget._mouseDownTarget === e.currentTarget) onClose(); }}>
            <div className="help-panel" onClick={e => e.stopPropagation()}>
                <div className="help-header">
                    <h2>{t('help.title')}</h2>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            className="tour-btn ghost"
                            style={{ padding: '6px 12px', fontSize: '13px' }}
                            onClick={() => {
                                localStorage.removeItem('author-onboarding-done');
                                window.location.reload();
                            }}
                        >
                            {t('help.btnRetour')}
                        </button>
                        <button className="help-close-btn" onClick={onClose}>✕</button>
                    </div>
                </div>
                <div className="help-body">
                    <nav className="help-nav">
                        {sections.map(section => (
                            <button
                                key={section.id}
                                className={`help-nav-item ${activeSection === section.id ? 'active' : ''}`}
                                onClick={() => setActiveSection(section.id)}
                            >
                                {section.title}
                            </button>
                        ))}
                    </nav>
                    <div className="help-content">
                        <div className="help-markdown">{currentSection.body}</div>
                        {activeSection === 'about' && (
                            <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border-light)', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                                <button
                                    onClick={handleExportDiagnostics}
                                    disabled={exportingLogs}
                                    style={{
                                        padding: '10px 24px', fontSize: 14, fontWeight: 600,
                                        border: '1px solid var(--border-light)', borderRadius: 8,
                                        background: 'var(--bg-card)', color: 'var(--text-primary)',
                                        cursor: exportingLogs ? 'wait' : 'pointer', opacity: exportingLogs ? 0.7 : 1,
                                    }}
                                >
                                    {exportingLogs
                                        ? text('正在导出日志...', 'Exporting diagnostics...', 'Экспорт журнала...')
                                        : text('导出诊断日志', 'Export diagnostics', 'Экспортировать журнал')}
                                </button>
                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Author v{process.env.NEXT_PUBLIC_APP_VERSION}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
