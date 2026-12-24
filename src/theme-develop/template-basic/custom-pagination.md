# 自定义分页

### 自定义分页样式

下面的组件可以修改 `$this->pageNav(...)` 的参数，实时查看分页效果，并调整样式选项后复制生成的 CSS：

<PageNavPlayground />

### 由此可知

1. **«** 和 **»** 分别对应的是上一页按钮和下一页按钮

2. 数字1是分割范围(分几页)，是当前页码附近可现实的页码数量，举个例子，当前页码为1，一共页码为5，那么上述代码输出的效果就是1,2,...5,如果当前页码为2呢，效果就是1,2,3,...5。

3. **...** 是分割字符，就是2中提到的那个省略页码的东西

4. **wrapTag**外层包裹标签名，默认**ol**，**wrapClass**外层包裹类名，**itemTag**内层标签名， 默认**li**，**textTag**直接输出文字的标签名，**currentClass**当前聚焦类名，**prevClass**上一页类名,**nextClass**下一页类名。

5. 以上键名来自分页器 `Box` 的默认值（源码 `var/Typecho/Widget/Helper/PageNavigator/Box.php`），传入其他键名会被忽略。

### 页码

当前页码：`<?php if($this->getCurrentPage()>1) echo $this->getCurrentPage(); else echo 1;?>`
总页码：`<?php echo ceil($this->getTotal() / $this->parameter->pageSize); ?>`