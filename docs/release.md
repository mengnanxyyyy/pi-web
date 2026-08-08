# 本地打包发布流程 (pi-web-xyy)

本项目是 `agegr/pi-web` 的个人定制分支：核心代码跟随上游同步，扩展功能以 `-0.N` 版本后缀标识。
**不发 npm registry、不发 GitHub Release**，通过 `npm pack` 打成本地 tarball 后全局安装。

## 版本规则

```
<上游版本>-0.<序号>
```

- `0.8.6-0.1`：基于上游 0.8.6 的第 1 次定制发布
- `0.8.6-0.2`：上游未更新，自己新增扩展后的第 2 次发布
- `0.8.7-0.1`：上游发布新版本并同步核心后，序号重新起算

## 1. 同步上游核心

```bash
git fetch origin
git merge origin/main
# 若有冲突, 解决后提交
```

上游 `main` 即 `agegr/pi-web`（本仓库 origin）。同步后上游 `package.json` 的 version 即为新基础版本。

## 2. 设置版本号

先看上游当前版本（同步后本地 `package.json` 的 version），再决定本次序号：

```bash
# 示例: 上游为 0.8.6, 本次是第 1 次定制发布
npm version 0.8.6-0.1 --no-git-tag-version
```

- 同步上游后首次发布：`<上游版本>-0.1`
- 纯扩展更新：`<上游版本>-0.<上次序号+1>`

## 3. 构建

```bash
npm run build
```

产出预编译 `.next/`（已 gitignore，不污染仓库）。

## 4. 本地打包

```bash
npm run pack
```

等价于 `mkdir -p dist && npm pack --pack-destination dist`，产物输出到 `dist/` 目录：`dist/pi-web-xyy-<version>.tgz`（如 `dist/pi-web-xyy-0.8.6-0.1.tgz`）。tarball 内含预编译 `.next` 与启动器 `bin/pi-web.js`，安装后无需再构建。`dist/` 已被 gitignore，不提交。

## 5. 本机全局安装

```bash
npm i -g ./dist/pi-web-xyy-<version>.tgz
```

- 以 `lab` 用户执行，保持全局包文件所有权为 `lab:lab`
- 全局命令名为 `pi-web-xyy`，与本机已存在的 `pi-web` 命令（`@agegr/pi-web`）互不冲突
- 安装即覆盖旧版本（同包名升级）

## 6. 启动 / 重启实例

```bash
pi-web-xyy --no-open -p <端口>   # 前台运行, Ctrl+C 停止
```

- 本机现行生产服务为**用户级 systemd 服务，端口 7700（专属）**，部署与管理见 [deploy.md](./deploy.md)
- 端口避开现有服务：系统级 `pi-web-xyy.service` 的 7000、用户级 7700、dev 30141、pi-web-server 8504
- 会话/模型数据读取 `~/.pi/agent/`，与包安装位置无关

## 7. 验证

- `pi-web-xyy --help` 或直接启动后浏览器访问 `http://<host>:<port>`
- 页面显示版本号应为 `0.8.6-0.1`（`NEXT_PUBLIC_APP_VERSION` 构建时注入）

## 回滚

```bash
npm i -g ./dist/pi-web-xyy-<上一版本>.tgz   # 旧 tarball 留档在 dist/
```

## 注册为 systemd 服务 (可选)

Ubuntu 24.04 开机自启、systemd 服务完整示例见 [systemd.md](./systemd.md)（通用模板，其他机器用）。
本机现行生产部署（用户级服务、7700 专属端口、升级/回滚流程）见 [deploy.md](./deploy.md)。

## 约束

- 系统级 systemd 服务 `pi-web-xyy.service`（指向源码目录 `/home/<USER>/app/github/pi-web`，端口 7000）**禁止停止、禁止修改**；现行生产服务为本机用户级 `pi-web-xyy.service`（端口 7700，见 [deploy.md](./deploy.md)）
- 发布过程在 `feat/build-package` 工作树进行；`next build` 是发布时的例外操作，平时开发只跑 `npm run dev`
- 若将来需要远程部署或多人使用，可改回 `npm publish --access public` 流程（本文件第 4 步的 tarball 内容一致，可无缝切换）
