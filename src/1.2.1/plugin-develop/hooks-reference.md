# Hook 参考手册

这里列出 Typecho 1.2.1 的所有 Hook 点，使用方式参见[Hook 基础使用](hooks-usage)。

::: tip 类型说明
- **call**：通知类，返回值被忽略。
- **filter**：过滤器，回调需要返回处理后的值。
- 带 **trigger**：只要有插件注册了这个 Hook，核心的默认逻辑就会被跳过，由插件接管。

所有 Hook 的回调都会比下表多收到一个末位参数：初值取第一个实参（无实参时为 `false`），有多个回调依次执行时，它取上一个回调的返回值。源码位置以 Typecho 1.2.1 为准。
:::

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
| `navBar`  | call | 无   | 后台导航栏扩展 | `admin/menu.php:8` |

### 内容编辑

#### admin/write-post.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------------ | ------- | -------------- | -------------------------- |
| `content` | call | `$post` | 文章内容编辑区域 | `admin/write-post.php:74` |
| `option` | call | `$post` | 文章选项侧边栏 | `admin/write-post.php:121` |
| `advanceOption` | call | `$post` | 文章高级选项 | `admin/write-post.php:175` |
| `richEditor` | call+trigger | `$post` | 富文本编辑器替换 | `admin/write-post.php:207` |
| `bottom` | call | `$post` | 页面底部扩展 | `admin/write-post.php:214` |

#### admin/write-page.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------------ | ------- | -------------- | -------------------------- |
| `content` | call | `$page` | 页面内容编辑区域 | `admin/write-page.php:69` |
| `option` | call | `$page` | 页面选项侧边栏 | `admin/write-page.php:107` |
| `advanceOption` | call | `$page` | 页面高级选项 | `admin/write-page.php:139` |
| `richEditor` | call+trigger | `$page` | 富文本编辑器替换 | `admin/write-page.php:170` |
| `bottom` | call | `$page` | 页面底部扩展 | `admin/write-page.php:177` |

#### admin/editor-js.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ---------------- | ---- | ----------- | ------------------- | ------------------------- |
| `markdownEditor` | call | `$content` | Markdown 编辑器增强 | `admin/editor-js.php:112` |

#### admin/write-js.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ---- | ---- | -------------- | ---------------------- |
| `write`   | call | 无   | 编写页面 JS 增强 | `admin/write-js.php:2` |

#### admin/theme-editor.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ---- | -------- | ---------- | --------------------------- |
| `bottom`  | call | `$files` | 主题编辑器底部 | `admin/theme-editor.php:63` |

#### admin/profile.php

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ---- | ---- | -------------- | ---------------------- |
| `bottom`  | call | 无   | 个人资料页面底部 | `admin/profile.php:60` |

### Widget 内容展示

