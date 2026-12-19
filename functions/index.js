// Only decorate the public home page. The report Worker keeps its own /api routes.
export async function onRequestGet({next}) {
  const page = await next()
  if (page.status !== 200 || !page.headers.get('Content-Type')?.includes('text/html')) return page
  return new HTMLRewriter()
    .on('head', {element(el) {
      el.append('<script defer src="/yage-meet-v1.js"></script>', {html:true})
    }})
    .on('.cover-foot', {element(el) {
      el.prepend('<a href="https://partner.dailylight.space/" style="color:inherit;letter-spacing:.08em;font-size:13px;text-decoration:none;display:inline-block;margin-bottom:8px">雅歌伙伴</a><br>', {html:true})
    }}).transform(page)
}
