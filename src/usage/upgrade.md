# 升级到 1.3

本页面向从 1.1 / 1.2 升级到 1.3 的站点，以及要把主题、插件迁到 1.3 的开发者。内容基于 Typecho 1.3.1（v1.3.1-rc）核对，官方的对应说明见[升级](https://docs.typecho.org/guide/getting-started/upgrade)和[主题与插件迁移到 1.3](https://docs.typecho.org/develop/migrate-to-1-3)。

Typecho 的升级分两步：先替换程序文件，再用管理员账号登录后台执行升级程序（更新数据库）。

## 升级前检查

| 项目 | 要求 |
| --- | --- |
| PHP | **7.4.0 及以上**（1.2 只要求 7.2）。程序自身没有做版本比较，PHP 偏低时看到的是语法错误，所以替换文件前先确认 Web 服务器使用的 PHP 版本 |
| 数据库 | MariaDB / MySQL 5.5.3+、PostgreSQL 9.1+、SQLite 3.7.11+，和 1.2 一致 |
| 当前版本 | 1.1.0 及以上才能直接升级，更早的版本先用 1.1 的升级程序升到 1.1 |
| 备份 | 数据库、`usr/` 目录和 `config.inc.php` 三样都要备份；升级会修改数据库，回退时靠的就是这些备份 |

从 1.1 直接升上来的站点，`comments` 表有两列的长度可能还是旧值，先手动改好再升级（以默认前缀 `typecho_` 为例，SQLite 跳过这一步）：

```sql
-- MySQL / MariaDB
ALTER TABLE `typecho_comments` MODIFY COLUMN `agent` varchar(511);
ALTER TABLE `typecho_comments` MODIFY COLUMN `url` varchar(255);

-- PostgreSQL
ALTER TABLE "typecho_comments" ALTER COLUMN "agent" TYPE varchar(511);
ALTER TABLE "typecho_comments" ALTER COLUMN "url" TYPE varchar(255);
```

1.3 删除了历史升级脚本，只保留了 1.3.0 自己那一步，所以 1.2 里做过的这项调整要在升级前补上。

## 第一步：替换程序文件

1. 下载并解压新版本安装包。
2. 删除站点里的旧程序文件，再从新包里复制这几项：

   | 替换 | 说明 |
   | --- | --- |
   | `admin/` | 后台。改过后台目录名的站点，替换你自己命名的那个目录 |
   | `var/` | 程序核心 |
   | `install/` | 安装程序的建表脚本与表单 |
   | `index.php` | 入口 |
   | `install.php` | 安装程序 |

   `config.inc.php` 和 `usr/` 保持原样，前者存着数据库连接，后者是主题、插件和上传的文件。先删再拷是为了清掉新版已经移除的旧文件。
3. 新包的 `usr/themes/` 里多了官方主题 `classic-22`，想用的话把这个目录单独复制到站点的 `usr/themes/` 下，再到「控制台 → 外观」里启用。`usr/themes/default` 留在原地，免得丢掉自己的修改。

## 第二步：在后台执行升级

用**管理员**账号登录后台，程序检测到版本比数据库里记录的新，会自动进入升级页。点击「完成升级」，看到「升级已经完成」即可。

1.3 的升级程序会做这些事：

| 改动 | 说明 |
| --- | --- |
| 路由 | `feed` 和 `comment_page` 两条路由改由 `Widget\Feed`、`Widget\CommentPage` 处理 |
| 选项改名 | `commentsRequireURL` 改为 `commentsRequireUrl` |
| 草稿 | 已发布内容的草稿改为新类型 `revision`（修订版本） |
| 附件信息 | 由 PHP 序列化格式改为 JSON |
| 插件与主题设置 | `plugins`、`actionTable`、`panelTable` 以及所有 `plugin:*`、`theme:*` 选项改为 JSON |

1.3.0 正式版有一个问题：某一整批（100 个）附件都已经转换过时，升级程序会卡住。这个问题在 1.3.1 已修复，仍在用 1.3.0 升级的站点请看官方说明里的处理办法。

## 1.3.1 需要留意的三处

1.3.1 相比 1.3.0 以安全修复为主，下面三点升级后要留意：

- **密码哈希**：用户登录或修改密码后，密码改用 `password_hash()` 保存，这个过程是单向的。回到 1.3.0 时这些账号（包括管理员）会登录失败，只能用 SQL 重置密码：

  ```sql
  UPDATE typecho_users SET password = MD5('临时密码') WHERE uid = 1;
  ```

- **XML-RPC**：`metaWeblog.editPost` 现在遵循 `publish` 参数的默认值，省略这个参数时会直接发布；`<string>` 的首尾空白会被保留。
- **出站请求**：Pingback 和远程抓取附件现在只允许访问公网地址。服务器通过代理上网或使用特殊 DNS 时，升级后检查一下这两项功能。

## 升级之后

- 到控制台确认页脚的版本号已经更新。
- 逐个检查启用中的插件和当前主题，老插件和老主题可能需要按下文调整。
- 出现空白页或 500 错误时，先禁用插件、切回自带主题排查；在 `config.inc.php` 里加 `define('__TYPECHO_DEBUG__', true);` 可以看到详细的报错信息。

## 用 Docker 部署的站点

官方镜像的 `config.inc.php` 在 `/app` 根目录，重建容器时会随旧容器一起消失。升级时保持只挂载 `/app/usr`，保留 `TYPECHO_INSTALL=1`、`TYPECHO_SITE_URL` 和全部 `TYPECHO_DB_*` 变量，再加上 `TYPECHO_DB_NEXT=keep`，把镜像标签换成新版本后重建容器，最后同样用管理员登录后台执行升级。细节见官方说明的[用容器部署的站点](https://docs.typecho.org/guide/getting-started/upgrade)一节。

## 主题需要改的地方

| 检查项 | 说明 |
| --- | --- |
| `commentsRequireURL` | 改为 `$this->options->commentsRequireUrl`，旧名字读到的是空值 |
| `$this->pings()` | 1.3.0 和 1.3.1-rc 下调用会触发致命错误，改用[按 type 筛选](../theme-develop/template-basic/divide-comment-and-pingback.md)的写法 |
| `$comment->parentContent['title']` | `parentContent` 变成了内容对象，写成 `$comment->parentContent->title` |
| `$content->pathinfo` | 改名为 `$content->path` |
| `$content->description` | 已弃用，改用 `$content->plainExcerpt` |
| `$archive->setField()` 等方法 | 只保留在编辑组件上，前台的 `Widget\Archive` 改为直接操作 `fields` 表，见[常用模板函数](../theme-develop/template-extend/useful-functions.md) |
| 直接读写 `options` 表 | 主题设置、插件设置改为 JSON 存储，用 `json_decode()` / `json_encode()` |
| `$request->xxx` | 魔术属性访问已弃用，改用 `$request->get('xxx')` 和 `$request->is('xxx')` |
| `$this->header()` 的输出 | 新增了 canonical 和 Open Graph / Twitter 标签，主题自己输出这些标签时用 `$this->header('social=')` 关闭，见[自定义头部](../theme-develop/template-basic/custom-header.md) |
| `Textarea`、`Select` 选项 | 标题参数必填，见[主题选项开发](../theme-develop/template-extend/theme-options.md) |

`comments()` 返回的始终是评论和回响的合集，`$this->comments('comment')` 这类写法的参数依旧被忽略，见[分离文章的评论和引用通告](../theme-develop/template-basic/divide-comment-and-pingback.md)。继承核心 Widget 写的自己类，要给重写的属性和方法加上和父类一致的类型声明。

## 插件需要改的地方

| 检查项 | 说明 |
| --- | --- |
| `Widget\Login` 的钩子 | `loginFail` 改为 `loginFailure`，`loginSucceed` 改为 `loginSuccess` |
| `feedItem`、`commentFeedItem` | 句柄从 `Widget\Archive` 改为 `Widget\Feed` |
| 回调参数 | 1.3 起回调末位没有额外参数；`filter` 类回调的首参是被过滤的值，必须返回新值，见[Hook 参考手册](../plugin-develop/hooks-reference.md) |
| `excerpt` 钩子 | 核心始终执行后续逻辑，回调收到的是渲染后的正文 |
| `isFieldReadOnly`、`getDefaultFieldItems` | 现在同时挂在 `Widget\Base\Contents`、`Widget\Contents\Post\Edit`、`Widget\Contents\Page\Edit` 三个句柄上 |
| 自己触发钩子 | `Typecho\Plugin::factory('X')->hook(...)` 改为 `->call('hook', ...)` 或 `->filter('hook', $value, ...)`，见[Hook 基础使用](../plugin-develop/hooks-usage#触发自己的钩子) |
| 直接读写 `options` 表或附件的 `text` 字段 | 改为 JSON；写入数组时可以用新增的 `Helper::setOption($name, $value)` |
| `Widget\Upload` 的 `attachmentHandle` | 回调收到的第一个参数从数组变成了 `Typecho\Config` 对象 |
| 查询草稿 | 已发布内容的草稿类型是 `revision`，直接查 `contents` 表时要把这个类型算进去 |

## 相关页面

- 1.3 的新功能（修订版本、页面树、新上传器、官方主题 classic-22 等）见官方的[1.3 新特性与变更](https://docs.typecho.org/guide/getting-started/whats-new-1-3)
- 旧类名与新类名的对照见官方的[旧类名对照表](https://docs.typecho.org/develop/reference/class-aliases)
