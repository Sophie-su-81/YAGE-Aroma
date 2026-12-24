from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True)
 p=b.new_page(reduced_motion='reduce')
 p.set_default_timeout(5000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda e:print(e.text[:120]) if e.type=='warning' else None)
 p.goto('http://127.0.0.1:8765/v2/')
 def shot(n):
  p.evaluate('document.fonts.ready')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.screenshot(path=n+'.jpg',full_page=True)
 def click(t):p.get_by_role('button',name=t).first.click()
 def answer(i):
  p.locator('.option').nth(i).click()
  p.locator('#next').click()
 for w,h in [(1440,900),(768,1024),(320,670),(390,844)]:
  p.set_viewport_size(dict(width=w,height=h))
  shot(str(w))
 p.keyboard.press('Tab')
 click('开始完整')
 shot('q')
 for i in range(12):answer(i%4)
 answer(1);answer(0);answer(2);click('上一步');click('上一步');answer(1);answer(0)
 assert p.evaluate('record.scent===4')
 shot('report')
 click('保存到本机');click('确认保存');p.reload();click('上次的记录');click('写一笔')
 p.locator('input').nth(0).check();p.locator('input').nth(4).check();click('记下这次感受')
 click('保存到本机');click('确认保存');p.reload();click('上次的记录');click('删除记录');click('确认删除')
 click('只看最近'); 
 for i in range(6):answer(3)
 answer(5);answer(0);answer(1);answer(1)
 assert p.evaluate("record.short&&record.scent===1&&!localStorage.length")
 print(errors,p.evaluate('[...document.fonts].map(f=>f.family+f.status)'))
 assert not errors
 p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}})")
 p.reload()
 click('只看最近')
 for i in range(7):answer(0)
 answer(2);answer(0);click('保存到本机');click('确认保存')
 assert p.get_by_text('未能保存').is_visible()
 b.close()