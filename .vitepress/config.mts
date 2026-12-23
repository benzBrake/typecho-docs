import { defineConfig } from "vitepress"
import mdItCustomAttrs from "markdown-it-custom-attrs"

// https://vitepress.dev/reference/site-config

/** 文档当前对应的 Typecho 版本 */
const LATEST_VERSION = "1.3.1"

/** 旧版本文档：源码在 src/<版本>，访问路径为 /<版本>/ */
const OLD_VERSION = "1.2.1"
const OLD_PREFIX = `/${OLD_VERSION}/`

/** 导航栏。prefix 为 "/" 时指向最新版，指向旧版时各链接带上旧版前缀；current 是这套导航所属的版本 */
function nav (prefix: string, current: string) {
  const isLatest = current === LATEST_VERSION
  return [
    { text: "首页", link: prefix },
    { text: "使用文档", link: `${prefix}usage`, activeMatch: `${prefix}usage.*` },
    { text: "主题开发", link: `${prefix}theme-develop/template-quickstart`, activeMatch: `${prefix}theme-develop.*` },
    { text: "插件开发", link: `${prefix}plugin-develop/plugin-quickstart`, activeMatch: `${prefix}plugin-develop.*` },
    { text: "捐赠支持", link: "/donate", activeMatch: "/donate" },
    { text: "官方文档", link: "https://docs.typecho.org" },
    { text: "开发文档大全", link: "https://www.kfwddq.com" },
    {
      text: current,
      items: [
        { text: `${current}（当前）`, link: prefix },
        { text: isLatest ? OLD_VERSION : LATEST_VERSION, link: isLatest ? OLD_PREFIX : "/" },
      ],
    },
  ]
}

const usageItems = [
  {
    text: "安装",
    link: "install",
    collapsed: true,
    items: [
      { text: "手动", link: "install/manual" },
      { text: "Docker", link: "install/docker" },
    ],
  },
  {
    text: "常见问题",
    link: "question",
  },
  {
    text: "Typecho 常量",
    link: "typecho-constants",
  },
]

/** 1.3 起才有的页面 */
const upgradeItem = { text: "升级到 1.3", link: "upgrade" }

const themeGroups = [
  {
    text: "模板快速入门",
    link: "template-quickstart",
    items: [
      { text: "index.php", link: "template-quickstart/index_php" },
      { text: "header.php", link: "template-quickstart/header_php" },
      { text: "footer.php", link: "template-quickstart/footer_php" },
      { text: "sidebar.php", link: "template-quickstart/sidebar_php" },
      { text: "post.php", link: "template-quickstart/post_php" },
      { text: "comments.php", link: "template-quickstart/comments_php" },
      { text: "functions.php", link: "template-quickstart/functions_php" },
    ],
  },
  {
    text: "模板基础开发",
    link: "template-basic",
    items: [
      { text: "神奇的 is 语法", link: "template-basic/is-syntax" },
      { text: "文本输出和多语言", link: "template-basic/i18n" },
      { text: "自定义标题", link: "template-basic/custom-title" },
      { text: "自定义头部", link: "template-basic/custom-header" },
      { text: "面包屑导航", link: "template-basic/breadcrumbs-nav" },
      { text: "自定义评论", link: "template-basic/custom-comments" },
      { text: "分离文章的评论和引用通告", link: "template-basic/divide-comment-and-pingback" },
      { text: "调用自定义字段", link: "template-basic/custom-fields" },
      { text: "调用相关文章", link: "template-basic/related-posts" },
      { text: "调用分类文章", link: "template-basic/category-posts" },
      { text: "调用标签", link: "template-basic/tags" },
      { text: "自定义分页样式", link: "template-basic/custom-pagination" },
      { text: "自定义错误页面", link: "template-basic/custom-error-page" },
    ],
  },
]

const themeExtendItems = [
  { text: "前台个人资料页", link: "template-extend/frontend-profile" },
  { text: "常用模板函数", link: "template-extend/useful-functions" },
  { text: "常用统计", link: "template-extend/stat-functions" },
  { text: "强制显示 404 页面", link: "template-extend/show-notfound" },
  { text: "主题选项开发", link: "template-extend/theme-options" },
]

const pluginItems = [
  { text: "第一个插件", link: "first-plugin" },
  { text: "从官方 REPO 快速上手", link: "quickstart-from-official-repo" },
  { text: "Hook 基础使用", link: "hooks-usage" },
  { text: "Hook 参考手册", link: "hooks-reference" },
]

/** 侧边栏。usage 为「开始」分组的条目，由调用方决定是否包含升级页 */
function sidebar (prefix: string, usage: object[]) {
  return {
    [`${prefix}usage`]: [{ base: `${prefix}usage/`, text: "开始", items: usage }],
    [`${prefix}theme-develop`]: [
      ...themeGroups.map(group => ({ ...group, base: `${prefix}theme-develop/` })),
      { base: `${prefix}theme-develop/`, text: "模板扩展开发", items: themeExtendItems },
    ],
    [`${prefix}plugin-develop`]: [
      { base: `${prefix}plugin-develop/`, text: "插件快速上手", link: "plugin-quickstart", items: pluginItems },
    ],
  }
}

export default defineConfig({
  base: "/",
  lang: "zh-CN",
  title: "Typecho 文档",
  description: "一份 Typecho 非官方文档",
  srcDir: "src",
  head: [
    ["script", { src: "https://tongji.kfwddq.com/script.js", "data-website-id": "c8922f45-0f34-4a47-bcec-f3c6052fa34c" }],
    ["link", { rel: "icon", href: "/favicon.ico" }],
  ],
  themeConfig: {
    search: {
      provider: "local",
    },
    // https://vitepress.dev/reference/default-theme-config
    outline: [2, 3],

    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/benzbrake/typecho-docs",
      },
    ],

    footer: {
      message: "Released under the MIT License.",
      copyright: 'Copyright © 2020-present <a href="https://xiamp.net">虾米皮皮乐</a>',
    },
  },

  // 每个版本是一个 locale：两个版本各有自己的导航和侧栏，搜索索引也按版本分开。
  // 版本切换入口是导航栏右侧的版本下拉（见 nav），默认的语言菜单按钮已在 custom.css 中隐藏
  locales: {
    root: {
      label: LATEST_VERSION,
      lang: "zh-CN",
      themeConfig: {
        nav: nav("/", LATEST_VERSION),
        sidebar: sidebar("/", [usageItems[0], upgradeItem, ...usageItems.slice(1)]),
      },
    },
    [OLD_VERSION]: {
      label: OLD_VERSION,
      lang: "zh-CN",
      link: OLD_PREFIX,
      themeConfig: {
        nav: nav(OLD_PREFIX, OLD_VERSION),
        sidebar: sidebar(OLD_PREFIX, usageItems),
      },
    },
  },

  markdown: {
    config (md) {
      md.use(mdItCustomAttrs, "image", {
        "data-zoomable": "",
      })
    },
  },
})
