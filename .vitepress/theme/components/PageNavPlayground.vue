<script setup>
import { computed, onBeforeUnmount, reactive, ref, shallowRef, watch } from "vue"

/** 默认示例代码，与文档中的调用保持一致 */
const DEFAULT_CODE = "<?php $this->pageNav('«', '»', 1, '...', array('wrapTag' => 'ol', 'wrapClass' => 'page-navigator', 'itemTag' => 'li', 'textTag' => 'span', 'currentClass' => 'current', 'prevClass' => 'prev', 'nextClass' => 'next',)); ?>"

/** pageNav 与 Box 的默认参数 */
const DEFAULT_CONFIG = {
  prev: "&laquo;",
  next: "&raquo;",
  splitPage: 3,
  splitWord: "...",
  wrapTag: "ol",
  wrapClass: "page-navigator",
  itemTag: "li",
  textTag: "span",
  currentClass: "current",
  prevClass: "prev",
  nextClass: "next",
}

/** 分页器可识别的模板键名 */
const OPTION_KEYS = [
  "wrapTag",
  "wrapClass",
  "itemTag",
  "textTag",
  "currentClass",
  "prevClass",
  "nextClass",
]

/** 默认样式选项 */
const DEFAULT_STYLE = {
  textColor: "#4e5969",
  bgColor: "#ffffff",
  borderColor: "#d9d9de",
  currentBg: "#3451b2",
  currentText: "#ffffff",
  hoverBg: "#eef1ff",
  fontSize: 14,
  padX: 12,
  radius: 8,
  gap: 8,
  borderWidth: 1,
}

const DEFAULT_TOTAL_PAGES = 5
const DEFAULT_CURRENT_PAGE = 1

/** 按顶层分隔符切分文本，跳过引号与括号内部 */
function splitTopLevel (text, separator) {
  const parts = []
  let current = ""
  let quote = null
  let depth = 0

  for (let i = 0; i < text.length; i++) {
    const char = text[i]

    if (quote) {
      current += char
      if (char === "\\" && i + 1 < text.length) {
        current += text[++i]
        continue
      }
      if (char === quote) quote = null
      continue
    }

    if (char === "'" || char === '"') {
      quote = char
      current += char
      continue
    }

    if (char === "(" || char === "[" || char === "{") depth++
    else if (char === ")" || char === "]" || char === "}") depth--

    if (depth === 0 && text.startsWith(separator, i)) {
      parts.push(current)
      current = ""
      i += separator.length - 1
      continue
    }

    current += char
  }

  parts.push(current)
  return parts
}

