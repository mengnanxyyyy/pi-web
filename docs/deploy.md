# 生产部署方案 (模板)

> 需求记录：2026-08-05 —— 打包方式改造 + 本地发布 + systemd 服务化，端口 7700 专属。

## 0. 本机值一览

以下章节统一使用占位符，部署前替换为实际值（各占位符含义）：

| 占位符 | 说明 |
|---|---|
| `<USER>` | 部署用户（服务属主、home 目录持有者） |
| `<SOURCE_DIR>` | 源码目录（含 `package.json`、`bin/pi-web.js`） |
| `<NODE_BIN>` | node 可执行文件所在目录（nvm 或系统 node），`which node` 可查 |
| `<PASSWORD>` | 自定访问密码（勿外传，见 §3.1） |
| `<TARBALL>` | 打包产物文件名 `pi-web-xyy-<版本>.tgz` |

## 1. 需求改动清单

| # | 需求 | 决策 | 落地 |
|---|---|---|---|
| 1 | 打包产物形态 | **弃用 standalone**（依赖裁剪自包含），改回**预编译 `.next` + `next start` 直启** | commit `4880a14`；`next.config.ts` 移除 `output: standalone`，删除 `scripts/prepare-standalone.mjs` |
| 2 | 发布渠道 | **不发 npm registry、不发 GitHub Release**，`npm pack` 本地 tarball + 全局安装 | `docs/release.md`；`npm run pack` → `dist/*.tgz` |
| 3 | 全局命令名 | **`pi-web-xyy`**（避开 npm 上已存在的 `pi-web` 包） | `package.json` `bin` 字段 |
| 4 | 运行依赖 | 运行时依赖声明在 **`dependencies`**（全局安装时 npm 自动安装） | `package.json`，依赖迁移自 `devDependencies` |
| 5 | 系统服务 | **用户级 systemd**（无需 sudo），开机自启 | 本文档第 2 节 |
| 6 | 端口 | **7700 为本机专用端口**（避开 7000/30141/8504 等既有服务） | `~/.config/pi-web-xyy.conf` 中 `PORT=7700` |

## 2. 服务全景

```mermaid
flowchart TB
    subgraph SYS["系统级 systemd (sudo, 旧方案)"]
        S1["pi-web-xyy.service<br/>/etc/systemd/system/<br/><SOURCE_DIR> bin/pi-web.js<br/>端口 7000"]
        S1 -. "⚠ 冻结: 禁止停止/修改" .- S1
    end
    subgraph USER["用户级 systemd (现行方案)"]
        U1["pi-web-xyy.service<br/>~/.config/systemd/user/<br/>全局包 pi-web-xyy<br/>端口 7700 ★专用"]
        U1 --> CFG["~/.config/pi-web-xyy.conf<br/>HOSTNAME=0.0.0.0 / PORT=7700<br/>PASSWORD(600 权限)"]
    end
    subgraph DEV["开发"]
        D1["npm run dev (30141)"]
    end
```

- **7700**：`pi-web-xyy`（全局包，最新打包）—— 现行生产服务，本文档管理对象
- **7000**：旧系统级服务（指向源码目录）—— **冻结，禁止停止/修改**
- **30141**：开发端口（`npm run dev`）

## 3. 服务配置文件

### 3.1 密钥/配置 `~/.config/pi-web-xyy.conf`（chmod 600）

```
PI_WEB_HOSTNAME=0.0.0.0
PORT=7700
PI_WEB_PASSWORD=<PASSWORD>   # 自定强密码，仅限本机/内网使用
```

### 3.2 unit `~/.config/systemd/user/pi-web-xyy.service`

```ini
[Unit]
Description=Pi Web (pi-web-xyy Next.js app)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=/home/<USER>
EnvironmentFile=/home/<USER>/.config/pi-web-xyy.conf
# shebang 是 #!/usr/bin/env node, 必须让 PATH 能找到 node
Environment=PATH=<NODE_BIN>:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
ExecStart=<NODE_BIN>/pi-web-xyy --no-open
Restart=on-failure
RestartSec=5
# --- 加固 ---
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
# pi-web 要读写 ~/.pi(会话/密钥/models.json), next 运行时要写包内 .next 缓存
ReadWritePaths=$HOME/.pi <NODE_PARENT>/lib/node_modules/pi-web-xyy
# --- 资源限制 ---
MemoryMax=2G

[Install]
WantedBy=default.target
```

设计要点：

- **用户级服务**（`systemctl --user`）：不需要 sudo，unit 文件放 `~/.config/systemd/user/`；开机自启需 `loginctl enable-linger <USER>`（一次性）
- **环境显式声明**：systemd 不加载 shell 配置，PATH/密钥全部显式声明（对比旧服务用 `bash -lc` 注入 shell 环境的反模式）
- **密钥不进 unit**：`EnvironmentFile` 单独存放，`chmod 600`
- **服务名避开冲突**：unit 名 `pi-web-xyy` 与既有服务的 `pi-web`（不同端口）及旧系统级服务同名不同层级，互不干扰

## 4. 日常管理命令

```bash
export XDG_RUNTIME_DIR=/run/user/$(id -u) DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/$(id -u)/bus

systemctl --user status pi-web-xyy        # 状态
journalctl --user -u pi-web-xyy -f        # 实时日志
systemctl --user restart pi-web-xyy       # 重启
systemctl --user edit pi-web-xyy          # 改配置(override 片段)
systemctl --user disable --now pi-web-xyy # 停用
```

> 无桌面会话的终端（SSH）里 `systemctl --user` 需先设置上面两个环境变量。

## 5. 升级流程（新 tarball → 全局安装 → 重启）

```bash
# ① 构建 + 打包 (源码目录 <SOURCE_DIR>)
cd <SOURCE_DIR>
npm run build
npm run pack                       # → dist/<TARBALL>

# ② 全局安装 (用 file: 协议 + 绝对路径, 规避 npm 11 把相对路径当 GitHub 简写)
npm i -g file:<SOURCE_DIR>/dist/<TARBALL>

# ③ 重启服务
systemctl --user restart pi-web-xyy

# ④ 验证
curl -u <USER>:<PASSWORD> -o /dev/null -w "%{http_code}\n" http://127.0.0.1:7700/   # 期望 200
```

回滚：`npm i -g file:...<上一版本>.tgz` + restart。

## 6. 已知注意事项

- npm 11 安装 tarball 时相对路径会被误解析为 GitHub 简写（`ssh://git@github.com/dist/...`），**必须用 `file:` 协议 + 绝对路径**
- 密码为明文 HTTP Basic Auth，勿直接暴露公网；需公网时套 HTTPS 反向代理（见 [systemd.md](./systemd.md) 第 5 节）
- `npm run build` 只在发布时执行，平时开发只跑 `npm run dev`（见 [release.md](./release.md)）