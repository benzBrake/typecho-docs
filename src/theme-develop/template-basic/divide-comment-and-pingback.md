# 分离文章的评论和引用通告

打开模板的 `comments.php` 文件，找到通篇的核心语句：

```php
<?php $this->comments()->to($comments); ?>
```

这条语句用来获取评论对象，它没有参数。评论（comment）和引用通告（pingback / trackback，合称「回响」）都在这个列表里，靠每一项的 `$comments->type` 区分：

| `type`      | 含义     |
| ----------- | -------- |
| `comment`   | 普通评论 |
| `pingback`  | Pingback |
| `trackback` | Trackback |

::: warning 注意
- `$this->comments('comment')`、`$this->comments('pingback')` 这类带参数的写法来自更早的版本。`comments()` 没有参数，传入的值会被忽略。
- `$this->pings()` 在 1.3.0 和 1.3.1-rc 中调用会触发致命错误：`Widget\Comments\Ping` 的 `___parentContent()` 返回类型与父类冲突，PHP 加载这个类时直接报错。上游的修复 PR（#2043）尚在处理中，修复合入前请使用下面的写法。
- `Widget\Comments\Ping` 自带的 `listPings()` 同样用到了这个类，且有参数类型问题（`singlePingCallback()` 把选项对象声明成了 `string`），所以这里推荐自己写循环。
:::

## 按类型分别输出

把评论和回响放在两个循环里，各自按 `type` 过滤：

```php
<?php $this->comments()->to($comments); ?><!-- 关键 -->
<?php if ($comments->have()) : ?>
	<h3>评论</h3>
	<ol class="comment-list">
	<?php while ($comments->next()) : ?>
		<?php if ('comment' == $comments->type) : ?>
		<li id="<?php $comments->theId() ?>">
			<div class="comment_data">
				<?php $comments->gravatar(32); ?>
				<span><?php $comments->author() ?></span> Says:<br />
				<?php $comments->date('F jS, Y'); ?> at <?php $comments->date('h:i a'); ?>
			</div>
			<div class="comment_text"><?php $comments->content() ?></div>
		</li>
		<?php endif; ?>
	<?php endwhile; ?>
	</ol>

	<h3>Pingbacks</h3>
	<ol class="ping-list">
	<?php while ($comments->next()) : ?>
		<?php if ('comment' != $comments->type) : ?>
		<li id="<?php $comments->theId() ?>">
			<?php $comments->author(true); ?> <?php $comments->date('F jS, Y'); ?>
		</li>
		<?php endif; ?>
	<?php endwhile; ?>
	</ol>
<?php endif; ?>
```

`$comments->next()` 循环到末尾后会把指针自动归零，所以同一个评论对象可以连续循环多次。

`$this->pings()` 取到的是 pingback 和 trackback 的合集，上面第二个循环同样两者都输出。要只显示其中一种，把条件换成 `'pingback' == $comments->type` 或 `'trackback' == $comments->type` 即可。

## 保留评论的嵌套结构

上面的写法输出的是平铺列表。想继续使用 `listComments()` 的楼中楼效果，又要把回响单独放到别处时，在 `functions.php` 的 `threadedComments` 回调开头跳过回响：

```php
<?php function threadedComments($comments, $options) {
    if ('comment' !== $comments->type) {
        return;
    }
    ?>
    <!-- 这里是你自定义的单条评论 HTML -->
    <?php
} ?>
```

然后照常调用 `$comments->listComments()`，回响用前面的第二个循环单独输出。

## 和后台开关的关系

在后台**设置→评论**里打开「仅显示评论」开关（选项名 `commentsShowCommentOnly`）后，`$this->comments()` 返回的列表里只会有 comment，回响就需要从别处取了。要同时显示评论和回响，请保持这个开关关闭。

评论数 `$this->commentsNum()` 和评论分页的计数里都包含回响。

typecho 模板语法很多是通用的，所以当你遇到问题时，可以自己试着拼凑一下，就会有惊喜哦。
