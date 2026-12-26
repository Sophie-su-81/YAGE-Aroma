# 雅歌手作 · 中文手写实验室 03
2026-12-26 · https://preview.dailylight.space/handwriting/

保留手书体与她屿山海，淘汰龙藏体。增加十款试样，六组预设，短句配图、长文试读、自由输入（500 个 UTF-16 码元）。候选可通过盲选、留选、复制记录比较。上轮记录不变，本轮使用 ink3。试写原文不传给服务端，按需请求对应的 WebP 字样分片。覆盖随原字库变化，缺字用方框和提示标明。选字研究不代表新增 CIS 字体或印刷授权。

按第二回流程准备 public/handwriting，复制第二回 index.html 为 second.html。安装 requests、Pillow 和 fonttools，依次执行 python source3.py、python tiles.py、python third.py。原始字体不发布。node check3.cjs 执行模拟交互测试，python online3.py 验证三个页面和各款的前两片字样。发布保持原有 preview-handwriting 独立静态 Worker，全部 public/ 资源以对应 MIME 通过 API 上传。其他项目不变。

回滚至第二回可切换 Worker 版本 3c69ef99-fff2-4d65-b945-223797dc8ffa。第一回 /handwriting/first 和第二回 /handwriting/second 可独立查看。

# 雅歌手作 · 中文手写实验室 02
2026-12-26 · https://preview.dailylight.space/handwriting/

龙藏体作参照，另排十款。默认和合本约翰福音 3:16，可切换 3:16–21、手作散文与三组短题。新增行距、缺字提示、独立盲选与本地收藏 ink2。长段自然换行，避免标点单独起行。第二轮仅使用高清排印样字，本轮自定义限样文范围。未将候选设为 CIS 字体。

在本目录完成第一回构建后，复制 public/handwriting/index.html 为同目录 first.html。安装 Pillow、requests，依次运行 python source2.py、python render.py、python second.py。不要把原始字库 z/ 目录公开。测试使用 node verify.cjs（jsdom 26，模拟图片加载）。Cloudflare API 仅对 preview-handwriting 独立静态 Worker 发布 public/ 目录。运行 python online.py 核验两页脚本、样式与全部 11 个 WebP。第一回网址为 /handwriting/first。

回滚至上一轮可直接切换 Worker 版本 ab6ba899-237b-4484-a9e6-dd521dbcbb1c。原预览根路径和正式站均无需改动。

# 雅歌手作 · 中文手写实验室 01
2026-12-26。新增 https://preview.dailylight.space/handwriting/ ，仅通过 Cloudflare API 创建 preview-handwriting 静态 Worker 及 preview.dailylight.space/handwriting/* 路由。未修改身心周刊或生产站。此分支仅存预览源码。
 
五组预设，五款字样，支持自定义、盲选、留选、复制和三色试笺。盲选后编号随机，反馈请复制带字体名的记录。试写内容不上传。首屏使用重命名的 WOFF2 子集，自定义输入超出预设时加载完整字体，简体缺字明确标出。中文候选未写入 CIS。
 
## 构建
在本目录使用 Python 3 和 fonttools[woff]，运行 python sources.py 然后 python web.py。仅发布 public/handwriting 目录至上述独立 Worker 的同名路径。OFL 授权随页面内嵌。校验可运行 python check.py（需 requests），线上 HTML 可能附加平台 meta，请分开验证脚本与样式。npm install jsdom@26 后运行 node check.cjs 测试交互（模拟字体加载）。
 
## 回退
移除指向 preview-handwriting 的精确子路径路由即可恢复原站通配路由接管，无需回滚身心周刊或改 DNS。