#### Widget\Archive

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ---------------- | ------------ | ------ | -------------------------------------- | -------------------------- |
| `select` | filter+trigger | `$archive` | 接管归档查询的构建，返回查询对象 | `var/Widget/Archive.php:686` |
| `handleInit` | call | `$archive`, `$select` | 归档初始化完成后调用 | `var/Widget/Archive.php:727` |
| `handle` | filter | `$type`, `$archive`, `$select` | 处理自定义归档类型，返回值表示已接管 | `var/Widget/Archive.php:741` |
| `query` | call+trigger | `$archive`, `$select` | 接管归档数据的查询执行 | `var/Widget/Archive.php:1540` |
| `indexHandle` | call | `$archive`, `$select` | 首页请求处理 | `var/Widget/Archive.php:1652` |
| `error404Handle` | call | `$archive`, `$select` | 404 错误页面处理 | `var/Widget/Archive.php:1696` |
| `singleHandle` | call | `$archive`, `$select` | 单篇内容请求处理 | `var/Widget/Archive.php:1861` |
| `categoryHandle` | call | `$archive`, `$select` | 分类归档请求处理 | `var/Widget/Archive.php:1948` |
| `tagHandle` | call | `$archive`, `$select` | 标签归档请求处理 | `var/Widget/Archive.php:2020` |
| `authorHandle` | call | `$archive`, `$select` | 作者归档请求处理 | `var/Widget/Archive.php:2079` |
| `dateHandle` | call | `$archive`, `$select` | 日期归档请求处理 | `var/Widget/Archive.php:2165` |
| `search` | call+trigger | `$keywords`, `$archive` | 接管搜索 | `var/Widget/Archive.php:2181` |
| `searchHandle` | call | `$archive`, `$select` | 搜索结果请求处理 | `var/Widget/Archive.php:2230` |
| `pageNav` | call+trigger | `$currentPage`, `$total`, `$pageSize`, `$prev`, `$next`, `$splitPage`, `$splitWord`, `$template`, `$query` | 接管文章分页输出 | `var/Widget/Archive.php:840` |
| `headerOptions` | filter | `$allows`, `$archive` | 过滤头部允许输出的项 | `var/Widget/Archive.php:1082` |
| `header` | call | `$header`, `$archive` | 头部内容输出后调用 | `var/Widget/Archive.php:1266` |
| `footer` | call | `$archive` | 底部渲染时调用 | `var/Widget/Archive.php:1274` |
| `beforeRender` | call | `$archive` | 模板渲染前调用 | `var/Widget/Archive.php:1415` |
| `afterRender` | call | `$archive` | 模板渲染后调用 | `var/Widget/Archive.php:1421` |
| `feedItem` | filter+trigger | `$feedType`, `$archive` | 返回值追加到 RSS/Atom 条目末尾 | `var/Widget/Archive.php:1481` |
| `commentFeedItem` | filter+trigger | `$feedType`, `$comments` | 返回值追加到评论 Feed 条目末尾 | `var/Widget/Archive.php:1458` |

### Widget 内容过滤

#### Widget\Base\Contents

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ------------------ | ------------ | -------------------- | ------------------------------ | ------------------------------ |
| `filter` | filter | `$row`, `$widget` | 过滤内容行数据 | `var/Widget/Base/Contents.php:602` |
| `isFieldReadOnly` | filter+trigger | `$fieldName` | 返回 `true` 时该自定义字段只读 | `var/Widget/Base/Contents.php:314` |
| `title` | filter+trigger | `$title`, `$widget` | 接管标题输出 | `var/Widget/Base/Contents.php:664` |
| `excerpt` | filter+trigger | `$text`, `$widget` | 接管摘要的生成 | `var/Widget/Base/Contents.php:894` |
| `excerptEx` | filter | `$excerpt`, `$widget` | 过滤生成后的摘要 | `var/Widget/Base/Contents.php:903` |
| `markdown` | filter+trigger | `$text` | 接管 Markdown 解析 | `var/Widget/Base/Contents.php:914` |
| `autoP` | filter+trigger | `$text` | 接管自动段落处理 | `var/Widget/Base/Contents.php:931` |
| `content` | filter+trigger | `$text`, `$widget` | 接管正文输出 | `var/Widget/Base/Contents.php:957` |
| `contentEx` | filter | `$content`, `$widget` | 过滤生成后的正文 | `var/Widget/Base/Contents.php:964` |

#### Widget\Base\Comments

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ------------ | ------------ | -------------------- | ---------------------- | ------------------------------- |
| `filter` | filter | `$row`, `$widget` | 过滤评论行数据 | `var/Widget/Base/Comments.php:246` |
| `gravatar` | call+trigger | `$size`, `$rating`, `$default`, `$comment` | 接管头像输出 | `var/Widget/Base/Comments.php:289` |
| `markdown` | filter+trigger | `$text` | 接管评论的 Markdown 解析 | `var/Widget/Base/Comments.php:356` |
| `autoP` | filter+trigger | `$text` | 接管评论的自动段落处理 | `var/Widget/Base/Comments.php:373` |
| `content` | filter+trigger | `$text`, `$widget` | 接管评论内容输出 | `var/Widget/Base/Comments.php:480` |
| `contentEx` | filter | `$text`, `$widget` | 过滤生成后的评论内容 | `var/Widget/Base/Comments.php:486` |

