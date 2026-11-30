const {chromium}=require('playwright');const U='http://localhost:8765/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:440,height:956},hasTouch:true,acceptDownloads:true});const p=await ctx.newPage();
p.on('console',m=>m.type()==='error'&&console.log('ERR',m.text()));p.on('pageerror',e=>console.log('PAGEERR',e.message));
const ok=(n,v)=>console.log(v?'PASS':'FAIL',n);
await p.goto(U);await p.waitForSelector('#g-pass:visible');
await p.fill('#g-pass','short');await p.fill('#g-pass2','short');await p.click('#g-go');ok('short rejected',(await p.textContent('#g-err')).includes('10'));
await p.fill('#g-pass','correct horse battery');await p.fill('#g-pass2','correct horse battery');await p.click('#g-go');await p.waitForSelector('#gate',{state:'hidden'});
await p.screenshot({path:'a-empty.png'});
for(const t of ['Buy vanilla pods','Call the printer','Renew passport'])  {await p.fill('#cap',t);await p.keyboard.press('Enter');}
await p.click('#new-proj');await p.fill('#s-title','Tiramisu');await p.click('#sheet .primary');
await p.click('#inbox button >> text=Buy vanilla pods');await p.fill('#s-notes','Madagascar\nor Tahitian');await p.fill('#s-due','2026-12-05');await p.check('#s-crit');await p.selectOption('#s-parent',{index:1});await p.click('#sheet .primary');
await p.waitForTimeout(700);
await p.reload();await p.waitForSelector('#gate',{state:'hidden'});
ok('persist inbox',await p.locator('#inbox button').count()===2);ok('persist project',(await p.textContent('#projects')).includes('1 open'));
await p.click('#projects button');await p.waitForTimeout(500);ok('canvas cards',await p.locator('.card').count()===2);ok('desc shown',(await p.locator('.card .d').allInnerTexts()).join('|').includes('Madagascar\nor Tahitian'));
await p.screenshot({path:'a-canvas.png'});
// archive task via hold
const c=await p.locator('.card',{hasText:'Buy vanilla'}).boundingBox();await p.mouse.move(c.x+20,c.y+10);await p.mouse.down();await p.waitForTimeout(650);await p.mouse.up();await p.waitForTimeout(300);
await p.click('#s-arch');await p.waitForTimeout(200);ok('archived off canvas',await p.locator('.card').count()===1);
await p.click('#open-search');await p.fill('#q','madagascar');await p.waitForTimeout(100);ok('search finds archived',await p.locator('#sr-body .row').count()===1);await p.screenshot({path:'a-search.png'});
await p.click('#sr-body .ghost');await p.waitForTimeout(200);await p.fill('#q','vanilla');await p.locator('#sr-body .row').first().click();await p.waitForTimeout(500);
ok('reveal on canvas',await p.evaluate(()=>document.getElementById('main').dataset.view)==='canvas' && await p.locator('.card.sel').count()===1);
// done via task list
await p.click('#back');await p.click('#open-list');await p.locator('.tick').first().click();await p.waitForTimeout(200);
await p.click('.tl-back >> nth=0');await p.click('#open-search');await p.click('[data-sf=done]');ok('done filter',await p.locator('#sr-body .row').count()===1);
// export
await p.click('#open-backup');await p.waitForTimeout(300);const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#b-export')]);const path=await dl.path();
const fs=require('fs');const txt=fs.readFileSync(path,'utf8');ok('backup is ciphertext',txt.includes('"tree-of-life"')&&!txt.includes('vanilla')&&!txt.includes('Tiramisu'));fs.copyFileSync(path,'backup.json');
// raw IDB contains no plaintext
const leak=await p.evaluate(async()=>{const v=await kvGet('vault');const s=new TextDecoder('latin1').decode(new Uint8Array(v.data));return s.includes('vanilla')||s.includes('Tiramisu');});ok('vault not plaintext',!leak);
const kx=await p.evaluate(async()=>{const k=await kvGet('key');return k.extractable;});ok('key non-extractable',kx===false);
// fresh device: restore from file
const ctx2=await b.newContext({viewport:{width:1194,height:834}});const q=await ctx2.newPage();q.on('pageerror',e=>console.log('PAGEERR2',e.message));
await q.goto(U);await q.waitForSelector('#g-pass:visible');
const [fc]=await Promise.all([q.waitForEvent('filechooser'),q.click('#g-restore')]);await fc.setFiles('backup.json');await q.waitForTimeout(300);
await q.fill('#g-pass','wrong passphrase!');await q.click('#g-go');await q.waitForTimeout(1500);ok('wrong pass rejected',(await q.textContent('#g-err')).includes('does not match'));
await q.fill('#g-pass','correct horse battery');await q.click('#g-go');await q.waitForSelector('#gate',{state:'hidden'});await q.waitForTimeout(600);
ok('restored on new device',(await q.textContent('#projects')).includes('Tiramisu')&&await q.locator('.card').count()===2);await q.screenshot({path:'a-ipad.png'});
await q.reload();await q.waitForSelector('#gate',{state:'hidden'});ok('restored persists',await q.locator('#inbox button').count()===2);
// offline
await p.waitForTimeout(500);await ctx.setOffline(true);let off=false;try{await p.reload();await p.waitForSelector('#gate',{state:'hidden',timeout:5000});off=await p.locator('#inbox button').count()===2;}catch(e){console.log(e.message.slice(0,100));}ok('works offline',off);
await b.close();})();
