"""End-to-end route check. Only the simulation clock is accelerated."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, subprocess
os.chdir(Path(__file__).resolve().parent.parent)
subprocess.run(['node','tools/build.mjs','--qa'],check=True)
with sync_playwright() as pw:
    channel=os.environ.get('BROWSER_CHANNEL','msedge' if os.name=='nt' else None)
    browser=pw.chromium.launch(channel=channel,args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1024,'height':648})
    errors=[]
    page.on('console',lambda m:errors.append(m.text[:300]) if m.type=='error' else None)
    page.on('pageerror',lambda msg:errors.append(str(msg)))
    page.goto((Path.cwd()/'checks/index.html').as_uri())
    run=page.evaluate
    page.wait_for_function('window.qa&&!qa.busy')
    run('qa.hold(true)')
    assert page.locator('#menu svg.object-icon').count()==5
    assert page.locator('#progress i').count()==4
    # Keyboard movement, save, retry, pause, camera freeze and resume
    page.keyboard.down('w')
    run('qa.run(.5)')
    page.keyboard.up('w')
    assert run('qa.s.y<80')
    page.keyboard.press('Escape')
    pos=run('[qa.s.y,qa.s.t,qa.s.cycle]')
    run('qa.run(1)')
    assert pos==run('[qa.s.y,qa.s.t,qa.s.cycle]')
    page.locator('[data-do=retry]').click()
    assert run('qa.s.y===85')
    page.keyboard.press('v')
    run('qa.run(1)')
    assert pos[2]==run('qa.s.cycle')
    page.keyboard.press('Escape')
    run("qa.run(.2)")
    page.keyboard.press('m')
    page.locator('[data-place="1"]').click()
    page.locator('[data-enter-place]').click()
    print('controls OK', flush=True)
    total=0
    seals=set()
    for ident in range(1,25):
        run('id=>{qa.jump(id);qa.paint(.1)}',ident)
        page.wait_for_function('qa.world.has(qa.s.p.id)',timeout=10000)
        run('qa.paint(.1)')
        seals.add(page.locator('#landmark').inner_html())
        result=run("""()=>{
          const {s,action,advance}=qa;
          function wait(seconds){for(let i=0;i<seconds*40;i++)advance(.025)}
          let count=0;
          while(s.goal&&count++<10){
            let c=s.goal.challenge,k=s.step;
            action('go');wait(9);
            if(s.p.id===1&&k===0){
              qa.paint(.1);
              if(document.querySelector('#act span').textContent!=='读信')throw Error('contextual action');
            }
            if(!s.ready)throw Error('route '+s.p.id+' step '+k+' '+s.x+','+s.y+','+s.z);
            if(typeof c==='string'&&!['beat','listen'].includes(c)){
              while(s.cycle>=.45)wait(.1);
              action('act');
              if(s.step!==k)throw Error('danger advanced');
              while(s.cycle<.56)wait(.05);
            }
            action('act');
            if(c==='beat'){
              wait(.3);action('act');wait(.94);action('act')
            }else if(c&&typeof c==='object'){
              if(s.p.id!==14){action('choose-'+(1-c.correct));if(s.step!==k)throw Error('wrong answer advanced')}
              action('choose-'+c.correct)
            }
            if(s.step!==k+1||qa.dialog!==(s.goal?'note':'end'))throw Error('action '+s.p.id+' step '+k+' '+c+' '+qa.dialog)
            action('close');wait(1.1)
          }
          if(!s.done[s.p.id]||count>9)throw Error('incomplete '+s.p.id);
          qa.paint(.1);
          return [s.p.id,s.p.name,count,s.total]
        }""")
        print(result,flush=True)
        assert result[-1]==ident
        total+=result[2]
        if ident==1:
            run("qa.action('ride-2');qa.run(19)")
            assert run("qa.s.p.id===2&&!qa.s.trip")
    assert run('qa.s.mainDone&&qa.s.total===24')
    assert len(seals)==24
    page.reload()
    page.wait_for_function('window.qa&&!qa.busy')
    assert run('qa.s.mainDone&&qa.s.total===24&&qa.s.p.id===24')
    run("qa.hold(true);qa.action('log')")
    assert page.locator('button.earned').count()==24
    page.locator('[data-do=lamps]').click()
    for n in range(1,7):
        page.locator('[data-do=seek-'+str(n)+']').click()
        run('qa.paint(.1)')
        page.wait_for_function('qa.world.has(qa.s.p.id)')
        run('qa.paint(.1)')
        page.keyboard.down('w')
        distance=run("""()=>{
          const {s,advance,paint}=qa,l=s.light;
          let dist=Infinity;
          for(let i=0;i<1000;i++){
             let dx=l.x-s.x,dy=l.y-s.y;
             dist=Math.hypot(dx,dy);
             if(dist<12)break;
             s.yaw=Math.atan2(dx,-dy);
             advance(.025)
          }
          paint(.3); return dist
        }""")
        page.keyboard.up('w')
        assert distance<16,(n,distance)
        page.keyboard.press('e')
        assert run('Object.keys(qa.s.star).length')==n
        if n<6:page.locator('[data-do=lamps]').click()
    page.locator('[data-do=night]').click()
    assert run('qa.s.night')
    assert not errors,errors
    print('PASSED',total,'objectives, 24 places, intercity walk, save/reload, journal and 6 beacons')
    browser.close()
