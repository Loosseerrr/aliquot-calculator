export const volumeUnits = {L:1,mL:1e-3,'μL':1e-6,nL:1e-9,pL:1e-12,fL:1e-15};
export const massUnits = {kg:1e3,g:1,mg:1e-3,'μg':1e-6,ng:1e-9,pg:1e-12};
export const massConcentrations = Object.fromEntries(Object.entries(massUnits).flatMap(([m,mf])=>Object.entries(volumeUnits).map(([v,vf])=>[`${m}/${v}`,mf/vf])));
export const molarConcentrations = {M:1,mM:1e-3,'μM':1e-6,nM:1e-9,pM:1e-12,fM:1e-15};
export function positiveNumber(value,label){const text=String(value).trim();if(!/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text))throw new Error(`Enter a positive number for ${label}.`);const n=Number(text);if(!Number.isFinite(n)||n<=0)throw new Error(`${label} must be greater than zero and finite.`);return n;}
export function calculate({mode='mass',target='v1',values={},units={},factor,finalVolume,finalVolumeUnit='mL'}){
  let c1,c2,v1,v2;
  if(mode==='factor'){const df=positiveNumber(factor,'dilution factor');if(df<1)throw new Error('The dilution factor must be at least 1.');if(!volumeUnits[finalVolumeUnit])throw new Error('Select a valid volume unit.');v2=positiveNumber(finalVolume,'final solution volume')*volumeUnits[finalVolumeUnit];v1=v2/df;c1=df;c2=1;}
  else{const cu=mode==='molar'?molarConcentrations:massConcentrations;const factors={c1:cu[units.c1],c2:cu[units.c2],v1:volumeUnits[units.v1],v2:volumeUnits[units.v2]};const labels={c1:'stock concentration',c2:'final concentration',v1:'volume from stock',v2:'final solution volume'};if(!Object.hasOwn(labels,target))throw new Error('Choose a quantity to calculate.');const numbers={};for(const key of Object.keys(labels)){if(!factors[key])throw new Error('Select valid units.');if(key!==target)numbers[key]=positiveNumber(values[key],labels[key])*factors[key];}
    if(target==='c1')numbers.c1=numbers.c2*numbers.v2/numbers.v1;
    if(target==='c2')numbers.c2=numbers.c1*numbers.v1/numbers.v2;
    if(target==='v1')numbers.v1=numbers.c2*numbers.v2/numbers.c1;
    if(target==='v2')numbers.v2=numbers.c1*numbers.v1/numbers.c2;
    ({c1,c2,v1,v2}=numbers);
  }
  if([c1,c2,v1,v2].some(x=>!Number.isFinite(x)||x<=0))throw new Error('These values exceed the calculation range. Try less extreme numbers.');
  if(c2/c1>1+1e-10||v1/v2>1+1e-10)throw new Error('The final concentration cannot exceed the stock concentration. Dilution requires a final volume at least as large as the stock aliquot.');
  return {c1,c2,v1,v2,diluent:Math.max(0,v2-v1),factor:c1/c2};
}
export function formatNumber(n){if(n===0)return '0';if(Math.abs(n)<.001||Math.abs(n)>=1e7)return n.toExponential(4).replace(/\.?0+e/,'e');return new Intl.NumberFormat('en-US',{maximumSignificantDigits:6}).format(n);}
export function bestVolume(liters){if(liters===0)return {value:0,unit:'mL',text:'0 mL'};let unit='fL';for(const key of Object.keys(volumeUnits)){if(liters/volumeUnits[key]>=1-1e-10){unit=key;break;}}const value=liters/volumeUnits[unit];return {value,unit,text:`${formatNumber(value)} ${unit}`};}
