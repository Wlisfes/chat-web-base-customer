# 客户门户部署记录

## 2026-12-27

- 变更内容：短信「号码文件」列表将下载/预览统一走 `fetchCheckUrlBlank`（`web/utils/modules/common.tsx`）：`download` 用临时 `<a>` 标签打开下载地址（跨域时文件名由服务端 `response-content-disposition` 决定），`check` 用 `windowOpen` 打开 kkFileView 地址；表格默认边距由 12 调整为 16，命令列加 `min-w-130`。涉及 `web/views/sms/folder/index.vue`、`web/components/common/database/common-database-table.vue`、`web/hooks/modules/hook-column-service.tsx`。
- 影响机器：云服务器 `47.119.21.228`（`chat-web-cloud-customer` 容器）。
- 机器侧操作：推送 `developer` 合并到 `main` 后，由 GitHub Actions「构建并部署客户门户」自动构建镜像并更新容器，无需手工操作。
- 验证命令：`yarn build`；打开 `https://web.lisfes.cn` 的号码文件列表，下载文件名应为「原始文件名_YYYYMMDDHHmmss.xlsx」，预览打开 LuckySheet 页面。

## 2026-11-06

- 变更内容：客户门户按管理端方式部署到云服务器 `47.119.21.228`。新增独立 SSR 容器 `chat-web-cloud-customer`，边缘 Nginx 增加 `web.lisfes.cn` 反代，不替换 `chat-web-cloud-nginx`。生产 API 地址为 `https://chat-web.lisfes.cn`。
- 影响机器：云服务器 `47.119.21.228`。
- 机器侧操作：DNS 增加 `web.lisfes.cn` A 记录到 `47.119.21.228`；签发 `/etc/letsencrypt/live/web.lisfes.cn`；Gateway CORS 允许 `https://web.lisfes.cn`。
- 验证命令：`docker compose -f deploy/compose.yml config --quiet`；容器健康；`Host: web.lisfes.cn` 的 `/health` 返回 `healthy`。
