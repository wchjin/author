'use client';

import { useEffect } from 'react';
import { X, HardDrive, Wifi, ChevronRight } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useI18n } from '../lib/useI18n';

/**
 * 同步与备份入口。
 * 自用网页版不提供账号云同步，只保留可选的 WebDAV 与局域网传输。
 */
export default function SyncMethodModal() {
    const {
        showSyncMethodModal, setShowSyncMethodModal,
        setShowWebdavSyncModal, setShowLanSyncModal,
    } = useAppStore();
    const { text } = useI18n();

    // 预加载配置弹窗，避免首次点击时懒加载造成闪白。
    useEffect(() => {
        if (!showSyncMethodModal) return;
        import('./WebDavSyncModal');
        import('./LanSyncModal');
    }, [showSyncMethodModal]);

    if (!showSyncMethodModal) return null;

    const close = () => setShowSyncMethodModal(false);
    const methods = [
        {
            key: 'webdav', icon: <HardDrive size={20} />,
            title: 'WebDAV',
            desc: text('坚果云、123 云盘或自建 NAS / Nextcloud', 'Jianguoyun, 123 Cloud, or your own NAS / Nextcloud', 'Jianguoyun, 123 Cloud или свой NAS / Nextcloud'),
            onClick: () => { close(); setShowWebdavSyncModal(true); },
        },
        {
            key: 'lan', icon: <Wifi size={20} />,
            title: text('局域网', 'LAN', 'Локальная сеть'),
            desc: text('同一 Wi-Fi 下临时分享，无需联网', 'Share temporarily over the same Wi-Fi, no internet needed', 'Временный обмен в одной Wi-Fi сети, без интернета'),
            onClick: () => { close(); setShowLanSyncModal(true); },
        },
    ];

    return (
        <div className="login-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
            <div className="sync-method-modal" onClick={e => e.stopPropagation()}>
                <button className="login-modal-close" onClick={close}><X size={18} /></button>
                <div className="sync-method-header">
                    <h2 className="sync-method-title">{text('同步与备份', 'Sync & Backup', 'Синхронизация и резервное копирование')}</h2>
                    <p className="sync-method-desc">{text('作品始终先保存在当前浏览器，以下同步方式均为可选项。', 'Your work is always saved in this browser first; syncing is optional.', 'Работа всегда сначала сохраняется в этом браузере; синхронизация необязательна.')}</p>
                </div>
                <div className="sync-method-list">
                    {methods.map(m => (
                        <button key={m.key} className="sync-method-item" onClick={m.onClick}>
                            <div className="sync-method-item-icon">{m.icon}</div>
                            <div className="sync-method-item-body">
                                <div className="sync-method-item-title">{m.title}</div>
                                <div className="sync-method-item-desc">{m.desc}</div>
                            </div>
                            <ChevronRight size={16} className="sync-method-item-arrow" />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
