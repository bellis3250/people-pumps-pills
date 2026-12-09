import sys, json, asyncio
from playwright.async_api import async_playwright
# usage: shot.py out.png WxH "#hash" wait [js]
async def main():
    out, size, hsh, wait = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]); js = sys.argv[5] if len(sys.argv)>5 else None
    w,h = map(int,size.split('x'))
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':w,'height':h})
        logs=[]
        pg.on('console', lambda m: logs.append(m.type+': '+m.text) if m.type in('error','warning') else None)
        pg.on('pageerror', lambda e: logs.append('PAGEERROR: '+str(e)))
        await pg.goto('http://localhost:4173/?q=med'+hsh)
        await pg.wait_for_timeout(wait*1000)
        if js:
            await pg.evaluate(js); await pg.wait_for_timeout(3500)
        await pg.screenshot(path=out)
        print('\n'.join(logs[:12]))
        await b.close()
asyncio.run(main())
