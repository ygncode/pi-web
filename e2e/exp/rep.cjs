const fs=require('fs');const out=process.env.PROF_OUT;
class R{constructor(){this.rows=[];}
onBegin(c,s){this.t0=Date.now();this.workers=c.workers;}
onTestEnd(t,r){const steps=[];const w=(ss,d,p)=>{for(const s of ss){const path=p+'/'+s.title.slice(0,110);steps.push([d,s.category,s.duration,path,s.location?s.location.file.split('/').pop()+':'+s.location.line:'']);if(d<4)w(s.steps,d+1,path);}};w(r.steps,0,'');
this.rows.push({f:t.location.file.split('/').pop(),l:t.location.line,p:t.parent.project().name,t:t.title,d:r.duration,s:r.status,retry:r.retry,exp:t.expectedStatus,start:r.startTime.getTime()-this.t0,w:r.parallelIndex,wi:r.workerIndex,err:(r.error||{}).message,steps});}
onEnd(r){fs.writeFileSync(out,JSON.stringify({wall:Date.now()-this.t0,workers:this.workers,status:r.status,rows:this.rows}));}}
module.exports=R;
