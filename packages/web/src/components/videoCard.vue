<template>
  <div class="video-feed-card-container">
    <!-- 缩略图容器 -->
    <div class="thumbnail-container">
      <img
        src="https://i1.hdslb.com/bfs/archive/eca39516c7afe248f1f54f90f264ec99da099350.jpg@672w_378h_1c_!web-home-common-cover.avif"
        alt="默认图"
      >
    </div>

    <!-- 文本容器 -->
    <div class="text-container">
      <div class="text-description-container">
        <span>国产手机什么时候才能拥有--审美自主权过场测试才哦我和哦富贵花哇</span>
      </div>
      <div class="text-author-time-container">
        <span class="focus">已关注</span>
        <span class="author">大虾试车真香</span>
        <span class="time"> · 昨天13:33</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup></script>

<style scoped>
.video-feed-card-container {
  width: 240px;
  height: 208px;
  display: flex;
  flex-direction: column;
  background-color: rgb(235, 108, 108);
}

.thumbnail-container {
  width: 240px;
  height: 135px;
  background-color: #eee;
}

.text-description-container {
  height: 44px;
  max-width: 210px;
  overflow: hidden;
  line-height: 22px;
  -webkit-line-clamp: 2;
  display: -webkit-box;
  -webkit-box-orient: vertical;
}

.text-author-time-container {
  margin-top: 5px;
}

.author {
  color: rgb(146, 146, 146);
  font-size: 14px;
  margin-left: 5px;
}

.time {
  color: rgb(146, 146, 146);
  font-size: 14px;
}

.focus {
  background-color: rgb(201, 121, 0);
  color: rgb(245, 104, 10);
  font-size: 14px;
}
</style>
