// =========================================================================
// 【pulo-1day-1pic（日影浮光 1~31 日・日期對應桌布引擎 ）】
// 互連配對：pulo-1day-1pic ⇄ pulo-desktop
// 四組裝置參數完全獨立（desktop / phone / tablet / tv），各自擁有獨立鍵值與儲存
// =========================================================================

exports.description = "pulo-1day-1pic - 日影浮光（1～31日日期對應桌布引擎） / One-Pic-Per-Day Wallpaper Engine "
exports.version = 4.0
exports.apiRequired = 9.6
exports.repo = "pulobox/hfs-pulo-1day-1pic"
exports.config = {
    // 1. 電腦端（desktop）獨立參數
    overlayOpacity: {
        label: '電腦端有黑底主題遮罩濃度 / Desktop Native Dark Overlay (0~1)',
        type: 'number',
        defaultValue: 0.45,
        min: 0,
        max: 1,
        step: 0.05,
        frontend: true,
        helperText: 'Dark overlay opacity on desktop with native dark themes (default: 0.45) / 電腦端有自帶濃黑底主題時的黑紗遮罩透明度（預設 0.45）'
    },
    darkModeOverlayOpacity: {
        label: '電腦端無黑底主題黑紗濃度 / Desktop Auto Dark Overlay (0~1)',
        type: 'number',
        defaultValue: 0.72,
        min: 0,
        max: 1,
        step: 0.05,
        frontend: true,
        helperText: 'Dark veil opacity on desktop without native dark themes (default: 0.72) / 電腦端無自帶濃黑底主題時的黑紗遮罩濃度（預設 0.72）'
    },
    darkModeOpacity: {
        label: '電腦端無黑底面板暗化濃度 / Desktop Panel Dimming (0~1)',
        type: 'number',
        defaultValue: 0.45,
        min: 0,
        max: 1,
        step: 0.05,
        frontend: true,
        helperText: 'Base #root / .app / main dimming on desktop without native dark themes (default: 0.45) / 電腦端無自帶濃黑底主題時，#root / .app / main 的黑色半透明濃度（預設 0.45）'
    },

    // 2. 手機端（phone）獨立參數
    mobileOverlayOpacity: {
        label: '手機端有黑底主題遮罩濃度 / Phone Native Dark Overlay (0~1)',
        type: 'number',
        defaultValue: 0.52,
        min: 0,
        max: 1,
        step: 0.05,
        frontend: true,
        helperText: 'Dark overlay opacity on phone with native dark themes (default: 0.52) / 手機端有自帶濃黑底主題時的黑紗遮罩濃度（預設 0.52）'
    },
    mobileDarkOverlayOpacity: {
        label: '手機端無黑底強效黑紗濃度 / Phone Auto Dark Overlay (0~1)',
        type: 'number',
        defaultValue: 0.82,
        min: 0,
        max: 1,
        step: 0.05,
        frontend: true,
        helperText: 'Strong dark veil opacity on phone without native dark themes (default: 0.82) / 手機端無自帶濃黑底主題時的強效黑紗濃度（預設 0.82）'
    },
    mobileContainerOpacity: {
        label: '手機端無黑底面板暗化濃度 / Phone Panel Dimming (0~1)',
        type: 'number',
        defaultValue: 0.55,
        min: 0,
        max: 1,
        step: 0.05,
        frontend: true,
        helperText: 'Base #root / .app / main dimming on phone without native dark themes (default: 0.55) / 手機端無自帶濃黑底主題時，#root / .app / main 的黑色半透明濃度（預設 0.55）'
    },

    // 3. 平板端（tablet）獨立參數
    tabletOverlayOpacity: {
        label: '平板端有黑底主題遮罩濃度 / Tablet Native Dark Overlay (0~1)',
        type: 'number',
        defaultValue: 0.48,
        min: 0,
        max: 1,
        step: 0.05,
        frontend: true,
        helperText: 'Dark overlay opacity on tablet with native dark themes (default: 0.48) / 平板端有自帶濃黑底主題時的黑紗遮罩透明度（預設 0.48）'
    },
    tabletDarkOverlayOpacity: {
        label: '平板端無黑底主題黑紗濃度 / Tablet Auto Dark Overlay (0~1)',
        type: 'number',
        defaultValue: 0.75,
        min: 0,
        max: 1,
        step: 0.05,
        frontend: true,
        helperText: 'Dark veil opacity on tablet without native dark themes (default: 0.75) / 平板端無自帶濃黑底主題時的黑紗遮罩濃度（預設 0.75）'
    },
    tabletContainerOpacity: {
        label: '平板端無黑底面板暗化濃度 / Tablet Panel Dimming (0~1)',
        type: 'number',
        defaultValue: 0.48,
        min: 0,
        max: 1,
        step: 0.05,
        frontend: true,
        helperText: 'Base #root / .app / main dimming on tablet without native dark themes (default: 0.48) / 平板端無自帶濃黑底主題時，#root / .app / main 的黑色半透明濃度（預設 0.48）'
    },

    // 4. 電視端（tv）獨立參數
    tvOverlayOpacity: {
        label: '電視端有黑底主題遮罩濃度 / TV Native Dark Overlay (0~1)',
        type: 'number',
        defaultValue: 0.45,
        min: 0,
        max: 1,
        step: 0.05,
        frontend: true,
        helperText: 'Dark overlay opacity on TV with native dark themes (default: 0.45) / 電視端有自帶濃黑底主題時的黑紗遮罩透明度（預設 0.45）'
    },
    tvDarkOverlayOpacity: {
        label: '電視端無黑底主題黑紗濃度 / TV Auto Dark Overlay (0~1)',
        type: 'number',
        defaultValue: 0.72,
        min: 0,
        max: 1,
        step: 0.05,
        frontend: true,
        helperText: 'Dark veil opacity on TV without native dark themes (default: 0.72) / 電視端無自帶濃黑底主題時的黑紗遮罩濃度（預設 0.72）'
    },
    tvContainerOpacity: {
        label: '電視端無黑底面板暗化濃度 / TV Panel Dimming (0~1)',
        type: 'number',
        defaultValue: 0.45,
        min: 0,
        max: 1,
        step: 0.05,
        frontend: true,
        helperText: 'Base #root / .app / main dimming on TV without native dark themes (default: 0.45) / 電視端無自帶濃黑底主題時，#root / .app / main 的黑色半透明濃度（預設 0.45）'
    }
}