/** 提取 pageNav(...) 括号内的参数文本 */
function findCallArguments (source) {
  const match = /\bpageNav\s*\(/.exec(source)
  if (!match) return null

  const start = match.index + match[0].length
  let depth = 1
  let quote = null

  for (let i = start; i < source.length; i++) {
    const char = source[i]

    if (quote) {
      if (char === "\\") {
        i++
        continue
      }
      if (char === quote) quote = null
      continue
    }

    if (char === "'" || char === '"') {
      quote = char
      continue
    }

    if (char === "(") depth++
    else if (char === ")") {
      depth--
      if (depth === 0) return source.slice(start, i)
    }
  }

  return null
}

function decodeSingleQuoted (inner) {
  return inner.replace(/\\(['\\])/g, "$1")
}

function decodeDoubleQuoted (inner) {
  return inner.replace(/\\(.)/g, (whole, char) => {
    switch (char) {
      case "n": return "\n"
      case "r": return "\r"
      case "t": return "\t"
      case '"': return '"'
      case "\\": return "\\"
      case "$": return "$"
      default: return "\\" + char
    }
  })
}

/** 解析 PHP 标量：字符串、数字、布尔、null */
function parsePhpScalar (raw) {
  const text = raw.trim()
  if (!text) return { ok: false }

  if (text.length >= 2 && text.startsWith("'") && text.endsWith("'")) {
    return { ok: true, value: decodeSingleQuoted(text.slice(1, -1)) }
  }

  if (text.length >= 2 && text.startsWith('"') && text.endsWith('"')) {
    return { ok: true, value: decodeDoubleQuoted(text.slice(1, -1)) }
  }

  if (/^-?\d+(\.\d+)?$/.test(text)) {
    return { ok: true, value: text }
  }

  if (/^true$/i.test(text)) return { ok: true, value: "1" }
  if (/^false$/i.test(text) || /^null$/i.test(text)) return { ok: true, value: "" }

  return { ok: false }
}

/** 解析模板选项数组，兼容 array()、[] 与查询字符串 */
function parseTemplateOptions (raw, config) {
  const text = raw.trim()
  let entriesText = null

  if (/^array\s*\(/i.test(text)) {
    if (!text.endsWith(")")) return { ok: false }
    entriesText = text.slice(text.indexOf("(") + 1, -1)
  } else if (text.startsWith("[")) {
    if (!text.endsWith("]")) return { ok: false }
    entriesText = text.slice(1, -1)
  } else {
    const scalar = parsePhpScalar(text)
    if (!scalar.ok) return { ok: false }
    const params = new URLSearchParams(scalar.value)
    for (const key of OPTION_KEYS) {
      if (params.has(key)) config[key] = params.get(key)
    }
    return { ok: true }
  }

  const entries = splitTopLevel(entriesText, ",")
    .map(entry => entry.trim())
    .filter(Boolean)

  for (const entry of entries) {
    const pair = splitTopLevel(entry, "=>")
    if (pair.length === 1) continue
    if (pair.length !== 2) return { ok: false }

    const key = parsePhpScalar(pair[0])
    if (!key.ok) return { ok: false }
    if (!OPTION_KEYS.includes(key.value)) continue

    const value = parsePhpScalar(pair[1])
    if (!value.ok) return { ok: false }
    config[key.value] = value.value
  }

  return { ok: true }
}

/** 解析整段 PHP 代码，返回 pageNav 的最终参数 */
function parsePageNav (source) {
  const argsText = findCallArguments(source)
  if (argsText === null) {
    return { ok: false, hint: "等待完整的 $this->pageNav(...) 调用" }
  }

  const rawArgs = splitTopLevel(argsText, ",").map(arg => arg.trim())
  while (rawArgs.length && rawArgs[rawArgs.length - 1] === "") rawArgs.pop()
  if (rawArgs.some(arg => arg === "")) {
    return { ok: false, hint: "参数格式待补全" }
  }

  const config = { ...DEFAULT_CONFIG }

  const stringArgs = [
    ["prev", 0],
    ["next", 1],
  ]
  for (const [key, index] of stringArgs) {
    if (rawArgs[index] === undefined) continue
    const value = parsePhpScalar(rawArgs[index])
    if (!value.ok) return { ok: false, hint: "参数格式待补全" }
    config[key] = value.value
  }

  if (rawArgs[2] !== undefined) {
    const value = parsePhpScalar(rawArgs[2])
    if (!value.ok) return { ok: false, hint: "分割范围填写整数" }
    const splitPage = Number(value.value)
    if (!Number.isFinite(splitPage)) return { ok: false, hint: "分割范围填写整数" }
    config.splitPage = Math.min(10, Math.max(0, Math.trunc(splitPage)))
  }

  if (rawArgs[3] !== undefined) {
    const value = parsePhpScalar(rawArgs[3])
    if (!value.ok) return { ok: false, hint: "参数格式待补全" }
    config.splitWord = value.value
  }

  if (rawArgs[4] !== undefined) {
    const result = parseTemplateOptions(rawArgs[4], config)
    if (!result.ok) return { ok: false, hint: "参数格式待补全" }
  }

  return { ok: true, config }
}

function safeTag (value) {
  const text = String(value || "").trim()
  return /^[a-zA-Z][a-zA-Z0-9-]*$/.test(text) ? text : ""
}

function escapeAttr (value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

/** 转义文本并保留合法的 HTML 实体，便于直接复现 PHP 输出 */
function escapeContent (value) {
  return String(value)
    .replace(/&(?!(?:[a-zA-Z][a-zA-Z0-9]{1,31}|#\d+|#x[0-9a-fA-F]+);)/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

function decodeEntities (value) {
  return String(value)
    .replace(/&laquo;/g, "«")
    .replace(/&raquo;/g, "»")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (whole, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (whole, code) => String.fromCodePoint(parseInt(code, 16)))
}

function cssClassName (value) {
  const first = String(value || "").trim().split(/\s+/)[0]
  return first || ""
}

/** 按 Typecho Box 分页器的输出结构生成预览 HTML */
function buildPaginationHtml (config, currentPage, totalPage) {
  // 与 pageNav 的行为一致：总页数为 1 时输出空分页栏
  if (totalPage < 2) return ""

  const wrapTag = safeTag(config.wrapTag) || "div"
  const itemTag = safeTag(config.itemTag)
  const textTag = safeTag(config.textTag)
  const wrapClassAttr = config.wrapClass ? ` class="${escapeAttr(config.wrapClass)}"` : ""

  const openItem = (role) => {
    if (!itemTag) return ""
    let className = ""
    if (role === "current") className = config.currentClass
    else if (role === "prev") className = config.prevClass
    else if (role === "next") className = config.nextClass
    const classAttr = className ? ` class="${escapeAttr(className)}"` : ""
    const currentAttr = role === "current" && className ? " data-pn-current" : ""
    return `<${itemTag}${classAttr} data-pn-box${currentAttr}>`
  }

  const closeItem = () => (itemTag ? `</${itemTag}>` : "")

  const openLink = (page, role) => {
    let className = ""
    if (!itemTag) {
      if (role === "current") className = config.currentClass
      else if (role === "prev") className = config.prevClass
      else if (role === "next") className = config.nextClass
    }
    const classAttr = className ? ` class="${escapeAttr(className)}"` : ""
    const boxAttrs = itemTag ? " data-pn-link" : " data-pn-box data-pn-link"
    const currentAttr = !itemTag && role === "current" && className ? " data-pn-current" : ""
    return `<a href="http://example.com/page/${page}/"${classAttr}${boxAttrs}${currentAttr} data-page="${page}">`
  }

  const wrapText = (text) => {
    const content = escapeContent(text)
    if (!textTag) return content
    const boxAttr = itemTag ? "" : " data-pn-box"
    return `<${textTag}${boxAttr}>${content}</${textTag}>`
  }

  const pushItem = (role, inner) => {
    parts.push(openItem(role) + inner + closeItem())
  }

  const parts = []
  const from = Math.max(1, currentPage - config.splitPage)
  const to = Math.min(totalPage, currentPage + config.splitPage)

  if (currentPage > 1) {
    pushItem("prev", openLink(currentPage - 1, "prev") + escapeContent(config.prev) + "</a>")
  }

  if (from > 1) {
    pushItem("normal", openLink(1, "normal") + "1</a>")
    if (from > 2) {
      pushItem("normal", wrapText(config.splitWord))
    }
  }

  for (let page = from; page <= to; page++) {
    const role = page === currentPage ? "current" : "normal"
    pushItem(role, openLink(page, role) + String(page) + "</a>")
  }

  if (to < totalPage) {
    if (to < totalPage - 1) {
      pushItem("normal", wrapText(config.splitWord))
    }
    pushItem("normal", openLink(totalPage, "normal") + String(totalPage) + "</a>")
  }

  if (currentPage < totalPage) {
    pushItem("next", openLink(currentPage + 1, "next") + escapeContent(config.next) + "</a>")
  }

  return `<${wrapTag}${wrapClassAttr} data-pn-wrapper>${parts.join("")}</${wrapTag}>`
}

/** 根据参数与样式选项生成可复制的 CSS */
function buildCssCode (config, style) {
  const wrapTag = safeTag(config.wrapTag) || "div"
  const wrapClass = cssClassName(config.wrapClass)
  const wrapSelector = wrapClass ? `.${wrapClass}` : wrapTag
  const itemTag = safeTag(config.itemTag)
  const textTag = safeTag(config.textTag)
  const padY = Math.max(2, Math.round(style.padX * 0.5))

  const boxSelectors = itemTag
    ? [`${wrapSelector} > ${itemTag}`]
    : [`${wrapSelector} > a`, ...(textTag ? [`${wrapSelector} > ${textTag}`] : [])]
  const boxSelector = boxSelectors.join(",\n")

  const rules = []

  rules.push(`${wrapSelector} {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: ${style.gap}px;
  margin: 0;
  padding: 0;
  list-style: none;
}`)

  rules.push(`${boxSelector} {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: 2.2em;
  padding: ${padY}px ${style.padX}px;
  border: ${style.borderWidth}px solid ${style.borderColor};
  border-radius: ${style.radius}px;
  background-color: ${style.bgColor};
  color: ${style.textColor};
  font-size: ${style.fontSize}px;
  line-height: 1.5;
  text-decoration: none;
  transition: color 0.2s, background-color 0.2s, border-color 0.2s;
}`)

  if (itemTag) {
    rules.push(`${wrapSelector} a {
  color: inherit;
  text-decoration: none;
}`)
  }

  const hoverSelector = boxSelectors.map(selector => `${selector}:hover`).join(",\n")
  rules.push(`${hoverSelector} {
  border-color: ${style.currentBg};
  background-color: ${style.hoverBg};
  color: ${style.currentBg};
}`)

  const currentClass = cssClassName(config.currentClass)
  if (currentClass) {
    const currentSelector = itemTag
      ? `${wrapSelector} > ${itemTag}.${currentClass}`
      : `${wrapSelector} > a.${currentClass}`
    rules.push(`${currentSelector} {
  border-color: ${style.currentBg};
  background-color: ${style.currentBg};
  color: ${style.currentText};
}`)
  }

  return rules.join("\n\n")
}

const phpCode = ref(DEFAULT_CODE)
const parsed = computed(() => parsePageNav(phpCode.value))
const lastValidConfig = shallowRef({ ...DEFAULT_CONFIG })

watch(
  parsed,
  (result) => {
    if (result.ok) lastValidConfig.value = result.config
  },
  { immediate: true }
)

const statusText = computed(() =>
  parsed.value.ok ? "参数已同步到预览" : parsed.value.hint
)

const paramChips = computed(() => {
  const config = lastValidConfig.value
  const display = value => {
    const text = decodeEntities(value)
    return text === "" ? "（空）" : text
  }
  const scalar = value => (value === "" ? "（空）" : String(value))

  return [
    { label: "上一页", value: display(config.prev) },
    { label: "下一页", value: display(config.next) },
    { label: "分割范围", value: scalar(config.splitPage) },
    { label: "省略符", value: display(config.splitWord) },
    { label: "wrapTag", value: scalar(config.wrapTag) },
    { label: "wrapClass", value: scalar(config.wrapClass) },
    { label: "itemTag", value: scalar(config.itemTag) },
    { label: "textTag", value: scalar(config.textTag) },
    { label: "currentClass", value: scalar(config.currentClass) },
    { label: "prevClass", value: scalar(config.prevClass) },
    { label: "nextClass", value: scalar(config.nextClass) },
  ]
})

const style = reactive({ ...DEFAULT_STYLE })
const totalPages = ref(DEFAULT_TOTAL_PAGES)
const currentPage = ref(DEFAULT_CURRENT_PAGE)

watch(totalPages, (value) => {
  if (currentPage.value > value) currentPage.value = value
})

const previewHtml = computed(() =>
  buildPaginationHtml(lastValidConfig.value, currentPage.value, totalPages.value)
)

const stageStyle = computed(() => ({
  "--pn-text": style.textColor,
  "--pn-bg": style.bgColor,
  "--pn-border": style.borderColor,
  "--pn-current-bg": style.currentBg,
  "--pn-current-text": style.currentText,
  "--pn-hover-bg": style.hoverBg,
  "--pn-font-size": `${style.fontSize}px`,
  "--pn-pad-x": `${style.padX}px`,
  "--pn-pad-y": `${Math.max(2, Math.round(style.padX * 0.5))}px`,
  "--pn-radius": `${style.radius}px`,
  "--pn-gap": `${style.gap}px`,
  "--pn-border-width": `${style.borderWidth}px`,
}))

const generatedCss = computed(() => buildCssCode(lastValidConfig.value, style))

function onPreviewClick (event) {
  const target = event.target
  if (!target || typeof target.closest !== "function") return
  const link = target.closest("a[data-page]")
  if (!link) return
  event.preventDefault()
  const page = Number(link.getAttribute("data-page"))
  if (Number.isFinite(page) && page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const copied = ref(false)
const copyFailed = ref(false)
let copyTimer = null

function fallbackCopy (text) {
  try {
    const textarea = document.createElement("textarea")
    textarea.value = text
    textarea.setAttribute("readonly", "")
    textarea.style.position = "fixed"
    textarea.style.top = "-9999px"
    textarea.style.opacity = "0"
    document.body.appendChild(textarea)
    textarea.select()
    const success = document.execCommand("copy")
    document.body.removeChild(textarea)
    return success
  } catch (error) {
    return false
  }
}

async function writeClipboard (text) {
  if (!navigator.clipboard || !window.isSecureContext) return false
  try {
    await Promise.race([
      navigator.clipboard.writeText(text),
      new Promise((resolve, reject) => {
        setTimeout(() => reject(new Error("clipboard timeout")), 600)
      }),
    ])
    return true
  } catch (error) {
    return false
  }
}

async function copyCss () {
  const text = generatedCss.value
  let success = fallbackCopy(text)
  if (!success) success = await writeClipboard(text)

  copied.value = success
  copyFailed.value = !success
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copied.value = false
    copyFailed.value = false
  }, 1800)
}

function resetAll () {
  phpCode.value = DEFAULT_CODE
  Object.assign(style, DEFAULT_STYLE)
  totalPages.value = DEFAULT_TOTAL_PAGES
  currentPage.value = DEFAULT_CURRENT_PAGE
}

onBeforeUnmount(() => {
  clearTimeout(copyTimer)
})
</script>

<template>
  <div class="pn-playground">
    <div class="pn-header">
      <div>
        <p class="pn-title">分页样式试验场</p>
        <p class="pn-subtitle">修改 PHP 参数与样式选项，实时查看分页效果并复制生成的 CSS</p>
      </div>
      <button type="button" class="pn-reset" @click="resetAll">恢复默认</button>
    </div>

    <div class="pn-block">
      <div class="pn-block-head">
        <span class="pn-block-title">实时预览</span>
        <div class="pn-page-controls">
          <label class="pn-mini-control">
            <span>当前页</span>
            <input v-model.number="currentPage" type="range" min="1" :max="totalPages" step="1">
            <code>{{ currentPage }}</code>
          </label>
          <label class="pn-mini-control">
            <span>总页数</span>
            <input v-model.number="totalPages" type="range" min="1" max="12" step="1">
            <code>{{ totalPages }}</code>
          </label>
        </div>
      </div>
      <div class="pn-preview">
        <div
          v-if="previewHtml"
          class="pn-stage"
          :style="stageStyle"
          v-html="previewHtml"
          @click="onPreviewClick"
        />
        <p v-else class="pn-empty">总页数为 1 时，Typecho 输出的分页栏为空。</p>
      </div>
    </div>

    <div class="pn-block">
      <div class="pn-block-head">
        <span class="pn-block-title">PHP 参数</span>
        <span class="pn-status" :class="{ 'is-error': !parsed.ok }">{{ statusText }}</span>
      </div>
      <textarea
        v-model="phpCode"
        class="pn-code"
        rows="4"
        spellcheck="false"
        aria-label="PHP 分页调用代码"
      />
      <div class="pn-chips">
        <span v-for="chip in paramChips" :key="chip.label" class="pn-chip">
          <span class="pn-chip-label">{{ chip.label }}</span>
          <code>{{ chip.value }}</code>
        </span>
      </div>
    </div>

    <div class="pn-block">
      <div class="pn-block-head">
        <span class="pn-block-title">样式选项</span>
      </div>
      <div class="pn-controls">
        <label class="pn-color-control">
          <span class="pn-control-label">文字颜色</span>
          <span class="pn-color-field">
            <input v-model="style.textColor" type="color">
            <code>{{ style.textColor }}</code>
          </span>
        </label>
        <label class="pn-color-control">
          <span class="pn-control-label">背景色</span>
          <span class="pn-color-field">
            <input v-model="style.bgColor" type="color">
            <code>{{ style.bgColor }}</code>
          </span>
        </label>
        <label class="pn-color-control">
          <span class="pn-control-label">边框颜色</span>
          <span class="pn-color-field">
            <input v-model="style.borderColor" type="color">
            <code>{{ style.borderColor }}</code>
          </span>
        </label>
        <label class="pn-color-control">
          <span class="pn-control-label">当前页背景</span>
          <span class="pn-color-field">
            <input v-model="style.currentBg" type="color">
            <code>{{ style.currentBg }}</code>
          </span>
        </label>
        <label class="pn-color-control">
          <span class="pn-control-label">当前页文字</span>
          <span class="pn-color-field">
            <input v-model="style.currentText" type="color">
            <code>{{ style.currentText }}</code>
          </span>
        </label>
        <label class="pn-color-control">
          <span class="pn-control-label">悬停背景</span>
          <span class="pn-color-field">
            <input v-model="style.hoverBg" type="color">
            <code>{{ style.hoverBg }}</code>
          </span>
        </label>
        <label class="pn-range-control">
          <span class="pn-control-label">字号</span>
          <span class="pn-range-field">
            <input v-model.number="style.fontSize" type="range" min="12" max="20" step="1">
            <code>{{ style.fontSize }}px</code>
          </span>
        </label>
        <label class="pn-range-control">
          <span class="pn-control-label">左右内边距</span>
          <span class="pn-range-field">
            <input v-model.number="style.padX" type="range" min="4" max="24" step="1">
            <code>{{ style.padX }}px</code>
          </span>
        </label>
        <label class="pn-range-control">
          <span class="pn-control-label">圆角</span>
          <span class="pn-range-field">
            <input v-model.number="style.radius" type="range" min="0" max="20" step="1">
            <code>{{ style.radius }}px</code>
          </span>
        </label>
        <label class="pn-range-control">
          <span class="pn-control-label">项间距</span>
          <span class="pn-range-field">
            <input v-model.number="style.gap" type="range" min="0" max="20" step="1">
            <code>{{ style.gap }}px</code>
          </span>
        </label>
        <label class="pn-range-control">
          <span class="pn-control-label">边框宽度</span>
          <span class="pn-range-field">
            <input v-model.number="style.borderWidth" type="range" min="0" max="3" step="1">
            <code>{{ style.borderWidth }}px</code>
          </span>
        </label>
      </div>
    </div>

    <div class="pn-block">
      <div class="pn-block-head">
        <span class="pn-block-title">生成的 CSS</span>
        <button
          type="button"
          class="pn-copy"
          :class="{ 'is-failed': copyFailed }"
          @click="copyCss"
        >{{ copied ? "已复制" : copyFailed ? "请手动复制" : "复制 CSS" }}</button>
      </div>
      <pre class="pn-css"><code>{{ generatedCss }}</code></pre>
    </div>
  </div>
</template>

<style scoped>
.pn-playground {
  margin: 16px 0 24px;
  padding: 16px 20px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background-color: var(--vp-c-bg-soft);
}

.pn-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 16px;
}

.pn-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.pn-subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.pn-reset,
.pn-copy {
  flex-shrink: 0;
  padding: 5px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background-color: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background-color 0.2s;
}

.pn-reset:hover,
.pn-copy:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.pn-copy {
  min-width: 86px;
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-1);
  color: #fff;
}

.pn-copy:hover {
  background-color: var(--vp-c-brand-2);
  color: #fff;
}

.pn-copy.is-failed {
  border-color: var(--vp-c-warning-1);
  background-color: var(--vp-c-warning-1);
  color: #fff;
}

.pn-copy.is-failed:hover {
  background-color: var(--vp-c-warning-1);
  color: #fff;
}

.pn-block + .pn-block {
  margin-top: 18px;
}

.pn-block-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.pn-block-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.pn-page-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.pn-mini-control {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.pn-mini-control input[type="range"] {
  width: 86px;
  accent-color: var(--vp-c-brand-1);
}

.pn-mini-control code,
.pn-range-field code,
.pn-color-field code {
  min-width: 38px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.pn-preview {
  display: flex;
  justify-content: center;
  padding: 24px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background-color: var(--vp-c-bg);
  overflow-x: auto;
}

.pn-stage {
  max-width: 100%;
}

.pn-empty {
  margin: 0;
  font-size: 13px;
  color: var(--vp-c-text-3);
}

/* 预览区使用与生成 CSS 相同的规则，跟随 CSS 变量实时变化 */
.pn-stage :deep([data-pn-wrapper]) {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: var(--pn-gap);
  margin: 0;
  padding: 0;
  list-style: none;
}

.pn-stage :deep([data-pn-box]) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: 2.2em;
  padding: var(--pn-pad-y) var(--pn-pad-x);
  border: var(--pn-border-width) solid var(--pn-border);
  border-radius: var(--pn-radius);
  background-color: var(--pn-bg);
  color: var(--pn-text);
  font-size: var(--pn-font-size);
  line-height: 1.5;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.2s, background-color 0.2s, border-color 0.2s;
}

.pn-stage :deep([data-pn-box] [data-pn-link]) {
  color: inherit;
  text-decoration: none;
}

.pn-stage :deep([data-pn-box]:hover) {
  border-color: var(--pn-current-bg);
  background-color: var(--pn-hover-bg);
  color: var(--pn-current-bg);
}

.pn-stage :deep([data-pn-box][data-pn-current]) {
  border-color: var(--pn-current-bg);
  background-color: var(--pn-current-bg);
  color: var(--pn-current-text);
}

.pn-status {
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.pn-status.is-error {
  color: var(--vp-c-warning-1);
}

.pn-code {
  display: block;
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background-color: var(--vp-code-block-bg);
  color: var(--vp-code-block-color);
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  line-height: 1.7;
  resize: vertical;
  box-sizing: border-box;
}

.pn-code:focus {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -1px;
}

.pn-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.pn-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 6px;
  background-color: var(--vp-c-default-soft);
  font-size: 12px;
}

.pn-chip-label {
  color: var(--vp-c-text-2);
}

.pn-chip code {
  color: var(--vp-c-text-1);
  font-weight: 600;
}

.pn-controls {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 20px;
}

.pn-color-control,
.pn-range-control {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.pn-control-label {
  flex-shrink: 0;
}

.pn-color-field {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.pn-color-field input[type="color"] {
  width: 40px;
  height: 26px;
  padding: 2px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background-color: var(--vp-c-bg);
  cursor: pointer;
}

.pn-range-field {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.pn-range-field input[type="range"] {
  width: 110px;
  accent-color: var(--vp-c-brand-1);
}

.pn-css {
  margin: 0;
  padding: 14px 16px;
  max-height: 360px;
  border-radius: 8px;
  background-color: var(--vp-code-block-bg);
  color: var(--vp-code-block-color);
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.65;
  overflow: auto;
}

.pn-css code {
  font-family: inherit;
  white-space: pre;
}

@media (max-width: 640px) {
  .pn-playground {
    padding: 14px;
  }

  .pn-controls {
    grid-template-columns: minmax(0, 1fr);
  }

  .pn-range-field input[type="range"] {
    width: 130px;
  }
}
</style>
