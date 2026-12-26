# 雅歌手作 · 中文手写实验室 01
2026-12-26。新增 https://preview.dailylight.space/handwriting/ ，仅通过 Cloudflare API 创建 preview-handwriting 静态 Worker 及 preview.dailylight.space/handwriting/* 路由。未修改身心周刊或生产站。此分支仅存预览源码。
 
五组预设，五款字样，支持自定义、盲选、留选、复制和三色试笺。盲选后编号随机，反馈请复制带字体名的记录。试写内容不上传。首屏使用重命名的 WOFF2 子集，自定义输入超出预设时加载完整字体，简体缺字明确标出。中文候选未写入 CIS。
 
## 构建
在本目录使用 Python 3 和 fonttools[woff]，运行 python sources.py 然后 python web.py。仅发布 public/handwriting 目录至上述独立 Worker 的同名路径。OFL 授权随页面内嵌。校验可运行 python check.py（需 requests），线上 HTML 可能附加平台 meta，请分开验证脚本与样式。npm install jsdom@26 后运行 node check.cjs 测试交互（模拟字体加载）。
 
## 回退
移除指向 preview-handwriting 的精确子路径路由即可恢复原站通配路由接管，无需回滚身心周刊或改 DNS。
