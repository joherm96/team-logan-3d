import sys,math,json
from pathlib import Path
root=Path('/Users/jonahherman/Projects/logan-3d-wt/life-ghost')
sys.path.insert(0,str(root/'tests'))
from lib import Site,launch,wait_ready,Collector
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with Site(root) as site,sync_playwright() as pw:
 b=launch(pw);p=b.new_page(viewport={'width':1280,'height':800});c=Collector(p)
 p.goto(site.base+'?test=1&force3d=1&quality=high');wait_ready(p);p.click('#entry-card button:visible')
 def step(n=15):
  for _ in range(n):p.evaluate('__logan.step(.1)')
 step(70)
 p.click('#locations-btn');p.locator('#locations input').fill('Ghost Nation');p.locator('#locations .loc-row').first.click();step(25)
 poses={'arrival':p.evaluate('__logan.pose()')};p.screenshot(path=str(out/'arrival.png'))
 for name,tx,tz,d,dx,dz in [('N',-565.7,-311.4,8,0,-1),('E',-565.7,-311.4,8,1,0),('S',-565.7,-311.4,8,0,1),('W',-565.7,-311.4,8,-1,0),('far-S',-560,-330,25,0,1),('far-E',-560,-330,25,1,0),('inside',-560,-330,8,0,1)]:
  pose=dict(x=tx+dx*d,z=tz+dz*d,yaw=math.atan2(dx,dz),pitch=-.05);poses[name]=pose;p.evaluate('p=>__logan.setPose(p)',pose);step();p.screenshot(path=str(out/(name+'.png')))
 p.evaluate('p=>__logan.setPose(p)',poses['arrival']);step();p.keyboard.press('e');step();p.screenshot(path=str(out/'card.png'))
 (out/'result.json').write_text(json.dumps({'poses':poses,'errors':c.problems(),'state':p.evaluate('__logan.state()')},indent=2))
 b.close()
sys.path.insert(0,str(root/'tools'))
from tour import sheet
sheet(list(out.glob('*.png')),out/'contact.png')
print('done',out)
