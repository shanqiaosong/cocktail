# Cocktail

Vue + Express + MongoDB 鸡尾酒工具，生产地址：

<https://eddieshan.com/cocktail/>

## 本地开发

MongoDB 运行于 `mongodb://127.0.0.1:27017/cocktails` 时：

```bash
npm ci
npm run sync-db
npm run serve
npm run dev
```

访问 <http://localhost:5173/cocktail/>。

## 自动部署

推送到 GitHub `main` 分支后，`.github/workflows/deploy.yml` 会：

1. 安装依赖并构建前端。
2. 上传前后端发布包到服务器。
3. 将仓库内的数据快照同步到线上 MongoDB。
4. 使用 PM2 重载 `cocktail` 服务。
5. 检查本地服务和公开网址。

服务器部署目录为 `/home/ubuntu/apps/cocktail`，服务端口为 `8089`。
GitHub Actions secrets 与 `magnet-search` 项目相同：

- `DEPLOY_HOST`
- `DEPLOY_PORT`
- `DEPLOY_USER`
- `DEPLOY_SSH_KEY`
- `DEPLOY_KNOWN_HOSTS`

首次部署前，将 [`deploy/nginx-cocktail.conf`](deploy/nginx-cocktail.conf)
中的两个 `location` 添加到现有 `eddieshan.com` HTTPS `server` 配置，
然后执行 `nginx -t` 和 `systemctl reload nginx`。
