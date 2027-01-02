(() => {
'use strict';
const byId=id=>document.getElementById(id);
const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const budget=byId('validate-budget');
if(budget){
  const result=byId('budget-result');
  function validate(){
    const fields=['allocation','committed','request'].map(id=>byId(id));
    const values=fields.map(el=>el.valueAsNumber);
    if(fields.some(el=>!el.validity.valid)||values.some(v=>!Number.isFinite(v)||v<0)||values[2]<=0){result.textContent='Enter valid amounts. New request must be greater than zero.';result.dataset.state='error';return;}
    const [allocated,committed,requested]=values,available=allocated-committed;
    const ok=available>=requested;
    result.dataset.state=ok?'success':'error';
    result.textContent=ok?'Approved in demo · remaining after request: '+number.format(available-requested):'Blocked in demo · shortfall: '+number.format(requested-available);
  }
  budget.addEventListener('click',validate);validate();
}
const advance=byId('advance-workflow');
if(advance){
 const reject=byId('reject-workflow'),reset=byId('reset-workflow'),result=byId('workflow-result'),steps=[...byId('workflow-steps').children];let state=0;
 function render(){steps.forEach((el,i)=>{el.removeAttribute('aria-current');el.removeAttribute('data-complete');if(state>=0&&i===state)el.setAttribute('aria-current','step');if(state>i)el.setAttribute('data-complete','');});
 advance.disabled=state===2||state===-1;reject.disabled=state!==1;advance.textContent=state===0?'Submit for review':state===1?'Approve request':'Workflow closed';
 result.textContent=['Draft · ready to submit','In review · decision required','Approved · workflow completed'][state]||'Rejected · reset to try again';
 result.dataset.state=state===2?'success':state===-1?'error':'pending';}
 advance.addEventListener('click',()=>{if(state>=0&&state<2)state++;render();});reject.addEventListener('click',()=>{if(state===1)state=-1;render();});reset.addEventListener('click',()=>{state=0;render();});render();
}
const run=byId('run-api');
if(run){run.addEventListener('click',()=>{
 const output=byId('api-output');let response;
 try{const data=JSON.parse(byId('api-payload').value);if(!data||typeof data!=='object'||Array.isArray(data)||typeof data.reference!=='string'||!data.reference.trim()||typeof data.quantity!=='number'||!Number.isFinite(data.quantity)||data.quantity<=0){response={status:422,error:'A non-empty reference and positive numeric quantity are required.'};}else{response={status:200,message:'Sample payload accepted',reference:data.reference,quantity:data.quantity};}}catch(e){response={status:400,error:'Invalid JSON'};}
 output.textContent=JSON.stringify(response,null,2);
});}
const analytics=byId('analytics-filter');
if(analytics){const groups={finance:[42,58,53,66,61,75],operations:[25,31,44,38,55,62]},months=['Jan','Feb','Mar','Apr','May','Jun'];function render(){const data=analytics.value==='all'?groups.finance.map((v,i)=>v+groups.operations[i]):groups[analytics.value];if(!data)return;const chart=byId('analytics-chart');chart.replaceChildren();data.forEach((v,i)=>{const row=document.createElement('div');row.className='demo-bar';const month=document.createElement('span');month.textContent=months[i];const track=document.createElement('div');track.className='bar-track';const fill=document.createElement('div');fill.className='bar-fill';fill.style.width=(v/150*100)+'%';track.append(fill);const val=document.createElement('span');val.textContent=v;row.append(month,track,val);chart.append(row);});byId('analytics-total').textContent='Total sample transactions: '+data.reduce((a,b)=>a+b,0);}analytics.addEventListener('change',render);render();}
const studies=[...document.querySelectorAll('[data-study]')];if(studies.length){const project=new URLSearchParams(location.search).get('project');const selected=studies.find(e=>e.dataset.study===project);if(selected){studies.forEach(e=>e.hidden=e!==selected);document.title=selected.querySelector('h1').textContent+' | Ahmad Zubair Amini';document.querySelectorAll('.study-picker a').forEach(a=>{if(new URL(a.href).searchParams.get('project')===project)a.setAttribute('aria-current','page');});}}
byId('print-cv')?.addEventListener('click',()=>window.print());
})();
