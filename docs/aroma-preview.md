# Aroma 2.0 预览
目标 https://preview.dailylight.space/ ，Worker 为 preview-dailylight，原预览版本 b1ec592c。
仅从 feature/aroma-v2 运行 node v2/test.mjs，发布 v2/index.html 至静态根目录。共用预览域名，跨项目复用前请核查当前构建分支。
正式站 aroma.dailylight.space/* 使用 aromaai 和 DB → aroma，预览页不调用正式接口。