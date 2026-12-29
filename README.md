> 2026-12-30 · [雅歌网页字体 YAGE-WEB-FONT-001](AGENTS.md) · 交接必读。新增文字使用分包字库，中文中的英文和数字按 Source Sans 3 独立取字重。详见[共享规范](https://github.com/Sophie-su-81/SKILL-ai-ecosystem/blob/main/knowledge/YAGE-WEB-FONT-001.md)。本次仅同步文档和审核要求。

# 2026-12-28 · 每周设备记录与截图指南

正式前端保留首次测评、七天门槛与提前体验。设备记录仅供本次周刊展示和打印，不写入草稿、合订本、AI 请求、云端及分享卡，不参与评分。首页第一道周刊题与交卷前均可选填。识别在本机运行，截图指南不填入模拟值。

发布时在原有 Worker 静态资产清单上更新 index.html，并增加完整的 device-ocr/ 目录（保留 .traineddata.gz，按原始二进制文件提供）。保留旧版 /legacy、其他静态资源和现有 Worker 代码、路由及绑定。回滚可恢复至 95ecae1 的 index.html。内嵌周刊逻辑以 index.html 为准。

# 2026-12-25 · 身心周刊专属分享图

创始人确认全部改为项目专图。保留已确认 B 修改版方图（原字节完整），发布独立 1200×630 横版（温润纸白、正式横版标志、Noto Serif SC 500、Source Sans 3 500 Italic、原站影像与渐变）；使用新文件名便于缓存更新。正式与 preview 的 OG/Twitter/image_src/itemprop/favicon 同步引用各自域名的专图，旧图仍可访问。只改静态元数据与预览 Worker 的分享标记，生产 Worker、问卷、报告、D1、秘密绑定不变。回滚基线正式 1ad4a4fd-0c49-494b-aae1-76a2dd9f4013，预览 93ff7841-a3e8-4620-bc59-46234902569e。

# 2026-12-25 · 体质报告 L2 色彩与补充标签

- 首页每周记录统一显示 15 题，题目及评分逻辑不变。
- 体质身份固定对应 CIS 1.5 L2：气虚缃月、血虚暮陶、阴虚月汀、阳虚赭金、痰湿苔痕、湿热朱砂霞、气郁竹影、血瘀茶烟、平和孔雀石、特禀青金；主次倾向、全部进度条和数字同步使用，以颜色区分体质而非严重度。正文保持原 L1，章节眉题及局部标签适度点缀。
- 自述多选标签收紧，第二排「想更苗条」；追加 ID 17，显示排序独立，旧档案所有标签索引不变。仅记录个人诉求，不提供精油减重承诺。不改问卷、后端、D1 或分享图。

## 2026-12-25 · 雅歌倾听体验优化
- 故事页只呈现「告诉雅歌」「跳过这题」；回应统一署名「雅歌：」，技术性处理说明归入隐私说明，保留简短的发送文字提示及本机/云端保存的明确边界。
- 模型回应采用「具体细节、接住感受、温柔收束」的单回合陈述式，禁止追问。Worker 和前端双重过滤：若输出含疑问/追问，则保留之前的完整陈述；纯追问退回简短关怀提示。不会为重试额外调用模型。
- 周刊生成/报告去除技术措辞，改用简洁的自我观察提示，六维算法、题目、36题报告、D1 和用户原记录均不改。回滚基线为正式 e729356d-0012-4002-8d3b-1bc67b7c410d、预览 e7868fdb-d3d5-4cf2-8eb4-dcac01911f51。

# 身心周刊 · 六维能量地图 + AI 故事（2026-12-25）

- 独立首次36题、原版体质报告、此前周刊与本机体质档案均保留。首次档案按当地日历七天后开启正式新周刊。提前体验入口允许真实 AI 但明确不保存本机合订本、不写入 D1 报告数据库。
- 固定12项（原36题2、8、7、15、5、12、17、18、23、28、31、33）组成六维；统一过去7天五档频次及不适用，正向直接计分、负向反向，两题均有效才生成各维0–100主观观察指数。仅与同版本前次周刊比较；没有上期时不伪造趋势，不以36题近三个月结果计算一周涨跌。自然周期号仍周日开始；实际滚动七天观察日期另显示。无总分或医疗诊断。
- 3段互动故事：一个快乐/安心的片刻，一个轮换生活话题，以及根据本期观察选择的反思话题。用户可写500字以内，点「告诉雅歌」获得回应或「跳过这题」；AI不打分，用户选0–10体验分或不评分。互动分不纳入固定题雷达指数。AI回复失败明确显示本地提示，不冒充 AI；需要优先寻求专业帮助的文字走安全提示。
- /api/journal-reply 与 /api/journal-summary 复用原 aromaai 已配置的模型、API 密钥和模型调用配置。每轮回复输出上限240 token，最终摘要上限480；仅在用户明确点击后发送本段文字，最终解读仅发送固定答案/上期答案/本期最多160字故事摘要及自评分，不发送历期聊天或原始36题。两个接口只读/调用模型，不写 D1，独立限流，返回实际模型 usage（如提供）。
- 私人报告呈现六维雷达、上次虚线、每轴实际变化题、近期四次趋势（满四次时）、AI/本地解读、完整自述和本人评分。长期体质仅作旧档案参考；D1 香材匹配仍须确认并保留专业安全筛查。分享卡 1080×1440 纸白、墨黑、青金与批准原始横版 Logo，默认隐私隔离，六维图及用户主动填写的一句话可选择加入，不包含体质、过敏史和原始答卷。
- 新本机合订本独立键 aroma.weekly.energy.1（与旧记录合并显示但不混算），同自然周明确确认覆盖；可暂存并退出，24小时清理未完成草稿。/api/report 新增 report_kind=weekly_energy、question_set_version=energy-v1、12题、六维、前次差异、故事、自评分和解读保存在原 D1 events.bundle JSON，只在明确确认同步完整周刊后写入；重试 report_id 去重。不改 D1 表、不动既有数据。
- 源码：weekly-energy.js 与 index.html 内的新增模块一致；worker/journal-energy.js 与 worker/report.js 为新后端片段。运行 python worker/apply-energy-v1.py prior-runtime.mjs next-runtime.mjs 集成到上一版本完整 Worker；原 /api/prescribe、/api/oil-options 与 36 题 baseline 同步保留，运行时绑定不变。测试 node weekly-energy-test.mjs、node weekly-backend-test.mjs <集成后的Worker>，另回归初次36题、旧周刊、合订本、D1匹配。正式回滚基线 cee00b22-f185-490f-9a48-913ca3007b32，预览 fc15be09-4315-468e-8b5c-eb877d6a1805；回滚只切回 Worker/静态资源，不删用户报告或数据库。

# 身心周刊 · 首次独立体质档案（2026-12-25）

**上线已验收（2026-12-25）：** 正式 aromaai `cee00b22-f185-490f-9a48-913ca3007b32` 100%，预览 `fc15be09-4315-468e-8b5c-eb877d6a1805`，合并 `ddeef2f7585c2278189c946434ca311155b6ff30`。真实浏览器完整36题后直接进入新版界面的旧报告，上一题按钮在底部。线上 `/api/report` 两次同步同一36题档案仅一条 D1 记录，原始答卷36项；D1 匹配接口返回6条实际资料，删除本次唯一合成验收记录，油库150条不变。周刊新题和雷达方案待创始人确认，未实施。

- 完整体质测评入口仅回答原先36题，保持题目、四章、权重、计分方法。第36题之后直接生成独立体质测评报告，不再要求12项长期及本周近况、香调或生活行动问题。
- 内容恢复身体说明书原报告的主次体质解释、全部体质维度、生活切片、原配方名称/香材组合/专业设计笔记/原构想比重、生活照顾及专业定制入口。沿用本次新版视觉、CIS V3 分享标记及确认的 Body Journal 方图。原版配方仅作为芳疗师沟通参考，首次36题尚未包含所有禁忌筛查，不直接给出可自用的用油剂量、浓度与操作步骤；高刺激香材标明另行核实。T1 敏感信号优先人工评估，不强制无香。
- 36题和每周题目页只互换「上一题」与「自动继续」提示位置，底部左侧上一题、右侧下一题，保留自动跳题、暂存、退出。周刊现有题目与报告算法本次不改；待创始人另行确认后才动工。
- 首次本机体质档案独立键 aroma.constitution.baseline.1，既有合订本与草稿兼容；保存需明确确认。下次周记沿用最新有效体质档案，提醒七天后记录。云端同步须确认，独立 report_kind=constitution_baseline，36题原始答卷 baseline_answers 和版本 baseline_revision=aroma-36-original 在 D1 events.bundle JSON 中，保留 report_id 幂等。AI 与只读匹配仅使用体质摘要，不发送原始答卷或私人信件。
- Worker 在上一版本完整运行时执行 python worker/apply-v22.py prior.mjs next.mjs，替换 handleReport 校验；原周刊 recent 数组校验和 D1 表结构均保留。现有配方生成、安全筛查、D1 香材目录均不变。新的 baseline-backend-test.mjs 传入集成后的 Worker 模块测试，initial-test.mjs 验收36题直达、原版卡片、独立保存与重开、周刊承接、AI/D1 路由。旧正式 Worker 9370d5b3-a8dd-4a6d-9a07-d96e11c654ce、旧预览 cfee66ec-d09e-4de3-a6ad-c427feedcbc7 作为技术回滚基线；不回滚数据库。

# 2026-12-24 · 身心周刊 2.1 专业报告恢复

**正式已上线：** aromaai `9370d5b3-a8dd-4a6d-9a07-d96e11c654ce`（100% 流量）；预览 `cfee66ec-d09e-4de3-a6ad-c427feedcbc7`；GitHub 合并 `e3b24d6a498565789aef2df8ef26054abc721507`。实际预览完成 36 题特禀质路径，显示主次倾向、生活照顾、木质偏好、避开柑橘与 T1 预约，无自动配方。正式 `/api/oil-options` 查询实际 D1 返回 6 条有编号的匹配资料，T1/T0 均无候选，AI 实际返回两组含真实 D1 编号的构想；只删除本次合成测试记录 1 条，库表 oils 保留 150 条。未改其他测评记录、D1 schema 或任何密钥。

- 保留现有 36 题计分、自然周与本机合订本，恢复上一代体质诗句、主/次倾向的专业观察描述与适当生活照顾内容；旧答题依据移到可展开区，本周变化以真实自述摘要呈现。不恢复自用精油配方、剂量或不确定的疗效/自行测试指导。血虚为原 36 题体验版额外观察项，不标称国家标准量表，报告不用于医学诊断。
- 「无香」不再由特禀得分自动触发。敏感信号与手动请求人工评估均保存用户喜欢/避开的香调，保留原有严格安全审核，仅主动选择不记录香气才进入跳过路径。T1 显示一对一评估与预约入口，不显示自动组方；紧急关注信号优先 T0。历史已保存报告不重写、不推断遗失的偏好。
- 专业报告的香材部分不再显示预设硬编码搭配。新增只读 POST /api/oil-options，使用现有 D1 oils 的体质标签、章节和香调筛选与排序，排除用户明确避开的类别及不能确认的资料；仅展示名称、香调与资料编号，绝不显示用量/治疗指导。该接口经用户确认后读取，不保存报告、不调用模型。平和且无偏颇线索时，仅在已选香调的情况下提供明确标为偏好匹配的资料，不冒充体质方案。
- 原 /api/prescribe 保留正式安全审核和模型；候选库在发给模型前按真实 D1 香调排除与排序，模型输出必须匹配真实资料编号及香调；报告仍仅显示两组香气构想中的香材名称与库编号，候选为空时转人工。/api/report 保持原幂等与 D1 schema，JSON 增加 scent_choice、review_requested 标记，保留个人信件不出浏览器。
- 回滚：发布前原生产 Worker 7b677e73-1d45-4c57-ba96-f033b3ed988d，原预览 8280fb8a-5e48-4791-9e5b-33abb286d3b4；回滚仅代码和静态资源，数据库不动。Worker 源码集成：在已部署上一版本完整 Worker 模块副本上执行 python worker/apply-v21.py input.mjs output.mjs，保留原运行时绑定与安全逻辑；worker/catalog.js 和 worker/ai-bridge.js 为可审查的新增/替换片段。禁止将凭证写入代码或仓库。
- 本地验证：node test.mjs；node prod-test.mjs；node professional-test.mjs；node ai-bridge-test.mjs；node worker-runtime-test.mjs <集成后的 Worker 模块路径>。最后在预览、正式域名检查实际报告界面与 /api/oil-options。保留 CIS V3 横图与创始人确认的 Body Journal 方图。

## 2026-12-24 · CIS 1.5 §7.6 分享图整改

最终正式 Worker `7b677e73-1d45-4c57-ba96-f033b3ed988d`；预览 Worker `8280fb8a-5e48-4791-9e5b-33abb286d3b4`。保持原有全部运行代码、资源及绑定，新增已确认 `share-square-v3.png`，横图为 CIS V3 原件。上一正式/预览版本为 `9ee38d28-dee4-4548-b5b8-deaf1d3f17dd` / `54affe97-9ab3-411e-b593-c2a06267d94a`，仅用于技术回滚。

通用横图恢复已确认 V3 原件，方图按规范网址一次分配固定值；未经创始人确认的自制专图不作为链接卡片。保留正文、功能、数据库和 API。通用横图 https://home.dailylight.space/media/share-v3.jpg。
- https://aroma.dailylight.space/ → https://aroma.dailylight.space/share-square-v3.png

身心周刊方形专图最终确认：温润纸白 #F2EFE8、墨黑 #191919，中文「身心／周刊」错落排列，Noto Serif SC 500 正体；英文 Body Journal 水平居中，Source Sans 3 Medium Italic 500。2026-12-24 创始人确认 B 修改版，替代此前 A 候选。正式和预览使用同一产品专图，通用横图仍为 CIS V3。

网页自带 OG 与 image_src 可供平台读取，不宣称微信真机显示验收。后续发版保持已确认分配，专题专图须预览确认。

## 2026-12-24 · 方形分享图 V2

以温润纸白、墨黑和四字刊名重新设计 600×600 小图，适合 32–96 像素缩略显示。方图为首选 Open Graph 图及 image_src；原横版 1200×630 继续作为第二张 OG 图及 Twitter Card。旧方图 URL 保留兼容并更新至 V2 图像。正文、功能、API、D1 不改。

## 2026-12-24 · 分享预览

生产 aromaai Worker 版本 `533a4e09-87d3-48ee-aca7-639ac3cb6c1a`（100% 流量，上一版本 `4a4f242a-91d7-4dc6-9448-8e8f468897b7`）。新增 `share-preview-v1.jpg` 和 `share-square-v1.jpg` 到原生产完整资产清单；原 Worker 脚本、DB 与秘密绑定保持。预览站 `preview-dailylight` 版本 `1a943d32-b433-424e-98eb-8ce7b79e14f2` 保留原静态资产，仅为首页 HTML 注入分享元数据并提供同源两张图，未接生产后端。后续预览发布应将分享链接改为 preview.dailylight.space 并包含两张图片，正式站继续以 aroma.dailylight.space 为准。

仅新增 HTML 静态 Open Graph、Twitter Card 和 image_src 元数据；新增同源 1200×630 JPEG 与 600×600 方形 JPEG。正文、功能、数据库和 API 不变。发布后检查 HTML 原始响应和两个图片地址；如需撤销，反向提交本次变更，不强推。

# 身心周刊 · 雅歌 2.0 · 生产联调修正

2026-12-24：原前端提交 a1e8117 已由 aromaai Worker 静态资产发布。生产已验证版本 4a4f242a-91d7-4dc6-9448-8e8f468897b7（100% 流量），前一版本 c6e16998-1b29-4a44-bd0e-5bebf701a3ed，旧版基线 651ca980-acaf-429b-8327-d9f550332f15。域名仍为 aroma.dailylight.space/* → aromaai；DB → aroma，ASSETS 和三个 secret 绑定继承，不在仓库中保存凭证。

- 生产资产清单：index.html、fonts.css、fonts/、booking.webp、og-card.jpg；legacy.html 由 `git show d6d2eae:index.html` 生成，部署为 /legacy。测试脚本、说明和 Worker 片段不公开为静态资产。
- 使用 worker/report.js 替换旧 handleReport；新加 worker/ai-bridge.js 的 annotateWeeklyOils，并在 handlePrescribe 的 validateRx 后追加其错误。原候选油库、配方安全校验及模型调用逻辑保留。对新版 manual_review === true 在 T0 筛查后走 T1 人工确认，不自动组方。
- API 根据 D1 候选油库的实际香调返回 scent_categories；前端校验所有类别和用户避开香调，只显示香材名，待芳疗师确认。未确认的油名或香调仍拒绝。保留旧版导入兼容。
- 修正归档文案为周日至周六，与自然周算法一致。数据仍写入 events.bundle JSON，保留 oils 参考资料与数据库结构。
- 验收：node test.mjs、node prod-test.mjs、node ai-bridge-test.mjs；线上实际生成每周记录、完整 36 题测评、重复同步、AI 定制；均通过；实际 AI 成功返回两份配置，前端只展示香材名，D1 去重通过。经授权清理 56 条旧内测记录及 4 条验收记录，events 剩 0，oils 保留 150。回滚使用上述前一 Worker 版本及 rollback/2026-12-24-before-aroma-production-integration，保留 D1。

---

# 身心周刊 · 雅歌 2.0

2026-12-24 · aroma.dailylight.space · main，前一版 d6d2eae，Cloudflare aromaai 651ca980。回退时保留 D1 和本机存档。静态页发布源 index.html，线上 Worker 另行发布，不要将预览构建绑定为生产。

每周日开刊，含元旦的星期为第一期。新版默认本机保存，用户确认后才可同步本期摘要，完整体质记录且无需人工确认时可选择 AI。信件、回顾和原始题目答案不发送。伙伴积分独立处理。旧版可经 /legacy 访问。页脚下调 2px，保留点击范围。
 
aromaai 路由 aroma.dailylight.space/*，DB → aroma.events，报告 JSON 进入 bundle，新增 edition、week、period、focus、scene、recent、action、baseline_date、manual_review。短版 scores 可以为 null。worker/report.js 是替换原 handleReport 的片段，保留原路由、变量、密钥和 AI 服务。按 32 位十六进制 report_id 幂等，历史无编号请求继续接收。无需改表。执行 node test.mjs 和 node prod-test.mjs，后者使用模拟接口。回滚后检查 API 及已保存的旧报告。
 
---

# 雅歌芳疗 · 雅歌伙伴 V1.1

2026-12-19 · [正式站](https://aroma.dailylight.space/) · 生产分支 `main`

## 本次变更

- 首次获得 1 点回忆时显示半透明中性深灰提示，白字，背景模糊 16 像素。出现 5 秒后自动移除，鼠标悬停和聚焦不延时，可提前手动关闭。隐私说明链接保留。
- 首页直接引用 https://partner.dailylight.space/meet.js?v=1 ，由 Dailylight 的 partner-demo 分支发布本次提示改动。本仓库本次只更新说明并触发部署，不改测评或报告逻辑。
- 仅使用站点根地址验收。检查首页伙伴入口、答题与报告原有路径。回滚提示样式需同步恢复伙伴中心 public/meet.js。

## 联动与验收

同一浏览器的各站共用伙伴账户，按北京时间每天访问共计 1 点。首次累计达到 5 点自动进入伙伴中心。仅首次相遇提示使用 5 秒计时，设置雅名、恢复码和通行密钥对话框均保留原行为。

使用全新浏览器上下文首次访问，核对文案“很高兴与你相遇。”“今天的相遇，已成为 1 点回忆。”以及 5 秒消失。刷新、切站不应重复弹窗或增加当天访问积分。勿清理真实用户的身份凭证作测试。

## 维护与回滚

[修改前基线 59240e46](https://github.com/Sophie-su-81/YAGE-Aroma/commit/59240e4629bfb88be1f4a294b27bba51edba0567)。需要撤回时在当前分支反向提交本次差异，保留后续改动，不回滚账本。每次发布请在同一提交更新 README，注明日期、范围、依赖、验收和回滚基线。

---

# 雅歌 · 身体说明书

[生产站](https://aroma.dailylight.space) · 2026-12-15 更新

## 本次变化

- 预约一对一评估与联系芳疗师均打开 内嵌的 booking.webp 原图弹窗（独立图片路径返回 522，页面无需请求该路径，支持长按或保存）。客户添加微信后与芳疗师确认时间，网站不自动创建预约。
- 同一浏览器可在最后一次答题后 24 小时内继续测评，恢复题目、气味偏好、备注与选项。重新开始会要求确认。草稿与上次完成的报告分开，完成后清除草稿。
- 每次完成生成一个 32 位十六进制 report_id。查看历史报告不再创建报告。未确认的请求在本地排队，失败后可重试，恢复联网或重新打开页面也会尝试发送。超过 24 小时的队列项在下次清理时失效。清除浏览器数据或禁用本地存储会影响恢复。
- /api/report 由独立的 aromaai Worker 处理。新版带编号的报告通过同一条 D1 条件写入语句去重，成功返回 ok 与原编号，写入失败返回 503。旧客户端仍走兼容流程。不会合并历史重复记录，不改变配方和人工确认逻辑。

## 发布与验收

当前后端版本 30f86986，前端上一生产版本 f99df723。先部署 aromaai，再发布 yage-aroma 静态站。保持现有 /api/* 路由、DB 绑定与密钥。无需迁移 D1。禁止将密钥放入本仓库。

1. 在手机尺寸打开问卷，完成两题后刷新，从第 3 题恢复。再检查分段切换、气味偏好、备注与重测。
2. 使用合成数据验证报告回执，模拟失败后以原编号重试。查询相同编号的 report-only 行应为 1。回看旧报告不应增加记录。
3. 检查两个联系入口、二维码原图与关闭弹窗。真实微信好友和时间确认由业务方完成。

## 回滚

前端原始提交 [39e6caf8](https://github.com/Sophie-su-81/YAGE-Aroma/commit/39e6caf8c8730aec833fde3f72fecf54da82c6a9)，备份分支 `rollback/2026-12-15-before-update`。
先在 Cloudflare 的 yage-aroma 部署记录恢复对应静态版本，再将 aromaai 恢复至 66ac32b5。同步在 GitHub 通过反向提交恢复旧 index.html、移除本次新增的 booking.webp 与 README，保留后续其他提交。不要强推或回滚 D1。回滚后检查首页、报告、客服后台和 /api/* 路由。

## 2026-12-25 · 首次36题芳疗流程修复
- 首页删除重复提前体验链接；右侧「写下这一周」仍可进入提前体验，无新旧版文案。36题计分不改，末尾恢复「鼻子也有偏好」及「还有什么想告诉我们吗？」独立两页；可多选喜欢/避开香调及原备注标签，增加宠物、日晒等安全标签，保存、恢复、档案报告与同步均保留。
- 修复错误地用特禀原始分 >0 触发人工评估的首次流程。原身体说明书的特禀阈值 >=4、主特禀 >=6 保持；明确过敏、孕哺、用药等仍按原专业评估门槛处理，不强制无香。保留 T0 优先评估。
- 首次报告通过既有只读 /api/oil-options 按实际 D1 oils 的体质、香调、备注主诉匹配；沿用原 PHOTOSENS、HIGH_IRRITANT、CAT_RISK，并按资料注意项、日晒及宠物环境保守筛选。个人构想避开潜在光敏项；有宠物不自动提供空间扩香组合。候选显示名称、来源编号、香调及专业确认提示，不提供用量或自行使用方法，不将任何候选称为宠物安全。正式使用须由专业人员评估。明确的风险情况不自动生成配方，保留偏好和诉求。进一步 AI 定制复用已有接口并受同一筛选限制。
- 首次匹配不写数据库；用户主动同步才发送36题、香调及备注。原 D1 150条资料、事件记录、周刊12题/3故事及所有评分算法不改，原始版本回滚基线：正式 06c10971-68a7-44f1-b103-7454ad2cd33e，预览 7ecf78c2-0f8b-4e2e-b27a-ffe9a0b91d6d。
- 安全设计参考 ASPCA Animal Poison Control Center《The Essentials of Essential Oils Around Pets》、Poison Control《Essential oils: Poisonous when misused》、IFRA 51st amendment Guidance 的光毒性条目。此处为保守候选筛选，非医学建议；无需迁移 D1。
- 集成：python worker/apply-initial-v1.py prior.mjs next.mjs；测试 node initial-catalog-test.mjs next.mjs、node initial-test.mjs 及既有回归脚本。
