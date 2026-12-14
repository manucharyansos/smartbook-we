const {chromium}=require('playwright'), fs=require('fs')
;(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']})
try{await Promise.all(['/', '/admin/businesses','/client/cabinet','/app/clients'].map(async path=>{
let p=await b.newPage({viewport:{width:1920,height:1080}}),role=path.startsWith('/admin')?'super_admin':path.startsWith('/client')?'client':'owner',u={id:1,role,audience:role==='client'?'client':'business',email_verified_at:'2026-10-01',is_onboarding_completed:true,name:'Test',business_id:1},calls=[]
await p.route('**/*',r=>{let a=new URL(r.request().url()),q=a.pathname;if(a.hostname==='local.test'){let file='dist'+(q.startsWith('/assets/')?q:'/index.html');if(fs.existsSync(file))return r.fulfill({path:file});return r.abort()}
if(r.request().resourceType()==='script')return r.abort();if(q.endsWith('/logout'))calls.push(q)
return r.fulfill({status:q.endsWith('/logout')?401:200,json:q.includes('/me')?{...u,user:u,data:{...u,admin:u}}:{data:[],features:{},meta:{total:0}},headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}})})
if(path!='/')await p.addInitScript(({u,role})=>{if(sessionStorage.getItem('seed'))return;sessionStorage.setItem('seed',1);if(role==='super_admin'){localStorage.admin_token='sample';localStorage.admin=JSON.stringify(u)}else localStorage.bb_auth=JSON.stringify({state:{token:'sample',user:u},version:0})},{u,role})
p.on('pageerror',e=>console.log(path,e.message.slice(0,70)))
await p.goto('https://local.test'+path);await p.waitForTimeout(1300)
if(path==='/'){for(let width of [1920,390]){await p.setViewportSize({width,height:900});await p.waitForTimeout(450);if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||!document.querySelector('.vizit-hero-grid')||document.querySelector('.vizit-hero-grid').offsetWidth>1241))throw Error('layout '+width);console.log(width,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('.vizit-hero-grid')?.offsetWidth,document.querySelector('#map>div')?.offsetWidth]))}}
else {let el=p.locator('button').filter({hasText:/Ելք|Դուրս գալ|Выйти|Log out|Sign out/i}).first();if(await el.count()){await el.click({timeout:3500});await p.waitForTimeout(600)}if(!calls.length||p.url()!=='https://local.test/')process.exitCode=1;console.log(path,p.url(),calls,(await p.locator('body').innerText()).slice(0,48))}
}).map(x=>x.catch(e=>{process.exitCode=1;console.log(e.message.slice(0,90))})))}finally{await b.close()}
})()