let isDisablingSibling = false
const userDayMap = new Map() // username -> { day, rev, updatedAt }

exports.init = api => {
    const pluginName = typeof api.getPluginName === 'function' ? api.getPluginName() : 'pulo-1day-1pic'
    const SIBLING_PLUGIN = 'pulo-desktop'
    const allowedKeys = Object.keys(exports.config)

    function handleSyncDay(params, ctx) {
        const { username } = getAdminUserInfo(ctx)
        const fallbackUser = ctx && ctx.state ? String(api.getCurrentUsername(ctx) || '').trim() : ''
        const activeUser = username || fallbackUser
        if (!activeUser) {
            return { ok: false, day: -1, rev: 0 }
        }
        const q = (params && typeof params === 'object') ? params : {}
        const action = String(q.action || 'get')
        let entry = userDayMap.get(activeUser) || { day: -1, rev: 0, updatedAt: 0 }
        if (action === 'set') {
            const dayNum = Number(q.day)
            if (Number.isFinite(dayNum) && dayNum >= 1 && dayNum <= 31) {
                const cleanDay = Math.floor(dayNum)
                if (cleanDay !== entry.day) {
                    entry = {
                        day: cleanDay,
                        rev: entry.rev + 1,
                        updatedAt: Date.now()
                    }
                    userDayMap.set(activeUser, entry)
                }
            }
        } else if (action === 'clear') {
            if (entry.day !== -1) {
                entry = {
                    day: -1,
                    rev: entry.rev + 1,
                    updatedAt: Date.now()
                }
                userDayMap.set(activeUser, entry)
            }
        }
        return {
            ok: true,
            username: activeUser,
            day: entry.day,
            rev: entry.rev,
            updatedAt: entry.updatedAt
        }
    }

    function getAdminUserInfo(ctx) {
        if (!ctx || !ctx.state) return { isAdmin: false, username: '' }
        try {
            const username = String(api.getCurrentUsername(ctx) || '').trim()
            if (!username) return { isAdmin: false, username: '' }
            const account = api.getAccount(username)
            const isAdmin = Boolean(account && account.admin)
            return { isAdmin, username: isAdmin ? username : '' }
        } catch (e) {
            return { isAdmin: false, username: '' }
        }
    }

    function checkIsAdmin(ctx) {
        return getAdminUserInfo(ctx).isAdmin
    }

    const connectedDevices = new Map()
    const DEVICE_TTL_MS = 25000
    const VALID_DEVICE_CATS = ['desktop', 'phone', 'tablet', 'tv']

    function pruneDevices(now = Date.now()) {
        for (const [id, info] of connectedDevices.entries()) {
            if (!info || typeof info.lastSeen !== 'number' || (now - info.lastSeen) > DEVICE_TTL_MS) {
                connectedDevices.delete(id)
            }
        }
    }

    function handlePresence(params, ctx) {
        const now = Date.now()
        pruneDevices(now)

        const { isAdmin, username } = getAdminUserInfo(ctx)
        const q = (params && typeof params === 'object') ? params : {}
        const action = String(q.action || 'status')
        const clientId = String(q.clientId || '').slice(0, 100)
        const rawCat = String(q.category || '').toLowerCase()
        const category = VALID_DEVICE_CATS.includes(rawCat) ? rawCat : 'desktop'

        if (isAdmin) {
            if (action === 'heartbeat' && clientId) {
                connectedDevices.set(clientId, {
                    category,
                    username: username || 'admin',
                    lastSeen: now
                })
            } else if (action === 'leave' && clientId) {
                connectedDevices.delete(clientId)
            }
        } else if (clientId) {
            connectedDevices.delete(clientId)
        }

        const categoriesSet = new Set()
        const devicesList = []
        const seenUserCat = new Set()

        for (const info of connectedDevices.values()) {
            if (info && info.category && VALID_DEVICE_CATS.includes(info.category)) {
                categoriesSet.add(info.category)
                const safeUser = String(info.username || '').trim()
                const dedupeKey = `${safeUser}::${info.category}`
                if (!seenUserCat.has(dedupeKey)) {
                    seenUserCat.add(dedupeKey)
                    devicesList.push({
                        username: safeUser,
                        category: info.category
                    })
                }
            }
        }

        return {
            ok: true,
            categories: isAdmin ? Array.from(categoriesSet) : [],
            devices: isAdmin ? devicesList : [],
            count: isAdmin ? connectedDevices.size : 0,
            ts: now
        }
    }

    function tryDisableSiblingPlugin() {
        if (isDisablingSibling) return
        isDisablingSibling = true
        try {
            const enabledList = typeof api.getHfsConfig === 'function'
                ? api.getHfsConfig('enable_plugins')
                : null
            if (!Array.isArray(enabledList) || !enabledList.includes(SIBLING_PLUGIN)) {
                return
            }
            const nextEnabledList = enabledList.filter(name => name !== SIBLING_PLUGIN)

            if (typeof api.require === 'function') {
                let updated = false
                try {
                    const pluginsMod = api.require('./plugins')
                    if (pluginsMod && typeof pluginsMod.enablePlugin === 'function') {
                        pluginsMod.enablePlugin(SIBLING_PLUGIN, false)
                        updated = true
                    }
                } catch (e) {}

                if (!updated) {
                    try {
                        const cfgMod = api.require('./config')
                        if (cfgMod && cfgMod.enablePlugins && typeof cfgMod.enablePlugins.set === 'function') {
                            cfgMod.enablePlugins.set(nextEnabledList)
                        }
                    } catch (e) {}
                }
            }
        } catch (e) {
        } finally {
            setTimeout(() => {
                isDisablingSibling = false
            }, 500)
        }
    }

    tryDisableSiblingPlugin()

    function getEnabledPluginsList() {
        try {
            const list = typeof api.getHfsConfig === 'function' ? api.getHfsConfig('enable_plugins') : null
            return Array.isArray(list) ? list : []
        } catch (e) {
            return []
        }
    }

    function readLatestConfig() {
        const out = {}
        for (const key of allowedKeys) {
            const val = api.getConfig(key)
            if (val !== undefined) out[key] = val
        }
        return out
    }

    function handleSaveConfig(params, ctx) {
        if (!checkIsAdmin(ctx)) {
            return { ok: false, error: 'Permission denied: admin login required / 權限不足：僅限已登入具備 HFS 後台管理權限的帳號可修改設定' }
        }
        if (!params || typeof params !== 'object') {
            return { ok: false, error: 'Invalid parameters / 無效的參數格式' }
        }
        for (const key of allowedKeys) {
            if (params[key] !== undefined && Number.isFinite(Number(params[key]))) {
                const clamped = Math.min(1, Math.max(0, Number(params[key])))
                api.setConfig(key, clamped)
            }
        }
        return { ok: true, config: readLatestConfig() }
    }

    return {
        frontend_css: ['style.css'],
        frontend_js: ['client.js'],
        onFrontendConfig(config, ctx) {
            const { isAdmin, username } = getAdminUserInfo(ctx)
            return {
                ...config,
                ...readLatestConfig(),
                folder: '/~/plugins/' + pluginName + '/images/',
                ext: '.webp',
                isAdmin,
                adminUsername: username,
                activePlugin: pluginName,
                siblingPlugin: SIBLING_PLUGIN,
                enabledPlugins: getEnabledPluginsList(),
            }
        },
        customRest: {
            presence(params, ctx) {
                return handlePresence(params, ctx)
            },
            pulo1Day_presence(params, ctx) {
                return handlePresence(params, ctx)
            },
            syncDay(params, ctx) {
                return handleSyncDay(params, ctx)
            },
            getState(params, ctx) {
                const { isAdmin, username } = getAdminUserInfo(ctx)
                const fallbackUser = ctx && ctx.state ? String(api.getCurrentUsername(ctx) || '').trim() : ''
                const activeUser = username || fallbackUser
                const dayEntry = activeUser ? (userDayMap.get(activeUser) || { day: -1, rev: 0 }) : { day: -1, rev: 0 }
                return {
                    isAdmin,
                    adminUsername: username,
                    config: readLatestConfig(),
                    dayNum: dayEntry.day,
                    dayRev: dayEntry.rev,
                    activePlugin: pluginName,
                    siblingPlugin: SIBLING_PLUGIN,
                    enabledPlugins: getEnabledPluginsList(),
                }
            },
            saveConfig: handleSaveConfig,
            puloDesktop_checkAdmin(params, ctx) {
                const { isAdmin, username } = getAdminUserInfo(ctx)
                return { isAdmin, adminUsername: username, config: readLatestConfig() }
            },
            puloDesktop_saveConfig: handleSaveConfig
        }
    }
}
