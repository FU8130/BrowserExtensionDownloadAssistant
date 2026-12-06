// ==UserScript==
// @name         浏览器扩展商店下载助手（非官方浏览器用）
// @name:en      Browser Extension Store Downloader
// @name:zh-CN   浏览器扩展商店下载助手（非官方浏览器用）
// @namespace    https://github.com/catgirl/store-downloader
// @version      3.4.0
// @description  Download CRX/ZIP/XPI from Edge / Chrome / Opera / Firefox add-on stores in non-official browsers. 在非官方浏览器中，从 Edge、谷歌、Opera、Firefox 扩展商店直接下载安装包（CRX/ZIP/XPI）。
// @description:en Download CRX/ZIP/XPI from Edge / Chrome / Opera / Firefox add-on stores in non-official browsers.
// @author       HISIN
// @license      MIT License; https://opensource.org/licenses/MIT
// @match        https://microsoftedge.microsoft.com/addons/*
// @match        https://chromewebstore.google.com/detail/*
// @match        https://chrome.google.com/webstore/*
// @match        https://addons.mozilla.org/*
// @match        https://addons.opera.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @connect      edge.microsoft.com
// @connect      msedgeextensions.f.tlu.dl.delivery.mp.microsoft.com
// @connect      clients2.google.com
// @connect      clients2.googleusercontent.com
// @connect      storage.googleapis.com
// @connect      addons.mozilla.org
// @connect      addons.opera.com
// @run-at       document-idle
// @downloadURL https://update.greasyfork.org/scripts/590562/%E6%B5%8F%E8%A7%88%E5%99%A8%E6%89%A9%E5%B1%95%E5%95%86%E5%BA%97%E4%B8%8B%E8%BD%BD%E5%8A%A9%E6%89%8B%EF%BC%88%E9%9D%9E%E5%AE%98%E6%96%B9%E6%B5%8F%E8%A7%88%E5%99%A8%E7%94%A8%EF%BC%89.user.js
// @updateURL https://update.greasyfork.org/scripts/590562/%E6%B5%8F%E8%A7%88%E5%99%A8%E6%89%A9%E5%B1%95%E5%95%86%E5%BA%97%E4%B8%8B%E8%BD%BD%E5%8A%A9%E6%89%8B%EF%BC%88%E9%9D%9E%E5%AE%98%E6%96%B9%E6%B5%8F%E8%A7%88%E5%99%A8%E7%94%A8%EF%BC%89.meta.js
// ==/UserScript==

