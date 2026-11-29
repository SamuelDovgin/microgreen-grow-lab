(function(){'use strict';
const M=window.NutrientModel,$=id=>document.getElementById(id),ids=['water','mode','rate','step','ph','ec','stop'];
const fmt=(n,d=0)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const MAX_NITROGEN=200;
const evidence={
 ocean:'Former default: approximate OceanSolution N/K₂O comparison using an assumed density of 1.00 g/mL.',
 density:'0.90 g/L comparison trial: 90 mg/L N. Actual OceanSolution density remains unverified.',
 starter:'Conservative option: 50 mg/L added N, derived from the lower end of general microgreen guidance.',
 comparison:'Project comparison: 100 mg/L added N. Compare repeated trays before adopting it.',
 reference:'Historical label metric reference: 5 g per 4 L, above the general 50–100 mg/L N guidance.',
 trial:'Default coir trial: 150 mg/L added N. Yield at this rate still needs a paired tray comparison.',
 experimental:'Higher experimental trial: 200 mg/L added N. Compare with the default and record EC and crop response.',
 water:'Plain water selected for this stage, medium or comparison.'
};
let current;
function inputs(){return Object.fromEntries(ids.map(id=>[id,id==='stop'?$(id).checked:$(id).value]));}
function render(){
 const i=inputs(),p=M.plan(i);current={inputs:i,outputs:p};$('rate').disabled=i.mode!=='coir';$('download-mix').disabled=!p.valid;$('recipe').hidden=!p.valid;
 $('verdict').textContent=p.message;$('verdict').className='notice'+(!p.valid?' error':'');$('download-status').textContent='';
 const water=Number(i.water);if(Number.isFinite(water)&&water>=250&&water<=10000)$('water-slider').value=String(water);
 $('water-slider').disabled=water>10000;
 for(const n of [1000,2000,4000,10000])$('batch-'+n).setAttribute('aria-pressed',String(water===n));
 if(!p.valid){$('ocean-out').textContent='—';$('ocean-water').textContent='Fix the batch inputs before comparing quantities.';$('evidence-out').textContent='No usable recipe displayed.';$('match-table').hidden=true;$('ph-target-out').textContent='—';return;}
 $('water-out').textContent=fmt(p.water)+' g';$('litres-out').textContent='≈ '+fmt(p.litres,2)+' L water';$('powder-out').textContent=fmt(p.powder,2)+' g';
 $('scale-out').textContent=fmt(p.rounded,Number(i.step)===1?0:Number(i.step)===0.1?1:2)+' g on your selected scale';
 $('rounding-out').textContent=p.rate?'Exact dose before rounding: '+fmt(p.powder,3)+' g. Scale-rounding difference: '+fmt(p.error,1)+'%. Readability is not verified accuracy.':'No MaxiGro in this batch.';
 const waterPerGram=p.rate?1000/p.rate:0;
 $('ratio-out').textContent=p.rate?'1 g powder for '+(Number.isInteger(waterPerGram)?'every ':'about ')+fmt(waterPerGram)+' g water':'Water only · 0 g fertilizer';
 $('concentration-label').textContent='Approximate added nitrogen · '+fmt(p.nitrogen)+' mg/L N';$('concentration-marker').style.left=(p.nitrogen/MAX_NITROGEN*100)+'%';$('concentration-chart').setAttribute('aria-label','Selected added nitrogen: '+p.nitrogen+' mg/L, on a 0 to '+MAX_NITROGEN+' mg/L scale');
 $('strength-out').textContent=fmt(p.rate,2)+' g/L';$('nitrogen-out').textContent=fmt(p.nitrogen)+' mg/L N';$('mixture-out').textContent=fmt(p.mixture,2)+' g';
 $('ph-target-out').textContent=p.rate?fmt(p.phLow,1)+'–'+fmt(p.phHigh,1):'Water only';$('match-table').hidden=!p.comparison;
 if(p.comparison){const c=p.comparison;$('match-maxi-n').textContent=fmt(c.maxiN,1);$('match-maxi-k').textContent=fmt(c.maxiK2O,1);$('match-n-diff').textContent=(c.nDifferencePct>=0?'+':'')+fmt(c.nDifferencePct,1)+'%';$('match-k-diff').textContent=(c.kDifferencePct>=0?'+':'')+fmt(c.kDifferencePct,1)+'%';$('match-rate-label').textContent='MaxiGro '+fmt(p.rate,2)+' g/L';}
 $('evidence-out').textContent=evidence[p.rate?i.rate:'water'];
 $('ocean-out').textContent=p.oceanMl===null?'Water only':fmt(p.oceanMl,2)+' mL';$('ocean-water').textContent=p.oceanMl===null?'No nutrient-volume comparison applies to this water-only plan.':'OceanSolution for the same '+fmt(p.water)+' g water, at OTG’s rate.';
}
for(const id of ids)$(id).addEventListener(['mode','rate','step','stop'].includes(id)?'change':'input',render);
$('mix-form').addEventListener('submit',e=>e.preventDefault());
$('water-slider').addEventListener('input',()=>{$('water').value=$('water-slider').value;render();});
for(const n of [1000,2000,4000,10000])$('batch-'+n).addEventListener('click',()=>{$('water').value=n;render();});
$('reset-mix').addEventListener('click',()=>{Object.entries({water:M.DEFAULT_WATER_G,mode:'coir',rate:M.DEFAULT_RATE,step:'0.01',ph:'',ec:''}).forEach(([k,v])=>{$(k).value=v;});$('stop').checked=false;render();});
$('download-mix').addEventListener('click',()=>{if(!current.outputs.valid)return;const p=current.outputs,i=current.inputs;const content=['Grow Lab · MaxiGro mixing card',`Recipe evidence: ${evidence[p.rate?i.rate:'water']}`,`Water to weigh: ${p.water} g`,`Exact MaxiGro: ${p.powder.toFixed(3)} g`,`Scale-rounded MaxiGro: ${p.rounded} g (readability ${i.step} g; rounding difference ${p.error.toFixed(1)}%)`,`Rate: ${p.rate} g/L`,`Approximate added N: ${p.nitrogen} mg/L`,`Approximate added potash (K2O): ${p.potash} mg/L`,`Selected pH guidance: ${p.rate?p.phLow+'–'+p.phHigh:'water-only mode'}`,...(p.comparison?[`OceanSolution comparison assumes density ${p.comparison.density.toFixed(2)} g/mL (unverified).`,`Estimated OceanSolution: N ${p.comparison.oceanN.toFixed(3)} mg/L; K2O ${p.comparison.oceanK2O.toFixed(3)} mg/L.`,`Relative to that scenario: N ${p.comparison.nDifferencePct.toFixed(1)}%; K2O ${p.comparison.kDifferencePct.toFixed(1)}%.`,'These are partial nutrient matches, not equivalent chemistry, EC or crop outcomes.']:[]),`Stage/medium: ${i.mode}`,`Final pH: ${p.ph===null?'not measured':p.ph}`,`Final EC: ${p.ec===null?'not measured':p.ec+' mS/cm'}`,`Interpretation: ${p.message}`,'Dissolve fully. Batch size is not a per-tray watering dose.','Fresh water is approximated as 1 g/mL; final pH and EC are not predicted.','Research: https://samueldovgin.github.io/microgreen-grow-lab/nutrient-guide.html'].join('\n');const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='maxigro-mixing-card.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('download-status').textContent='Mixing card downloaded with the current weights and measurements.';});
window.NutrientApp={snapshot:()=>JSON.parse(JSON.stringify(current))};render();
})();
