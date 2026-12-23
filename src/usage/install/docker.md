# 使用 Docker 安装

官方镜像 `joyqi/typecho` 的标签由「Typecho 版本 + PHP 版本 + 运行方式」组成，例如 `1.3.0-php8.2-apache`。`nightly-*` 标签跟随开发分支，当前对应 1.3.1-rc。镜像没有 `latest` 标签，使用时请写明版本。

## 使用 `docker run`

```
$ docker run --name typecho-server -e TYPECHO_SITE_URL=https://your-domain.com -d joyqi/typecho:nightly-php8.2-apache
```

## 使用 `docker compose`

```
services:
  typecho:
    image: joyqi/typecho:nightly-php8.2-apache
    container_name: typecho-server
    restart: always
    environment:
      - TYPECHO_SITE_URL=https://your-domain.com
    ports:
      - 8080:80
    volumes:
      - /var/typecho:/app/usr
```

1. 替换 `your-domain.com` 为你的域名。
2. Port `8080` 只是示例端口，修改为你需要映射的端口
3. `/var/typecho` 是你的 Typecho 数据目录，你可以使用任何你喜欢的目录，但请确保目录存在且可写。

镜像还支持通过环境变量自动完成安装（`TYPECHO_INSTALL=1` 加上 `TYPECHO_DB_*`、`TYPECHO_USER_*` 系列变量），变量列表、用数据库容器配合部署、以及容器站点的升级方法，见官方文档的[容器与云主机部署](https://docs.typecho.org/guide/operations/containers)。
