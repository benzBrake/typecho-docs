# 手动安装

本文档对应 Typecho 1.3.1，下载见 [Releases](https://github.com/typecho/typecho/releases)。1.3.1 当前是预发布版 v1.3.1-rc，正式版发布前也可以先用最新的正式版 v1.3.0：[下载 v1.3.0](https://github.com/typecho/typecho/releases/download/v1.3.0/typecho.zip)。

## 必备条件 ⚠️

1. [PHP 7.4](http://www.php.net/) 以上（1.2 只要求 7.2）
2. [MariaDB](https://mariadb.org/) / [MySQL](http://mysql.com/)（5.5.3 以上）、[PostgreSQL](http://www.postgresql.org/)（9.1 以上）或 [SQLite](http://sqlite.org/)（3.7.11 以上）任意一种数据库支持，并在 PHP 中安装了相关扩展
3. `mbstring`、`json`、`Reflection` 扩展（安装程序会检查）
4. cURL 扩展（Pingback、XML-RPC 等远程请求使用）

安装 Typecho 的过程和大多数博客程序一样，跟着安装向导依次完成即可。安装中若遇到问题，可以随时到 Typecho 的[社区](http://forum.typecho.org/)寻求帮助

已经装过旧版本的站点请看[升级到 1.3](../upgrade)，直接覆盖文件前要先确认 PHP 版本。

## 安装向导

### 解压缩安装包

解压缩后你会看到如下的目录结构

```
/admin/
/install/
/usr/
/var/
/LICENSE.txt
/index.php
/install.php
```

### 上传至服务器 WEB 目录

将上面列出的所有文件和目录上传到服务器上的指定目录，如 DocumentRoot 目录或者任何你希望安装 typecho 的目录。

### 访问你的 blog 地址

访问你的 blog 地址，会看到 Typecho 的安装向导，按照向导提示依次完成即可。

### 填写配置信息

按照程序安装向导的要求填写相关服务器参数和初始化设置信息，完成后点击下一步。使用 MySQL 时「数据库地址」也可以填 Unix socket 路径，PostgreSQL 可以选择启用 SSL。

### 完成安装

在安装成功界面中会显示自动生成的初始登录密码，请务必牢记或马上进入后台按提示更改。已经大功告成，祝您 Typecho 使用愉快！:)

**万一丢失初始密码，可以删除安装目录下生成的 config.inc.php 文件，然后重新安装选择保留原有数据库即可。**

环境要求的完整说明见官方文档的[环境要求](https://docs.typecho.org/guide/getting-started/requirements)。
