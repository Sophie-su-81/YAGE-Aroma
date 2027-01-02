# 2027-01-02 · 雅歌主页对比预览

[精简版](https://preview.dailylight.space/home-light/) · [原版](https://preview.dailylight.space/home/)

精简版标记 yage-home-20270102-r6。沿用原版样式和资源。关于雅歌保留两个原有折叠标题，调香、音乐、手作、相聚、人生博物馆和自由人的联合体新增原生 details，默认收起。音乐与手作的次要入口随详情展开。只在预览分支增加 dist/home-light/index.html，不替换原版。撤销时移除该目录并恢复本说明，基线 ee2a928419ca348aa1782a123ba3ddb6252ee197。

检查折叠前后的阅读顺序、收起时正文长度、原始故事、联系按钮和外部链接。已检查 HTML 结构和脚本语法，未做手机真机和跨设备字体验收。

---

# 雅歌主页预览 · 2027-01-01

[打开预览](https://preview.dailylight.space/home/) · [直接看关于雅歌](https://preview.dailylight.space/home/#about)

页面标记为 yage-home-20270101-r5。用于两位发起人审阅，持有链接的人可以浏览。已设置 noindex,nofollow，未设置密码。请勿将预览当作正式站链接推广。

## 审阅

- 保留「她调香，他写歌。」、深色通底、晨昏、作品和页尾。
- 关于雅歌标题为「这个时代，人应该怎样度过他的一生？」。展开「失业了也解放了」，核对最新一句「我们盼望，往后一个人靠热爱而进行的劳动与创造，够他把一家人的日子过好，也容得他偶尔花上一个春天，去弄明白一朵花的脾气。」
- 在手机上查看标题换行、图文衔接、点击展开和收起。字体沿用 YAGE-WEB-FONT-001 v1.1。未做设备逐字字体回退、音频和外部服务验收。

## 发布和回退

源稿 56d8c709c71b11e82df48689134ba594f134ed5e。此目录对应 YAGE-Aroma 的 feature/aroma-v2 预览分支，Worker 为 preview-dailylight，静态目录 dist。发布物是 dist/home/index.html。原有 v2/index.html、测试和正式站均不修改。构建需保留 dist/home/。部署后检查实际路径返回的 HTML 含上述页面标记，不能仅凭 GitHub 提交判断上线。

图片、字体、背景音乐和样式使用 home.dailylight.space 的现有资源，需要联网。预览不自动记录伙伴访问。外部链接仍指向实际服务。后续正式发布需将资源切回正式站原路径并恢复伙伴脚本。

撤销本次预览，可在预览分支反向提交本次改动并重新发布。改动前提交为 54d3f30e71fb4c4a96b9597bdae34e9fa3d5fb05。若共享 Worker 后续已有其他发布，只移除本预览目录并保留其他项目。
