# 分离文章的评论和引用通告

打开模板的`comments.php`文件，找到通篇的核心语句：

```php
<?php $this->comments()->to($comments); ?>
```

这条语句用来获取评论对象，它没有参数。评论（comment）和引用通告（pingback / trackback，合称「回响」）在 1.2 中分别由两个组件提供：

| 语句                                                     | 注释                                       |
| -------------------------------------------------------- | ------------------------------------------ |
| `<?php $this->comments()->to($comments); ?>`             | 评论列表，对应 `Widget\Comments\Archive`   |
| `<?php $this->pings()->to($pings); ?>`                   | 回响列表，对应 `Widget\Comments\Ping`      |

在后台**设置→评论**里打开「仅显示评论」开关（选项名 `commentsShowCommentOnly`）后，评论列表里只会有 comment，回响通过 `$this->pings()` 单独获取；开关关闭时，评论列表会连同回响一起输出。

::: warning 注意
`$this->comments('comment')`、`$this->comments('pingback')` 这类带参数的写法来自更早的版本。`comments()` 在 1.2 中已经取消了参数，传入的值会被忽略。
:::

## 只输出评论

```php
<?php $this->comments()->to($comments); ?><!-- 关键 -->
<?php if ($comments->have()) : ?>
	<ol>
	<?php while ($comments->next()) : ?>
	<li id="<?php $comments->theId() ?>">
		<div class="comment_data">
			<?php $comments->gravatar(32); ?>
			<span><?php $comments->author() ?></span> Says:<br />
			<?php $comments->date('F jS, Y'); ?> at <?php $comments->date('h:i a'); ?>
		</div>
		<div class="comment_text"><?php $comments->content() ?></div>
	</li>
	<?php endwhile; ?>
	</ol>
<?php endif; ?>
```

## 单独输出回响

然后输出 pingback。回响的展示内容比较精简，这里假设只展示标题和日期：

```php
<?php $this->pings()->to($pings); ?><!-- 关键 -->
<?php if ($pings->have()) : ?>
	<h3>Pingbacks</h3>
	<ol>
	<?php while ($pings->next()) : ?>
		<li id="<?php $pings->theId() ?>">
			<?php $pings->author(true); ?> <?php $pings->date('F jS, Y'); ?>
		</li>
	<?php endwhile; ?>
	</ol>
<?php endif; ?>
```

`$this->pings()` 取到的是 pingback 和 trackback 的合集。要只显示其中一种，在循环里按 `$pings->type` 判断即可：

```php
<?php while ($pings->next()) : ?>
	<?php if ('pingback' == $pings->type) : ?>
		<li id="<?php $pings->theId() ?>"><?php $pings->author(true); ?></li>
	<?php endif; ?>
<?php endwhile; ?>
```

::: warning 注意
`Widget\Comments\Ping` 自带的 `listPings()` 在 1.2.1 中存在参数类型问题（`singlePingCallback()` 把选项对象声明成了 `string`），有回响时会报错，所以这里推荐自己写循环。
:::

如果你要显示 trackback，也可以按如上的修改。typecho 模板语法很多是通用的，所以当你遇到问题时，可以自己试着拼凑一下，就会有惊喜哦。
