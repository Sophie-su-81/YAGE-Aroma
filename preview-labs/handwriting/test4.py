from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--allow-file-access-from-files','--disable-gpu','--disable-dev-shm-usage'])
 for w in (1366,375):
  page=b.new_page(viewport=dict(width=w,height=1030),device_scale_factor=.65)
  page.on('pageerror',lambda e:print(str(e)[:100]))
  page.goto(__import__('pathlib').Path('public/handwriting').resolve().as_uri()+'/'+(sys.argv[1] if len(sys.argv)>1 else 'index.html'))
  page.wait_for_selector('#art .g',timeout=6000)
  page.wait_for_timeout(380)
  print(w,page.locator('.ink').count(),page.evaluate('document.documentElement.scrollWidth'))
  page.screenshot(path=f'case{w}.png')
  if len(sys.argv)>1:continue
  page.click('#custom');page.fill('#words','愿你平安喜乐，风吹过紫藤和橘猫。')
  for i in range(11):
   el=page.locator('#s'+str(i));el.scroll_into_view_if_needed();page.wait_for_function("i=>document.getElementById('s'+i).textContent==='愿你平安喜乐，风吹过紫藤和橘猫。'",arg=i,timeout=3500)
  page.locator('header').scroll_into_view_if_needed();page.wait_for_timeout(300);page.screenshot(path=f'free{w}.png')
  page.get_by_text('经文长读',exact=True).click();page.wait_for_selector('#art .g');print('long',page.locator('#art .g').count(),page.evaluate('document.documentElement.scrollWidth'))
  page.click('#custom');print('restore',page.input_value('#words'))
  page.click('#blind');page.locator('.row button:last-child').first.click();page.click('#filter');assert page.locator('article').count()==1;page.click('#blind');page.click('#next');page.click('#colors button:nth-child(2)')