#### Widget\Base\Metas

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ------ | ----------------- | -------------------------- | ------------------------- |
| `filter`  | filter | `$row`, `$widget` | 过滤分类、标签等元数据行 | `var/Widget/Base/Metas.php:87` |

#### Widget\Base\Users

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ------ | ----------------- | -------------- | ------------------------- |
| `filter`  | filter | `$row`, `$widget` | 过滤用户行数据 | `var/Widget/Base/Users.php:140` |

### 内容管理

#### Widget\Contents\Post\Edit

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ------------------- | ------ | --------------------- | ------------------------------- | --------------------------------- |
| `getDefaultFieldItems` | call | `$layout` | 向编辑页添加默认自定义字段表单项 | `var/Widget/Contents/Post/Edit.php:204` |
| `write` | filter | `$contents`, `$edit` | 过滤文章写入数据 | `var/Widget/Contents/Post/Edit.php:286` |
| `finishPublish` | call | `$contents`, `$edit` | 文章发布完成后调用 | `var/Widget/Contents/Post/Edit.php:294` |
| `finishSave` | call | `$contents`, `$edit` | 文章保存完成后调用 | `var/Widget/Contents/Post/Edit.php:319` |
| `mark` | call | `$status`, `$cid`, `$edit` | 文章状态标记时调用 | `var/Widget/Contents/Post/Edit.php:795` |
| `finishMark` | call | `$status`, `$cid`, `$edit` | 文章状态标记完成 | `var/Widget/Contents/Post/Edit.php:840` |
| `delete` | call | `$cid`, `$edit` | 文章删除时调用 | `var/Widget/Contents/Post/Edit.php:871` |
| `finishDelete` | call | `$cid`, `$edit` | 文章删除完成后调用 | `var/Widget/Contents/Post/Edit.php:909` |

`$contents` 是即将写入数据库的文章数据数组，`$edit` 是当前的 Edit 组件对象，`$status` 是目标状态，`$cid` 是文章 cid。

#### Widget\Contents\Page\Edit

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------ | --------------------- | ------------------- | --------------------------------- |
| `write` | filter | `$contents`, `$edit` | 过滤页面写入数据 | `var/Widget/Contents/Page/Edit.php:92` |
| `finishPublish` | call | `$contents`, `$edit` | 页面发布完成后调用 | `var/Widget/Contents/Page/Edit.php:100` |
| `finishSave` | call | `$contents`, `$edit` | 页面保存完成后调用 | `var/Widget/Contents/Page/Edit.php:122` |
| `mark` | call | `$status`, `$cid`, `$edit` | 页面状态标记时调用 | `var/Widget/Contents/Page/Edit.php:167` |
| `finishMark` | call | `$status`, `$cid`, `$edit` | 页面状态标记完成 | `var/Widget/Contents/Page/Edit.php:183` |
| `delete` | call | `$cid`, `$edit` | 页面删除时调用 | `var/Widget/Contents/Page/Edit.php:214` |
| `finishDelete` | call | `$cid`, `$edit` | 页面删除完成后调用 | `var/Widget/Contents/Page/Edit.php:246` |

#### Widget\Contents\Attachment\Edit

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ---- | --------------- | ------------------- | ------------------------------------------ |
| `delete` | call | `$cid`, `$edit` | 附件删除时调用 | `var/Widget/Contents/Attachment/Edit.php:234` |
| `finishDelete` | call | `$cid`, `$edit` | 附件删除完成后调用 | `var/Widget/Contents/Attachment/Edit.php:251` |

后台清理孤立附件时同样会触发这两个 Hook（同文件 296、315 行）。