(function () {
    'use strict';

    // ==================================================================
    // 商店识别与 URL 构造
    // ==================================================================

    // URL 匹配正则
    const URL_RE = {
        cws: /^https?:\/\/(chrome\.google\.com\/webstore|chromewebstore\.google\.com)\/.+?\/([a-z]{32})(?=[/#?]|$)/,
        mea: /^https?:\/\/microsoftedge\.microsoft\.com\/addons\/.+?\/([a-z]{32})(?=[/#?]|$)/,
        amo: /^https?:\/\/((?:reviewers\.)?(?:addons\.mozilla\.org|addons(?:-dev)?\.allizom\.org))\/.*?(?:addon|review)\/([^/<>"'?#]+)/,
        ows: /^https?:\/\/addons\.opera\.com\/.*?extensions\/(?:details|download)\/([^/?#]+)/i
    };

    // 各商店下载基址
    const DOWNLOAD_BASE = {
        cws: 'https://clients2.google.com/service/update2/crx',
        mea: 'https://edge.microsoft.com/extensionwebstorebase/v1/crx',
        amo: 'https://addons.mozilla.org/firefox/downloads/latest/',
        ows: 'https://addons.opera.com/extensions/download/'
    };

    const STORE_NAMES = { cws: '谷歌商店', mea: 'Edge 商店', amo: 'Firefox 商店', ows: 'Opera 商店' };

    // 从 UA 提取 Chrome 版本（谷歌商店 prodversion 需要）
    function getChromeVersion() {
        const m = navigator.userAgent.match(/Chrom(?:e|ium)\/(\d+)\.(\d+)\.(\d+)\.(\d+)/);
        if (m) return m[1] + '.' + m[2] + '.' + m[3] + '.' + m[4];
        return '131.0.0.0'; // 兜底
    }

    /** 识别当前页面属于哪个商店，返回 { store, id } */
    function detectStore(url) {
        url = url || location.href;
        const cws = URL_RE.cws.exec(url);
        if (cws) return { store: 'cws', id: cws[2] };
        const mea = URL_RE.mea.exec(url);
        if (mea) return { store: 'mea', id: mea[1] };
        const amo = URL_RE.amo.exec(url);
        if (amo) return { store: 'amo', id: amo[2] };
        const ows = URL_RE.ows.exec(url);
        if (ows) return { store: 'ows', id: ows[1] };
        return null;
    }

    /** 平台号：3=Mac, 5=Win, 7=Android, 2=Linux（AMO 用） */
    function getPlatform() {
        const ua = navigator.userAgent;
        return ua.includes('Mac') ? 3 : ua.includes('Win') ? 5 : ua.includes('Android') ? 7 : 2;
    }

    /** 构造下载地址：mode = 'crx' 或 'zip' */
    function buildDownloadUrl(store, id, mode) {
        const ver = getChromeVersion();
        switch (store) {
            case 'cws': {
                const base = DOWNLOAD_BASE.cws + '?response=redirect&prodversion=' + ver;
                if (mode === 'crx') {
                    return base + '&acceptformat=crx2,crx3&x=id%3D' + id + '%26uc&acceptformat=crx2,crx3';
                }
                return base + '&x=id%3D' + id + '%26installsource%3Dondemand%26uc&acceptformat=crx2,crx3';
            }
            case 'mea': {
                const base = DOWNLOAD_BASE.mea + '?response=redirect&x=id%3D' + id;
                return base + '%26installsource%3Dondemand%26uc';
            }
            case 'amo': {
                // AMO 用扩展名 slug，下载 XPI
                return DOWNLOAD_BASE.amo + id + '/platform:' + getPlatform() + '/' + id + '.xpi';
            }
            case 'ows': {
                // Opera 用扩展名 slug
                return DOWNLOAD_BASE.ows + id + '/';
            }
        }
        return null;
    }

    /** 从页面标题取扩展名 */
    function getExtensionName() {
        return (document.title || '').split(' - ')[0].trim() || 'extension';
    }

    /** 清理文件名非法字符 */
    function sanitizeFilename(name) {
        return name.replace(/[\\/:*?"<>|\r\n]/g, '_').slice(0, 80);
    }

    // ==================================================================
    // 下载核心
    // ==================================================================

    /** GM_xmlhttpRequest 获取 blob（跟随重定向，需 @connect 全部跳转主机；带重试） */
    function fetchBlob(url, maxRetries) {
        maxRetries = maxRetries || 3;
        return new Promise(function (resolve, reject) {
            function attempt(retryCount) {
                GM_xmlhttpRequest({
                    method: 'GET',
                    url: url,
                    responseType: 'blob',
                    timeout: 120000,
                    onload: function (res) {
                        if (res.status >= 200 && res.status < 300 && res.response) {
                            resolve(res.response);
                        } else if (res.status >= 500 && retryCount < maxRetries) {
                            console.warn('[商店下载助手] HTTP ' + res.status + '，2秒后重试 (' + (retryCount + 1) + '/' + maxRetries + ')');
                            setTimeout(function () { attempt(retryCount + 1); }, 2000);
                        } else {
                            reject(new Error('HTTP ' + res.status));
                        }
                    },
                    onerror: function (err) {
                        if (retryCount < maxRetries) {
                            console.warn('[商店下载助手] 网络错误，重试中…');
                            setTimeout(function () { attempt(retryCount + 1); }, 2000);
                        } else {
                            reject(new Error('网络错误: ' + JSON.stringify(err)));
                        }
                    },
                    ontimeout: function () {
                        if (retryCount < maxRetries) {
                            console.warn('[商店下载助手] 超时，重试中…');
                            setTimeout(function () { attempt(retryCount + 1); }, 2000);
                        } else {
                            reject(new Error('下载超时（可能无法访问该商店）'));
                        }
                    }
                });
            }
            attempt(0);
        });
    }

    /** 用 <a download> 锚点点击保存 blob */
    function saveBlob(blob, filename) {
        return new Promise(function (resolve) {
            try {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                a.style.display = 'none';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
                resolve(true);
            } catch (e) {
                console.warn('[商店下载助手] 锚点保存失败:', e);
                resolve(false);
            }
        });
    }

    /** CRX → ZIP（剥离 CRX 文件头） */
    function crxToZipBlob(buffer) {
        const arr = new Uint8Array(buffer);
        if (arr.length < 12 || String.fromCharCode.apply(null, arr.subarray(0, 4)) !== 'Cr24') {
            return null;
        }
        let offset;
        if (arr[4] === 2) { // CRX3
            const headerSize = arr[8] + (arr[9] << 8) + (arr[10] << 16) + (arr[11] << 24);
            const sigSize = arr[12] + (arr[13] << 8) + (arr[14] << 16) + (arr[15] << 24);
            offset = 16 + headerSize + sigSize;
        } else { // CRX2
            const pubkeySize = arr[8] + (arr[9] << 8) + (arr[10] << 16) + (arr[11] << 24);
            offset = 12 + pubkeySize;
        }
        if (!offset || offset >= arr.length) return null;
        return new Blob([arr.subarray(offset)], { type: 'application/zip' });
    }

    /** 主流程：store = 商店, id = id/slug, name = 名称, mode = 'crx' | 'zip' */
    async function download(store, id, name, mode) {
        const isAmo = (store === 'amo');
        const ext = isAmo ? 'xpi' : (mode === 'zip' ? 'zip' : 'crx');
        const filename = sanitizeFilename(name) + '.' + ext;
        const url = buildDownloadUrl(store, id, mode);

        console.log('[商店下载助手] 商店:', STORE_NAMES[store], '| ID:', id, '| 模式:', mode);
        console.log('[商店下载助手] 下载地址:', url);

        try {
            console.log('[商店下载助手] ⏳ 正在下载…');
            const blob = await fetchBlob(url);

            // AMO 直接保存 XPI；CRX 模式直接保存；ZIP 模式做转换
            if (isAmo || mode === 'crx') {
                const ok = await saveBlob(blob, filename);
                console.log('[商店下载助手]', ok ? '✅ ' + ext + ' 已保存: ' + filename : '❌ 保存失败');
                return ok;
            }

            // ZIP 模式：剥离 CRX 头
            console.log('[商店下载助手] ⏳ 转换为 ZIP…');
            const buffer = await blob.arrayBuffer();
            const zip = crxToZipBlob(buffer);
            if (zip) {
                const ok = await saveBlob(zip, sanitizeFilename(name) + '.zip');
                console.log('[商店下载助手]', ok ? '✅ ZIP 已保存' : '❌ 保存失败');
                return ok;
            }
            // 转换失败退回 CRX
            console.log('[商店下载助手] ⏳ 转换失败，保存 CRX…');
            const ok = await saveBlob(blob, sanitizeFilename(name) + '.crx');
            console.log('[商店下载助手]', ok ? '✅ CRX 已保存' : '❌ 保存失败');
            return ok;
        } catch (e) {
            console.error('[商店下载助手] ❌ 下载失败:', e);
            // 兜底：新标签页打开下载地址
            window.open(url, '_blank');
            return false;
        }
    }

    // ==================================================================
    // 悬浮按钮
    // ==================================================================
    function addFloatingButtons(store, id, name) {
        const panel = document.createElement('div');
        panel.id = 'store-downloader-panel';
        panel.style.cssText = [
            'position:fixed', 'z-index:2147483647', 'right:20px', 'bottom:20px',
            'display:flex', 'flex-direction:column', 'gap:8px', 'align-items:flex-end',
            'font:13px/1.4 "Segoe UI",system-ui,sans-serif'
        ].join(';');

        function makeButton(label, primary, onClick) {
            const b = document.createElement('div');
            b.textContent = label;
            b.style.cssText = [
                'padding:9px 16px', 'border-radius:999px', 'cursor:pointer',
                'color:#fff', 'font-weight:600', 'user-select:none',
                'box-shadow:0 4px 14px rgba(0,0,0,.25)',
                'background:' + (primary ? '#0078d4' : '#5a5a5a'),
                'transition:transform .12s ease'
            ].join(';');
            b.addEventListener('mouseenter', function () { b.style.transform = 'scale(1.05)'; });
            b.addEventListener('mouseleave', function () { b.style.transform = 'scale(1)'; });
            b.addEventListener('click', onClick);
            return b;
        }

        const info = document.createElement('div');
        info.textContent = STORE_NAMES[store] + ' · ' + name + '  (' + id + ')';
        info.style.cssText = 'background:rgba(0,0,0,.65);color:#fff;padding:5px 12px;border-radius:8px;max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';

        const isAmo = (store === 'amo');
        const btn1 = makeButton(isAmo ? '⬇ 下载 XPI' : '⬇ 下载 CRX', true, async function () {
            btn1.textContent = '⏳ 下载中…';
            await download(store, id, name, isAmo ? 'xpi' : 'crx');
            btn1.textContent = isAmo ? '⬇ 下载 XPI' : '⬇ 下载 CRX';
        });

        const btn2 = makeButton('📦 下载 ZIP', false, async function () {
            btn2.textContent = '⏳ 转换中…';
            await download(store, id, name, 'zip');
            btn2.textContent = '📦 下载 ZIP';
        });

        panel.appendChild(info);
        panel.appendChild(btn1);
        if (!isAmo) panel.appendChild(btn2);
        document.body.appendChild(panel);
        console.log('[商店下载助手] 已就绪：' + STORE_NAMES[store] + ' · ' + name + ' (' + id + ')');
    }

    // ==================================================================
    // 油猴菜单命令
    // ==================================================================
    GM_registerMenuCommand('⬇ 下载当前页面扩展 (CRX/XPI)', function () {
        const det = detectStore();
        if (!det) { alert('无法识别当前页面的扩展 ID。'); return; }
        download(det.store, det.id, getExtensionName(), det.store === 'amo' ? 'xpi' : 'crx');
    });

    GM_registerMenuCommand('📦 下载当前页面扩展 (ZIP)', function () {
        const det = detectStore();
        if (!det) { alert('无法识别当前页面的扩展 ID。'); return; }
        download(det.store, det.id, getExtensionName(), 'zip');
    });

    GM_registerMenuCommand('⬇ 输入扩展 ID 下载 (谷歌/Edge)', function () {
        const input = prompt('请输入 32 位扩展 ID（a-p 组成）：\n注意：Opera/Firefox 用的是扩展名而非 ID');
        if (!input) return;
        const id = input.trim().toLowerCase();
        if (!/^[a-p]{32}$/.test(id)) { alert('ID 格式不对，应为 32 位字母（a-p）。'); return; }
        const store = prompt('从哪个商店下载？\n1 = 谷歌商店  2 = Edge 商店', '2');
        const s = store === '1' ? 'cws' : 'mea';
        download(s, id, id, 'crx');
    });

    // ==================================================================
    // 启动（支持 SPA 站点内跳转，无需刷新即可出现悬浮按钮）
    // ==================================================================
    let currentKey = '';

    /** 根据当前 URL 重建悬浮按钮（或移除已失效的按钮） */
    function refreshPanel() {
        const det = detectStore();
        const key = det ? det.store + ':' + det.id : '';
        if (key === currentKey) return;   // URL 对应的扩展没变化，不重建
        currentKey = key;

        const old = document.getElementById('store-downloader-panel');
        if (old) old.remove();            // 先清掉旧面板，避免叠加

        if (det) addFloatingButtons(det.store, det.id, getExtensionName());
    }

    // 首次执行（脚本注入时）
    refreshPanel();

    // 监听 SPA 路由变化
    (function watchNavigation() {
        let lastHref = location.href;
        let timer = null;

        function onUrlMaybeChanged() {
            if (location.href === lastHref) return;
            lastHref = location.href;
            // SPA 的 document.title 通常比 URL 晚更新，延迟一下再取扩展名
            clearTimeout(timer);
            timer = setTimeout(refreshPanel, 300);
        }

        // 1) 劫持 history API —— 捕获 pushState / replaceState
        ['pushState', 'replaceState'].forEach(function (m) {
            const orig = history[m];
            history[m] = function () {
                const r = orig.apply(this, arguments);
                onUrlMaybeChanged();
                return r;
            };
        });

        // 2) 前进/后退
        window.addEventListener('popstate', onUrlMaybeChanged);
        window.addEventListener('hashchange', onUrlMaybeChanged);

        // 3) 兜底轮询：有些框架内部跳转不走 history API
        setInterval(onUrlMaybeChanged, 800);
    })();
})();
