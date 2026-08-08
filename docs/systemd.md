# systemd 服务示例 (Ubuntu 24.04)

将 `pi-web-xyy` 注册为 systemd 服务、开机自启的完整示例。适用于已按 [release.md](./release.md) 全局安装 `pi-web-xyy` 的机器。

> **本机现状**：本机生产部署已改为**用户级 systemd 服务**（端口 7700 专属，无需 sudo），完整方案见 [deploy.md](./deploy.md)。
> 系统级同名服务 `pi-web-xyy.service`（指向源码目录 `/home/<USER>/app/github/pi-web`，端口 7000）**保持冻结——禁止停止、禁止修改**。
> 本文档保留为**其他机器**的通用安装示例。

## 1. 创建服务文件

```bash
sudo tee /etc/systemd/system/pi-web-xyy.service > /dev/null <<'EOF'
[Unit]
Description=pi-web-xyy (Web UI for the pi coding agent)
Documentation=https://github.com/agegr/pi-web
After=network.target

[Service]
Type=simple
# 用部署用户运行; 若用 root 全局安装则需先 chown 给该用户
User=lab
# 注意: systemd 环境没有 nvm 的 PATH, node 必须写绝对路径
ExecStart=/home/<USER>/.nvm/versions/node/v24.16.0/bin/node /home/<USER>/.nvm/versions/node/v24.16.0/lib/node_modules/pi-web-xyy/bin/pi-web.js --no-open
Restart=on-failure
RestartSec=3
Environment=NODE_ENV=production
Environment=PI_WEB_HOSTNAME=0.0.0.0
Environment=PORT=7001
# 如需认证: 设置强密码 (用户名固定为 pi)
Environment=PI_WEB_PASSWORD=change-me-to-a-long-random-password
# 密码等敏感项更推荐用 EnvironmentFile=/etc/pi-web-xyy.env 单独存放

[Install]
WantedBy=multi-user.target
EOF
```

要点：

- `ExecStart` 指向**全局包内的启动器**，与包目录、工作目录无关（`bin/pi-web.js` 用 `__dirname` 定位自身）。
- node 必须写绝对路径（nvm 安装时在 `~/.nvm/versions/node/<版本>/bin/node`）。
- `--no-open` 是后台服务必需的（无桌面环境时不会尝试开浏览器）。
- 全局包若由 root 安装（`sudo npm i -g`），文件归 root，`User=lab` 运行时 `.next/cache` 可能不可写；建议以部署用户执行 `npm i -g`。

## 2. 加载并开机自启

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now pi-web-xyy   # 立即启动 + 开机自启
systemctl status pi-web-xyy              # 查看状态
journalctl -u pi-web-xyy -f              # 跟踪日志
```

Ubuntu 24.04 (systemd 255) 下 `enable --now` 一步完成注册与启动。确认监听：

```bash
ss -tlnp | grep 7001
```

## 3. 常用操作

```bash
sudo systemctl restart pi-web-xyy    # 重启 (升级后)
sudo systemctl stop pi-web-xyy       # 停止
sudo systemctl disable --now pi-web-xyy  # 停止并取消开机自启
sudo rm /etc/systemd/system/pi-web-xyy.service && sudo systemctl daemon-reload  # 完全卸载
```

## 4. 升级流程 (npm 包形态)

```bash
# 发布侧 (feat/build-package 工作树)
npm run build
npm run pack                         # → dist/pi-web-xyy-<版本>.tgz

# 服务器侧
npm i -g ./dist/pi-web-xyy-<版本>.tgz   # 以部署用户执行, 覆盖安装
sudo systemctl restart pi-web-xyy
```

回滚：`npm i -g ./dist/pi-web-xyy-<上一版本>.tgz` + restart。

## 5. 安全提示

- `PI_WEB_HOSTNAME=0.0.0.0` + Basic Auth 是明文 HTTP，请勿直接暴露公网；推荐套 HTTPS 反向代理（nginx/caddy）或可信 VPN。
- 反向代理场景可设置 `PI_WEB_ALLOWED_HOSTS=<外部域名>` 限定信任来源。
- 密码等敏感环境变量建议放进 `/etc/pi-web-xyy.env`（`chmod 600`）并用 `EnvironmentFile=` 加载。