#### Widget\Comments\Edit

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------ | ---------------------- | ----------------------- | -------------------------------- |
| `mark` | call | `$comment`, `$edit`, `$status` | 评论状态标记时调用 | `var/Widget/Comments/Edit.php:65` |
| `delete` | call | `$comment`, `$edit` | 评论删除时调用 | `var/Widget/Comments/Edit.php:161` |
| `finishDelete` | call | `$comment`, `$edit` | 评论删除完成后调用 | `var/Widget/Comments/Edit.php:172` |
| `edit` | filter | `$comment`, `$edit` | 过滤评论编辑数据 | `var/Widget/Comments/Edit.php:278` |
| `finishEdit` | call | `$edit` | 评论编辑完成后调用 | `var/Widget/Comments/Edit.php:288` |
| `comment` | call | `$comment`, `$edit` | 后台回复评论、写入前调用 | `var/Widget/Comments/Edit.php:331` |
| `finishComment` | call | `$edit` | 后台回复评论完成后调用 | `var/Widget/Comments/Edit.php:341` |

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
| `pageNav` | call+trigger | `$currentPage`, `$total`, `$pageSize`, `$prev`, `$next`, `$splitPage`, `$splitWord`, `$template`, `$query` | 接管评论分页输出 | `var/Widget/Comments/Archive.php:241` |
| `listComments` | filter+trigger | `$options`, `$comments` | 接管评论列表输出 | `var/Widget/Comments/Archive.php:289` |
| `reply` | call+trigger | `$word`, `$comment` | 接管回复链接输出 | `var/Widget/Comments/Archive.php:406` |
| `cancelReply` | call+trigger | `$word`, `$comment` | 接管取消回复链接输出 | `var/Widget/Comments/Archive.php:452` |

### 评论反馈

#### Widget\Feedback

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------ | ---------------------- | ---------------------- | ------------------------------ |
| `comment` | filter | `$comment`, `$content` | 过滤前台提交的评论数据 | `var/Widget/Feedback.php:258` |
| `finishComment` | call | `$feedback` | 评论提交完成后调用 | `var/Widget/Feedback.php:271` |
| `trackback` | filter | `$trackback`, `$content` | 过滤引用数据 | `var/Widget/Feedback.php:340` |
| `finishTrackback` | call | `$feedback` | 引用完成后调用 | `var/Widget/Feedback.php:346` |

### 用户系统

#### Widget\Register

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------ | ------------ | ------------------ | -------------------------- |
| `register` | filter | `$data` | 过滤用户注册数据 | `var/Widget/Register.php:83` |
| `finishRegister` | call | `$register` | 用户注册完成后调用 | `var/Widget/Register.php:89` |

#### Widget\Login

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ------------- | ---- | -------------------------------------------- | ---------- | ----------------------- |
| `loginFail` | call | `$user`, `$name`, `$password`, `$remember` | 登录失败时调用 | `var/Widget/Login.php:75` |
| `loginSucceed` | call | `$user`, `$name`, `$password`, `$remember` | 登录成功后调用 | `var/Widget/Login.php:87` |

#### Widget\Logout

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ---- | ---- | -------------- | ------------------------ |
| `logout`  | call | 无   | 退出登录页面加载时调用 | `var/Widget/Logout.php:33` |

#### Widget\User

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| -------------------- | ------------ | ------------------------------------------------------------ | ------------------ | ----------------------- |
| `logout` | call+trigger | 无 | 接管登出逻辑 | `var/Widget/User.php:125` |
| `login` | filter+trigger | `$name`, `$password`, `$temporarily`, `$expire` | 接管登录验证，返回布尔值 | `var/Widget/User.php:148` |
| `hashValidate` | filter+trigger | `$password`, `$hash` | 接管密码校验，返回布尔值 | `var/Widget/User.php:163` |
| `loginSucceed` | call | `$user`, `$name`, `$password`, `$temporarily`, `$expire` | 登录成功后调用 | `var/Widget/User.php:182` |
| `loginFail` | call | `$user`, `$name`, `$password`, `$temporarily`, `$expire` | 登录失败后调用 | `var/Widget/User.php:187` |
| `simpleLoginFail` | call | `$user` | 简单登录失败时调用 | `var/Widget/User.php:234` |
| `simpleLoginSucceed` | call | `$user`, `$userRow` | 简单登录成功后调用 | `var/Widget/User.php:246` |

