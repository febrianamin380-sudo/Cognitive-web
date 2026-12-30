const {chromium}=require('playwright-core'),fs=require('fs');
const server=require('http').createServer((req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1);
 if(!/^[\w.-]+$/.test(file)||!fs.existsSync(file))return res.writeHead(404).end();
 res.setHeader('Content-Type',({'css':'text/css','js':'text/javascript','html':'text/html','png':'image/png','json':'application/json'})[file.split('.').pop()]||'text/plain');
 res.end(fs.readFileSync(file))
}).listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({channel:'msedge'});
 try{
 const p=await b.newPage({viewport:{width:375,height:810}});
 p.on('pageerror',console.error);
 await p.route('https://**/*',r=>r.fulfill({status:201,body:'[]'}));
 await p.clock.install();
 await p.goto('http://127.0.0.1:'+server.address().port);
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 await p.clock.fastForward(3000);
 const check=()=>p.evaluate(()=>[document.body.scrollWidth,document.querySelector('section:not(.hidden)').id]);
 console.log(await check());
 await p.evaluate(()=>{['Test','001',20,'Laki-laki',7,30000].forEach((v,i)=>loginForm.elements[i].value=v);loginForm.requestSubmit()});
  const creditCheck=async()=>{
 const issue=await p.evaluate(()=>{
 const foot=document.querySelector('.app-credit'),rect=foot.getBoundingClientRect();
 const btn=(testScreen.classList.contains('hidden')?startModuleBtn:nextBtn).getBoundingClientRect();
 return rect.top<btn.bottom || rect.bottom>innerHeight || document.body.scrollHeight>innerHeight || document.body.scrollWidth>innerWidth || [foot,document.querySelector('.watermark')].some(e=>getComputedStyle(e).pointerEvents!=='none') ? [rect.top,btn.bottom,rect.bottom,innerHeight,document.body.scrollHeight,innerWidth]:null;
 });
 if(issue)throw Error(JSON.stringify(issue));
 };
 for(let i=0;i<5;i++){
  const speakers=[];
 for(const delay of [300,3400,3400]){
    await p.clock.fastForward(delay);
    speakers.push(await p.evaluate(()=>hostPanel.dataset.speaker));
    for(const [width,height] of [[320,568],[375,810],[740,360]]){
      await p.setViewportSize({width,height});
      const fits=await p.evaluate(()=>document.body.scrollHeight<=innerHeight && document.body.scrollWidth<=innerWidth && motionCanvas.clientHeight>100 && startModuleBtn.disabled && document.querySelectorAll('.guide.speaking').length===1);
      await creditCheck();if(!fits)throw Error('Layout/timer '+i+' '+width);
    }
 }
 if(speakers.join()!=='0,1,2')throw Error('Speakers '+speakers);
 await p.setViewportSize({width:375,height:810});
 await p.clock.fastForward(23000);
 await p.evaluate(()=>startModuleBtn.click());
 console.log(await check());
  for(const [width,height] of [[320,568],[375,810],[740,360]]){
 await p.setViewportSize({width,height});await creditCheck();
 if(width===320)await p.screenshot({path:'credit'+i+'.png',animations:'disabled'});
 }
 await p.setViewportSize({width:375,height:810});
 if(i===4){await p.evaluate(()=>document.querySelector('.stress-card').click());break}
 for(let j=0;j<10;j++){
 if(!i)await p.clock.fastForward(5100);
 if(i===3 && !j){await p.waitForTimeout(600);const r=await p.locator(".workspace canvas").boundingBox();console.log(r);await p.mouse.move(r.x+r.width/12,r.y+r.height/2);await p.mouse.down();await p.mouse.move(r.x+r.width*605/660,r.y+r.height/2,{steps:20});await p.mouse.up();console.log(await p.evaluate(()=>state.scores[3].trials))}else if(i===3)await p.clock.fastForward(j<3?45100:30100);
 else await p.evaluate(i=>document.querySelector(['.memory-card','.stroop-btn','.race-btn'][i]).click(),i);
 await p.evaluate(()=>{if(nextBtn.disabled)throw Error('locked '+state.currentStage+' '+state.currentQuestion);nextBtn.click()})
 }
 }
 await p.evaluate(()=>nextBtn.click());
 console.log(await check(),await p.evaluate(()=>state.scores.map(s=>[s.trials.length,s.times[0]])));
 const download=p.waitForEvent('download',{timeout:3000});
 await p.evaluate(()=>document.querySelector('#download-pdf-btn').click());
 const data=fs.readFileSync(await (await download).path()).toString('latin1');
 console.log('credits',data.match(/Pembuat: Febriansyah Ruhul Amin/g)?.length);console.log('pages',data.match(/\/Type \/Page\b/g)?.length);
 await p.context().setOffline(true);await p.reload();console.log('offline',await check());
 }finally{await b.close();server.close()}
});


