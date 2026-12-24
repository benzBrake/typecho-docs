<script setup>
import { computed } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { useRoute, withBase } from 'vitepress'
const { Layout } = DefaultTheme

/** 文档当前对应的 Typecho 版本 */
const LATEST_VERSION = '1.3.1'

/** 旧版本文档的访问路径前缀 */
const OLD_VERSION_PREFIX = '/1.2.1/'

const route = useRoute()
const docVersion = computed(() =>
  route.path.startsWith(OLD_VERSION_PREFIX) ? '1.2.1' : LATEST_VERSION
)
</script>
<style scoped>
.mb-4 {
  margin-bottom: 1em;
}
.mt-4 {
  margin-top: 1em;
}
.flex-center {
  display: flex;
  justify-content: center;
  align-items: center;
}
.ai-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
}
.ai-card {
  display: block;
  padding: 14px 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background-color: var(--vp-c-bg-soft);
  text-decoration: none;
  transition: border-color 0.25s, background-color 0.25s;
}
.ai-card:hover {
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-bg-elv);
}
.ai-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.ai-card-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.ai-card-action {
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-brand-1);
}
.ai-card-desc {
  margin: 6px 0 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}
.ai-card-desc code {
  padding: 2px 6px;
  border-radius: 4px;
  background-color: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
  font-weight: 600;
}
</style>
<template>
  <Layout>
    <template #doc-before>
      <div class="tip custom-block mb-4">
        <p class="custom-block-title">TIP</p>
        <p>本文档适配 Typecho 版本为：<strong>{{ docVersion }}</strong><template v-if="docVersion === LATEST_VERSION">（基于 v1.3.1-rc 核对）</template></p>
      </div>
    </template>
    <template #doc-after>
      <div class="mt-4">
        <a class="flex-center" href="https://xiamp.net" target="_blank">
          <img :src="withBase('/images/8eb93608392af3d5fb287682b3de79f7.gif')"/>
        </a>
      </div>
      <div class="mt-4">
        <p>如果你没接触过开发，建议使用 AI。下面是站长用过的 AI，都还可以:</p>
        <div class="ai-cards">
          <a class="ai-card" href="https://www.bigmodel.cn/claude-code?ic=9BIDUPHO8M" target="_blank" rel="noreferrer">
            <div class="ai-card-head">
              <span class="ai-card-name">🚀 智谱 GLM Coding</span>
              <span class="ai-card-action">了解 →</span>
            </div>
            <p class="ai-card-desc">Claude Code、Cline 等 10+ 编程工具通用订阅，拼好模限时惊喜价</p>
          </a>
          <a class="ai-card" href="https://muse.ai/join" target="_blank" rel="noreferrer">
            <div class="ai-card-head">
              <span class="ai-card-name">🧠 Muse · 个人 AI 智能体</span>
              <span class="ai-card-action">加入 →</span>
            </div>
            <p class="ai-card-desc">加入后 48 小时内通过「设置」填写邀请码 <code>4JXXFI</code>，双方各得 10 亿 Muse 词元</p>
          </a>
        </div>
      </div>
    </template>
  </Layout>
</template>