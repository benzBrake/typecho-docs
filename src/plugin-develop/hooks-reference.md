# Hook 参考手册

这里列出 Typecho 1.3.1 的所有 Hook 点（内容基于 v1.3.1-rc 核对），使用方式参见[Hook 基础使用](hooks-usage)。官方维护的同一份清单见[钩子列表](https://docs.typecho.org/develop/reference/hooks)。

::: tip 类型说明
- **call**：通知类。回调按「参数」一栏的顺序接收参数，返回值多数时候被忽略，例外见[返回值](#返回值)。
- **filter**：过滤器。回调收到的第一个参数就是要处理的值，必须返回处理后的值。
- 带 **trigger**：只要有插件注册了这个 Hook，核心的默认逻辑就会被跳过，由插件接管。

**回调参数规则（1.3 起有变化）**

- `call`：回调参数与「参数」一栏完全一致。多个回调依次执行，`call` 返回最后一个回调的返回值。
- `filter`：回调依次收到「被过滤的值、其余参数、被过滤的值」，也就是首参和末位参数是同一个值；每个回调必须返回新值，返回值作为下一个回调的输入。
:::

源码位置以 Typecho v1.3.1-rc 为准。相比 1.2.1 的变化：

| 类型 | 内容 |
| ---- | ---- |
| 触发方式 | 核心改用 `->trigger($plugged)->call('name', ...)` 和 `->filter('name', $value, ...)` 触发，魔术调用 `->name(...)` 已标记弃用，插件自己触发钩子的写法见[Hook 基础使用](hooks-usage#触发自己的钩子) |
| 改名 | `Widget\Login` 的 `loginFail` 改为 `loginFailure`，`loginSucceed` 改为 `loginSuccess` |
| 迁移 | `feedItem`、`commentFeedItem` 从 `Widget\Archive` 移到 `Widget\Feed`；`isFieldReadOnly`、`getDefaultFieldItems` 增加了 `Widget\Base\Contents` 句柄 |
| 新增 | `Widget\Contents\Page\Rows` 的 `listPages` |
| 类型 | `Widget\Base\Contents` 的 `excerpt` 由 filter+trigger 变为 filter，收到的是渲染后的正文 |

## 返回值

下面这些 Hook 多以 `call` 触发，核心却会使用回调的返回值，注册后必须按要求返回：

| 句柄 | Hook 名称 | 回调应返回 |
| ---- | --------- | ---------- |
| `Widget\User` | `login` | 布尔值，作为登录结果 |
| `Widget\User` | `hashValidate` | 布尔值，表示密码是否正确 |
| `Widget\Archive` | `select` | `Typecho\Db\Query` 查询对象，核心会在它上面继续追加条件和分页 |
| `Widget\Archive` | `handle` | 布尔值，为 `true` 表示已接管该归档类型 |
| `Widget\Upload` | `attachmentHandle` | 字符串，附件的访问地址 |
| `Widget\Upload` | `deleteHandle` | 布尔值，表示是否删除成功 |
| `Widget\Upload` | `uploadHandle`、`modifyHandle` | 附件信息数组（`name`、`path`、`size`、`type`、`mime`），失败时返回 `false` |
| `Widget\Feed` | `feedItem`、`commentFeedItem` | 字符串或 `null`，作为 XML 原样追加到订阅条目末尾 |
| `Widget\Base\Contents`、`Widget\Contents\Post\Edit`、`Widget\Contents\Page\Edit` | `isFieldReadOnly` | 布尔值，为 `true` 时该自定义字段只读 |

`filter` 类型的 Hook 一律要求返回处理后的值。

## 完整 Hook 列表

### 入口与后台

#### index.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ---- | ---- | -------------- | --------------- |
| `begin`   | call | 无   | 系统启动时调用 | `index.php:20` |
| `end`     | call | 无   | 系统结束时调用 | `index.php:26` |

这里展示一下 **call** 类型 Hook 到底如何用，后面就省略了。

```php
<?php
namespace TypechoPlugin\Demo;

use Typecho\Plugin\PluginInterface;

class Plugin implements PluginInterface
{
    public static function activate()
    {
        \Typecho\Plugin::factory('index.php')->begin = [Plugin::class, 'render']; // [!code ++]
    }

    public static function deactivate() {}
    public static function config($form) {}
    public static function personalConfig($form) {}

    public static function render() // [!code ++]
    {
        echo '<p>这里是begin接口的输出</p>'; // [!code ++]
    }
}
```

#### admin/common.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ---- | ---- | -------------- | --------------------- |
| `begin`   | call | 无   | 后台公共初始化时调用 | `admin/common.php:18` |

#### admin/header.php

| Hook 名称 | 类型   | 参数      | 说明 | 源码位置 |
| --------- | ------ | --------- | ---------------- | ---------------------- |
| `header`  | filter | `$header` | 过滤后台头部内容 | `admin/header.php:11` |

#### admin/footer.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ---- | ---- | ---------- | --------------------- |
| `begin`   | call | 无   | 后台底部开始 | `admin/footer.php:2` |
| `end`     | call | 无   | 后台底部结束 | `admin/footer.php:7` |

#### admin/menu.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ---- | ---- | -------------- | ------------------ |
| `navBar`  | call | 无   | 后台导航栏扩展 | `admin/menu.php:10` |

### 内容编辑

#### admin/write-post.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------------ | ------- | -------------- | -------------------------- |
| `content` | call | `$post` | 文章内容编辑区域 | `admin/write-post.php:78` |
| `option` | call | `$post` | 文章选项侧边栏 | `admin/write-post.php:119` |
| `advanceOption` | call | `$post` | 文章高级选项 | `admin/write-post.php:173` |
| `richEditor` | call+trigger | `$post` | 富文本编辑器替换 | `admin/write-post.php:204` |
| `bottom` | call | `$post` | 页面底部扩展 | `admin/write-post.php:211` |

#### admin/write-page.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------------ | ------- | -------------- | -------------------------- |
| `content` | call | `$page` | 页面内容编辑区域 | `admin/write-page.php:94` |
| `option` | call | `$page` | 页面选项侧边栏 | `admin/write-page.php:145` |
| `advanceOption` | call | `$page` | 页面高级选项 | `admin/write-page.php:177` |
| `richEditor` | call+trigger | `$page` | 富文本编辑器替换 | `admin/write-page.php:207` |
| `bottom` | call | `$page` | 页面底部扩展 | `admin/write-page.php:214` |

#### admin/editor-js.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ---------------- | ---- | ----------- | ------------------- | ------------------------- |
| `markdownEditor` | call | `$content` | Markdown 编辑器增强 | `admin/editor-js.php:140` |

#### admin/write-js.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ---- | ---- | -------------- | ---------------------- |
| `write`   | call | 无   | 编写页面 JS 增强 | `admin/write-js.php:2` |

#### admin/theme-editor.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ---- | -------- | ---------- | --------------------------- |
| `bottom`  | call | `$files` | 主题编辑器底部 | `admin/theme-editor.php:46` |

#### admin/profile.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ---- | ---- | -------------- | ---------------------- |
| `bottom`  | call | 无   | 个人资料页面底部 | `admin/profile.php:60` |

### Widget 内容展示

#### Widget\Archive

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ---------------- | ------------ | ------ | -------------------------------------- | -------------------------- |
| `select` | call+trigger | `$archive` | 接管归档查询的构建，回调必须返回查询对象 | `var/Widget/Archive.php:610` |
| `handleInit` | call | `$archive`, `$select` | 归档初始化完成后调用 | `var/Widget/Archive.php:651` |
| `handle` | call | `$type`, `$archive`, `$select` | 处理自定义归档类型，返回 `true` 表示已接管 | `var/Widget/Archive.php:665` |
| `query` | call+trigger | `$archive`, `$select` | 接管归档数据的查询执行 | `var/Widget/Archive.php:1421` |
| `indexHandle` | call | `$archive`, `$select` | 首页请求处理 | `var/Widget/Archive.php:1529` |
| `error404Handle` | call | `$archive`, `$select` | 404 错误页面处理 | `var/Widget/Archive.php:1573` |
| `singleHandle` | call | `$archive`, `$select` | 单篇内容请求处理 | `var/Widget/Archive.php:1731` |
| `categoryHandle` | call | `$archive`, `$select` | 分类归档请求处理 | `var/Widget/Archive.php:1822` |
| `tagHandle` | call | `$archive`, `$select` | 标签归档请求处理 | `var/Widget/Archive.php:1896` |
| `authorHandle` | call | `$archive`, `$select` | 作者归档请求处理 | `var/Widget/Archive.php:1952` |
| `dateHandle` | call | `$archive`, `$select` | 日期归档请求处理 | `var/Widget/Archive.php:2055` |
| `search` | call+trigger | `$keywords`, `$archive` | 接管搜索 | `var/Widget/Archive.php:2071` |
| `searchHandle` | call | `$archive`, `$select` | 搜索结果请求处理 | `var/Widget/Archive.php:2137` |
| `pageNav` | call+trigger | `$currentPage`, `$total`, `$pageSize`, `$prev`, `$next`, `$splitPage`, `$splitWord`, `$template`, `$query` | 接管文章分页输出 | `var/Widget/Archive.php:765` |
| `headerOptions` | filter | `$allows`, `$archive` | 过滤头部允许输出的项 | `var/Widget/Archive.php:1015` |
| `header` | call | `$header`, `$archive` | 头部内容输出后调用 | `var/Widget/Archive.php:1238` |
| `footer` | call | `$archive` | 底部渲染时调用 | `var/Widget/Archive.php:1246` |
| `beforeRender` | call | `$archive` | 模板渲染前调用 | `var/Widget/Archive.php:1387` |
| `afterRender` | call | `$archive` | 模板渲染后调用 | `var/Widget/Archive.php:1393` |

#### Widget\Feed

订阅输出在 1.3 中由独立的 `Widget\Feed` 负责，下面两个 Hook 也随之从 `Widget\Archive` 迁到这里。

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ---------------- | ------------ | ------ | -------------------------------------- | -------------------------- |
| `feedItem` | call+trigger | `$feedType`, `$archive` | 返回值追加到 RSS/Atom 条目末尾 | `var/Widget/Feed.php:168` |
| `commentFeedItem` | call+trigger | `$feedType`, `$comments` | 返回值追加到评论 Feed 条目末尾 | `var/Widget/Feed.php:139` |

### Widget 内容过滤

#### Widget\Base\Contents

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ------------------ | ------------ | -------------------- | ------------------------------------- | ------------------------------ |
| `filter` | filter | `$row`, `$widget` | 过滤内容行数据 | `var/Widget/Base/Contents.php:373` |
| `isFieldReadOnly` | call+trigger | `$fieldName` | 返回 `true` 时该自定义字段只读 | `var/Widget/Contents/EditTrait.php:59`、`193`、`251` |
| `getDefaultFieldItems` | call | `$layout` | 向编辑页添加默认自定义字段表单项 | `var/Widget/Contents/EditTrait.php:230` |
| `title` | filter+trigger | `$title`, `$widget` | 接管标题输出 | `var/Widget/Base/Contents.php:418` |
| `excerpt` | filter | `$content`, `$widget` | 过滤生成摘要所用的正文（已渲染的 HTML） | `var/Widget/Base/Contents.php:794` |
| `excerptEx` | filter | `$excerpt`, `$widget` | 过滤生成后的摘要 | `var/Widget/Base/Contents.php:797` |
| `markdown` | filter+trigger | `$text` | 接管 Markdown 解析 | `var/Widget/Base/Contents.php:820` |
| `autoP` | filter+trigger | `$text` | 接管自动段落处理 | `var/Widget/Base/Contents.php:837` |
| `content` | filter+trigger | `$text`, `$widget` | 接管正文输出 | `var/Widget/Base/Contents.php:863` |
| `contentEx` | filter | `$content`, `$widget` | 过滤生成后的正文 | `var/Widget/Base/Contents.php:870` |

#### Widget\Base\Comments

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ------------ | ------------ | -------------------- | ---------------------- | ------------------------------- |
| `filter` | filter | `$row`, `$widget` | 过滤评论行数据 | `var/Widget/Base/Comments.php:247` |
| `gravatar` | call+trigger | `$size`, `$rating`, `$default`, `$comment` | 接管头像输出 | `var/Widget/Base/Comments.php:290` |
| `markdown` | filter+trigger | `$text` | 接管评论的 Markdown 解析 | `var/Widget/Base/Comments.php:349` |
| `autoP` | filter+trigger | `$text` | 接管评论的自动段落处理 | `var/Widget/Base/Comments.php:366` |
| `content` | filter+trigger | `$text`, `$widget` | 接管评论内容输出 | `var/Widget/Base/Comments.php:486` |
| `contentEx` | filter | `$text`, `$widget` | 过滤生成后的评论内容 | `var/Widget/Base/Comments.php:492` |

#### Widget\Base\Metas

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ------ | ----------------- | -------------------------- | ------------------------- |
| `filter`  | filter | `$row`, `$widget` | 过滤分类、标签等元数据行 | `var/Widget/Base/Metas.php:96` |

#### Widget\Base\Users

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ------ | ----------------- | -------------- | ------------------------- |
| `filter`  | filter | `$row`, `$widget` | 过滤用户行数据 | `var/Widget/Base/Users.php:67` |

### 内容管理

#### Widget\Contents\Post\Edit

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ------------------- | ------ | --------------------- | --------------------------------- | --------------------------------- |
| `getDefaultFieldItems` | call | `$layout` | 注册在这个句柄上时，只影响文章编辑页 | `var/Widget/Contents/EditTrait.php:231` |
| `isFieldReadOnly` | call+trigger | `$fieldName` | 返回 `true` 时该自定义字段只读 | `var/Widget/Contents/EditTrait.php:200` |
| `write` | filter | `$contents`, `$edit` | 过滤文章写入数据 | `var/Widget/Contents/Post/Edit.php:66` |
| `finishPublish` | call | `$contents`, `$edit` | 文章发布完成后调用 | `var/Widget/Contents/Post/Edit.php:74` |
| `finishSave` | call | `$contents`, `$edit` | 文章保存完成后调用 | `var/Widget/Contents/Post/Edit.php:101` |
| `mark` | call | `$status`, `$cid`, `$edit` | 文章状态标记时调用 | `var/Widget/Contents/Post/Edit.php:170` |
| `finishMark` | call | `$status`, `$cid`, `$edit` | 文章状态标记完成 | `var/Widget/Contents/Post/Edit.php:215` |
| `delete` | call | `$cid`, `$edit` | 文章删除时调用 | `var/Widget/Contents/Post/Edit.php:246` |
| `finishDelete` | call | `$cid`, `$edit` | 文章删除完成后调用 | `var/Widget/Contents/Post/Edit.php:284` |

`$contents` 是即将写入数据库的文章数据数组，`$edit` 是当前的 Edit 组件对象，`$status` 是目标状态，`$cid` 是文章 cid（源码里这个值的变量名叫 `$post`，装的就是 cid）。

#### Widget\Contents\Page\Edit

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------ | --------------------- | ------------------- | --------------------------------- |
| `getDefaultFieldItems` | call | `$layout` | 注册在这个句柄上时，只影响独立页面编辑页 | `var/Widget/Contents/EditTrait.php:231` |
| `isFieldReadOnly` | call+trigger | `$fieldName` | 返回 `true` 时该自定义字段只读 | `var/Widget/Contents/EditTrait.php:200` |
| `write` | filter | `$contents`, `$edit` | 过滤页面写入数据 | `var/Widget/Contents/Page/Edit.php:74` |
| `finishPublish` | call | `$contents`, `$edit` | 页面发布完成后调用 | `var/Widget/Contents/Page/Edit.php:82` |
| `finishSave` | call | `$contents`, `$edit` | 页面保存完成后调用 | `var/Widget/Contents/Page/Edit.php:105` |
| `mark` | call | `$status`, `$cid`, `$edit` | 页面状态标记时调用 | `var/Widget/Contents/Page/Edit.php:150` |
| `finishMark` | call | `$status`, `$cid`, `$edit` | 页面状态标记完成 | `var/Widget/Contents/Page/Edit.php:166` |
| `delete` | call | `$cid`, `$edit` | 页面删除时调用 | `var/Widget/Contents/Page/Edit.php:197` |
| `finishDelete` | call | `$cid`, `$edit` | 页面删除完成后调用 | `var/Widget/Contents/Page/Edit.php:237` |

#### Widget\Contents\Page\Rows

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ------------ | ------ | ------------------ | -------------------------------- |
| `listPages` | call+trigger | `$options`, `$rows` | 接管独立页面列表的输出（1.3 新增） | `var/Widget/Contents/Page/Rows.php:95` |

#### Widget\Contents\Attachment\Edit

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ---- | --------------- | ------------------- | ------------------------------------------ |
| `delete` | call | `$cid`, `$edit` | 附件删除时调用 | `var/Widget/Contents/Attachment/Edit.php:306` |
| `finishDelete` | call | `$cid`, `$edit` | 附件删除完成后调用 | `var/Widget/Contents/Attachment/Edit.php:323` |

后台批量删除和清理孤立附件都经由同一个 `deleteByIds()` 方法，所以两条路径触发的都是上面这两处。

#### Widget\Comments\Edit

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------ | ---------------------- | ----------------------- | -------------------------------- |
| `mark` | call | `$comment`, `$edit`, `$status` | 评论状态标记时调用 | `var/Widget/Comments/Edit.php:90` |
| `delete` | call | `$comment`, `$edit` | 评论删除时调用 | `var/Widget/Comments/Edit.php:186` |
| `finishDelete` | call | `$comment`, `$edit` | 评论删除完成后调用 | `var/Widget/Comments/Edit.php:197` |
| `edit` | filter | `$comment`, `$edit` | 过滤评论编辑数据 | `var/Widget/Comments/Edit.php:303` |
| `finishEdit` | call | `$edit` | 评论编辑完成后调用 | `var/Widget/Comments/Edit.php:313` |
| `comment` | call | `$comment`, `$edit` | 后台回复评论、写入前调用 | `var/Widget/Comments/Edit.php:356` |
| `finishComment` | call | `$edit` | 后台回复评论完成后调用 | `var/Widget/Comments/Edit.php:366` |

##### $comment 参数说明
`$comment` 是一个数组，具体字段随 Hook 而异。

`mark`、`delete`、`finishDelete` 传入的是完整的评论行：

| 字段名 | 说明 |
|--------|------|
| `coid` | 评论ID，评论的唯一标识符 |
| `cid` | 内容ID，表示该评论所属的文章或页面ID |
| `author` | 评论者名称 |
| `mail` | 评论者邮箱（可能为NULL，表示未提供） |
| `url` | 评论者网站URL（可能包含重定向链接） |
| `ip` | 评论者IP地址 |
| `authorId` | 评论者用户ID（0表示匿名用户） |
| `ownerId` | 内容所有者ID（文章或页面的作者ID） |
| `agent` | 用户代理信息（包含发布平台和版本信息） |
| `text` | 评论内容 |
| `type` | 评论类型（如"comment"表示普通评论） |
| `status` | 评论状态（如"approved"表示已批准） |
| `parent` | 父评论ID（0表示直接对文章的评论） |
| `created` | 评论创建时间戳（Unix时间戳） |
| `date` | 日期对象（`\Typecho\Date` 类型，时间戳与 `created` 相同） |

`edit` 传入的是本次编辑提交的字段：`text`、`author`、`mail`、`url`，以及请求里带 `created` 时的 `created`；回调返回的数组会写回数据库。

`comment`（后台回复评论）传入的是即将写入的新评论数据：`cid`、`created`、`agent`、`ip`、`ownerId`、`authorId`、`type`（固定为 `comment`）、`author`、`mail`、`url`、`parent`（所回复评论的 coid）、`text`、`status`（固定为 `approved`）。

#### Widget\Comments\Archive

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ------------ | ------ | -------------------------------------- | ------------------------------------ |
| `pageNav` | call+trigger | `$currentPage`, `$total`, `$pageSize`, `$prev`, `$next`, `$splitPage`, `$splitWord`, `$template`, `$query` | 接管评论分页输出 | `var/Widget/Comments/Archive.php:245` |
| `listComments` | call+trigger | `$options`, `$comments` | 接管评论列表输出 | `var/Widget/Comments/Archive.php:295` |
| `reply` | call+trigger | `$word`, `$comment` | 接管回复链接输出 | `var/Widget/Comments/Archive.php:411` |
| `cancelReply` | call+trigger | `$word`, `$comment` | 接管取消回复链接输出 | `var/Widget/Comments/Archive.php:457` |

### 评论反馈

#### Widget\Feedback

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------ | ---------------------- | ---------------------- | ------------------------------ |
| `comment` | filter | `$comment`, `$content` | 过滤前台提交的评论数据 | `var/Widget/Feedback.php:258` |
| `finishComment` | call | `$feedback` | 评论提交完成后调用 | `var/Widget/Feedback.php:271` |
| `trackback` | filter | `$trackback`, `$content` | 过滤引用数据 | `var/Widget/Feedback.php:344` |
| `finishTrackback` | call | `$feedback` | 引用完成后调用 | `var/Widget/Feedback.php:350` |

### 用户系统

#### Widget\Register

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------ | ------------ | ------------------ | -------------------------- |
| `register` | filter | `$data` | 过滤用户注册数据 | `var/Widget/Register.php:84` |
| `finishRegister` | call | `$register` | 用户注册完成后调用 | `var/Widget/Register.php:90` |

#### Widget\Login

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ------------- | ---- | -------------------------------------------- | ---------- | ----------------------- |
| `loginFailure` | call | `$user`, `$name`, `$password`, `$remember` | 登录失败时调用（1.2.1 中名为 `loginFail`） | `var/Widget/Login.php:75` |
| `loginSuccess` | call | `$user`, `$name`, `$password`, `$remember` | 登录成功后调用（1.2.1 中名为 `loginSucceed`） | `var/Widget/Login.php:88` |

这两个 Hook 只在后台登录表单中触发，所有登录途径都会触发的是下面 `Widget\User` 的同名 Hook。

#### Widget\Logout

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ---- | ---- | -------------- | ------------------------ |
| `logout`  | call | 无   | 退出登录页面加载时调用 | `var/Widget/Logout.php:33` |

#### Widget\User

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| -------------------- | ------------ | ------------------------------------------------------------ | ------------------ | ----------------------- |
| `logout` | call+trigger | 无 | 接管登出逻辑 | `var/Widget/User.php:129` |
| `login` | call+trigger | `$name`, `$password`, `$temporarily`, `$expire` | 接管登录验证，回调必须返回布尔值 | `var/Widget/User.php:152` |
| `hashValidate` | call+trigger | `$password`, `$hash` | 接管密码校验，回调必须返回布尔值 | `var/Widget/User.php:174` |
| `loginSucceed` | call | `$user`, `$name`, `$password`, `$temporarily`, `$expire` | 登录成功后调用 | `var/Widget/User.php:198` |
| `loginFail` | call | `$user`, `$name`, `$password`, `$temporarily`, `$expire` | 登录失败后调用 | `var/Widget/User.php:203` |
| `simpleLoginFail` | call | `$user` | 简单登录失败时调用 | `var/Widget/User.php:249` |
| `simpleLoginSucceed` | call | `$user`, `$userRow` | 简单登录成功后调用 | `var/Widget/User.php:261` |

`$temporarily` 表示是否为临时登录，`$expire` 是登录有效期，`$user` 是当前的 User 组件对象，`$userRow` 是登录用户的行数据。

### 文件上传

#### Widget\Upload

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------------ | ------------------ | ---------------------------- | ------------------------ |
| `beforeUpload` | call | `$result` | 文件上传、入库前调用 | `var/Widget/Upload.php:306` |
| `upload` | call | `$upload` | 文件上传并入库后调用 | `var/Widget/Upload.php:333` |
| `uploadHandle` | call+trigger | `$file` | 接管文件保存，返回附件信息数组 | `var/Widget/Upload.php:364` |
| `beforeModify` | call | `$result` | 文件替换、入库前调用 | `var/Widget/Upload.php:139` |
| `modify` | call | `$upload` | 文件替换并入库后调用 | `var/Widget/Upload.php:149` |
| `modifyHandle` | call+trigger | `$content`, `$file` | 接管文件替换处理，返回附件信息数组 | `var/Widget/Upload.php:181` |
| `deleteHandle` | call+trigger | `$content` | 接管附件删除，返回是否删除成功 | `var/Widget/Upload.php:36` |
| `attachmentHandle` | call+trigger | `$attachment` | 接管附件访问地址，返回地址字符串 | `var/Widget/Upload.php:52` |
| `attachmentDataHandle` | call+trigger | `$content` | 接管附件内容读取，返回文件内容 | `var/Widget/Upload.php:72` |

`$file` 是 `$_FILES['file']` 那种上传文件数组，`$content` 是被替换或被删除附件的旧数据数组，`$attachment` 是附件信息的 `Typecho\Config` 对象，`$result` 是处理得到的附件信息数组，`upload` 和 `modify` 两个 Hook 里的 `$upload` 是当前的 Upload 组件对象。

`attachmentDataHandle` 虽然可以注册，核心自身目前没有调用 `Upload::attachmentDataHandle()` 的地方，所以这个 Hook 暂时没有触发的时机。

### 其他系统

#### Widget\XmlRpc

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| -------------- | ------ | ------------------- | ---------------------- | -------------------------- |
| `textFilter` | filter | `$text`, `$xmlrpc` | 过滤 XML-RPC 的正文内容 | `var/Widget/XmlRpc.php:342` |
| `upload` | call | `$xmlrpc` | XML-RPC 上传完成后调用 | `var/Widget/XmlRpc.php:1389` |
| `pingback` | filter | `$pingback`, `$post` | 过滤 Pingback 数据 | `var/Widget/XmlRpc.php:1723` |
| `finishPingback` | call | `$xmlrpc` | Pingback 完成后调用 | `var/Widget/XmlRpc.php:1729` |

#### Widget\Backup

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| -------- | ---- | ----------------------- | ------------------------- | ------------------------ |
| `export` | call | `$fp` | 备份导出时调用 | `var/Widget/Backup.php:129` |
| `import` | call | `$type`, `$header`, `$body` | 导入插件自定义表的数据时调用 | `var/Widget/Backup.php:330` |

#### Widget\Metas\Category\Rows

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ----------------- | ------------ | --------------- | -------------- | ---------------------------------- |
| `listCategories` | call+trigger | `$options`, `$rows` | 接管分类列表的输出 | `var/Widget/Metas/Category/Rows.php:59` |

### 所有 Widget 通用

下面两个 Hook 挂在 `\Typecho\Widget` 基类上（源码 `var/Typecho/Widget.php`），对所有继承它的组件都有效，用法见[Hook 基础使用](hooks-usage)的「动态属性扩展」和「动态方法扩展」。

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ------------ | ----------------- | ---------------------------------------- | --------------------------- |
| `callXxx` | call+trigger | `$widget`, `$args` | 为组件提供未定义的方法 `$widget->xxx(...)`，`Xxx` 为方法名首字母大写 | `var/Typecho/Widget.php:440` |
| `___xxx` | call+trigger | `$widget` | 为组件提供未定义的属性 `$widget->xxx`，`xxx` 为属性名 | `var/Typecho/Widget.php:476` |

1.3 起，动态属性和 `___xxx()` 方法算出来的值会缓存在当前这一行数据上，同一行里再次读取直接取缓存；给 `$widget->xxx` 赋值会覆盖这份缓存。