`$temporarily` 表示是否为临时登录，`$expire` 是登录有效期，`$user` 是当前的 User 组件对象，`$userRow` 是登录用户的行数据。

### 文件上传

#### Widget\Upload

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------------- | ------------ | ------------------ | ---------------------------- | ------------------------ |
| `beforeUpload` | call | `$result` | 文件上传、入库前调用 | `var/Widget/Upload.php:300` |
| `upload` | call | `$upload` | 文件上传并入库后调用 | `var/Widget/Upload.php:327` |
| `uploadHandle` | filter+trigger | `$file` | 接管文件保存，返回附件信息数组 | `var/Widget/Upload.php:359` |
| `beforeModify` | call | `$result` | 文件替换、入库前调用 | `var/Widget/Upload.php:133` |
| `modify` | call | `$upload` | 文件替换并入库后调用 | `var/Widget/Upload.php:143` |
| `modifyHandle` | filter+trigger | `$content`, `$file` | 接管文件替换处理，返回附件信息数组 | `var/Widget/Upload.php:175` |

`$file` 是 `$_FILES['file']` 那种上传文件数组，`$content` 是被替换附件的旧数据，`$result` 是处理得到的附件信息数组，`$upload` 是当前的 Upload 组件对象。

### 其他系统

#### Widget\XmlRpc

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| -------------- | ------ | ------------------- | ---------------------- | -------------------------- |
| `textFilter` | filter | `$text`, `$xmlrpc` | 过滤 XML-RPC 的正文内容 | `var/Widget/XmlRpc.php:357` |
| `upload` | call | `$xmlrpc` | XML-RPC 上传完成后调用 | `var/Widget/XmlRpc.php:1403` |
| `pingback` | filter | `$pingback`, `$post` | 过滤 Pingback 数据 | `var/Widget/XmlRpc.php:1736` |
| `finishPingback` | call | `$xmlrpc` | Pingback 完成后调用 | `var/Widget/XmlRpc.php:1742` |

#### Widget\Backup

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| -------- | ---- | ----------------------- | ------------------------- | ------------------------ |
| `export` | call | `$fp` | 备份导出时调用 | `var/Widget/Backup.php:129` |
| `import` | call | `$type`, `$header`, `$body` | 导入插件自定义表的数据时调用 | `var/Widget/Backup.php:330` |

#### Widget\Metas\Category\Rows

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| ----------------- | ------------ | --------------- | -------------- | ---------------------------------- |
| `listCategories` | filter+trigger | `$options`, `$rows` | 接管分类列表的输出 | `var/Widget/Metas/Category/Rows.php:176` |

### 所有 Widget 通用

下面两个 Hook 挂在 `\Typecho\Widget` 基类上（源码 `var/Typecho/Widget.php`），对所有继承它的组件都有效，用法见[Hook 基础使用](hooks-usage)的「动态属性扩展」和「动态方法扩展」。

| Hook 名称 | 类型 | 参数 | 说明 | 源码位置 |
| --------- | ------------ | ----------------- | ---------------------------------------- | --------------------------- |
| `callXxx` | call+trigger | `$widget`, `$args` | 为组件提供未定义的方法 `$widget->xxx(...)`，`Xxx` 为方法名首字母大写 | `var/Typecho/Widget.php:364` |
| `___xxx` | filter+trigger | `$widget` | 为组件提供未定义的属性 `$widget->xxx`，`xxx` 为属性名 | `var/Typecho/Widget.php:397` |
