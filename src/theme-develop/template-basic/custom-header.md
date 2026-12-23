# 自定义头部信息输出
## 默认输出
在默认的模板中，一篇文章页面的头部信息输出结果是这样的
```html
<link rel="canonical" href="http://example.com/archives/1/" />
<link rel="pingback" href=".../action/xmlrpc" />
<link rel="EditURI" type="application/rsd+xml" title="RSD" href=".../action/xmlrpc?rsd" />
<link rel="wlwmanifest" type="application/wlwmanifest+xml" href=".../action/xmlrpc?wlw" />
<link rel="alternate" type="application/rss+xml" title="文章标题 &raquo; 站点名称 &raquo; RSS 2.0" href=".../feed/" />
<link rel="alternate" type="application/rdf+xml" title="文章标题 &raquo; 站点名称 &raquo; RSS 1.0" href=".../feed/rss/" />
<link rel="alternate" type="application/atom+xml" title="文章标题 &raquo; 站点名称 &raquo; ATOM 1.0" href=".../feed/atom/" />
<meta name="description" content="Just So So ..." />
<meta name="keywords" content="typecho,php,blog" />
<meta name="generator" content="Typecho 1.3.1" />
<meta name="template" content="default" />
<meta property="og:type" content="article" />
<meta property="og:url" content="http://example.com/archives/1/" />
<meta name="twitter:title" property="og:title" itemprop="name" content="文章标题" />
<meta name="twitter:description" property="og:description" itemprop="description" content="Just So So ..." />
<meta property="og:site_name" content="站点名称" />
<meta name="twitter:card" content="summary" />
<meta name="twitter:domain" content="example.com" />
```
文章页在最后还会输出评论回复脚本和反垃圾脚本。首页没有 canonical 链接，`og:type` 的值是 `website`。

相比 1.2.1，1.3 新增了 canonical 链接和一组 Open Graph / Twitter 标签，其余标签的输出顺序也做了调整。

## 操作函数
打开模板中的 header.php 文件，找到下面这句
```php
<?php $this->header(); ?>
```
加上你要设置的参数即可，比如：
```php
<?php $this->header('keywords=&generator=&template=&pingback=&xmlrpc=&wlw='); ?>
```
以上代码即可过滤关键词、程序、模板名称、文章引用、离线写作等信息的输出。

可以设置的键和置空后的效果：

| 键 | 对应的输出 | 置空后 |
| --- | --- | --- |
| `description` | `<meta name="description">` | 无输出 |
| `keywords` | `<meta name="keywords">` | 无输出 |
| `generator` | `<meta name="generator">` | 无输出，可以借此隐藏 Typecho 版本 |
| `template` | `<meta name="template">` | 无输出，可以借此隐藏主题目录名 |
| `pingback` | `<link rel="pingback">` | 无输出 |
| `xmlrpc` | `<link rel="EditURI">`（RSD） | 无输出 |
| `wlw` | `<link rel="wlwmanifest">` | 无输出 |
| `rss2` / `rss1` / `atom` | 三条 `<link rel="alternate">` 订阅地址 | 对应的订阅地址无输出 |
| `social` | Open Graph / Twitter 标签（1.3 新增） | 无输出，主题自己输出这些标签时可以用到 |
| `commentReply` | 评论回复脚本 | 无输出 |
| `antiSpam` | 反垃圾脚本 | 无输出 |

`commentReply` 和 `antiSpam` 的值也可以填成一个脚本地址，这时会改为输出 `<script src="地址">`，适合替换成自己的回复脚本。

::: warning 注意
`commentReply` 和 `antiSpam` 是评论功能需要的：关掉 `commentReply` 后「回复」按钮无法把表单移到对应评论下面；关掉 `antiSpam` 后，开启了反垃圾保护的站点上评论会提交失败。这两个键建议保持默认。
:::

插件可以通过 `Widget\Archive` 的 `headerOptions` 过滤器统一修改这些输出项，见 [Hook 参考手册](../../plugin-develop/hooks-reference)。官方文档：[头部输出 header()](https://docs.typecho.org/develop/theme/header)。
