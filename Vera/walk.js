import {H} from './plan.js'
// The landing joins two flights. Keep the identity of the lower level until the visitor steps off.
export function stairs(x,z,f,lower,lastX){
if(z>=-5.61){
return {floor:lower==null?f:lower+(lastX>1.59?1:0),lower:null,rise:0}
}
if(x<.42||x>2.69||z< -9.18)return null
const right=x>1.59
if(lower==null)lower=f-(right?1:0)
if(lower<0||lower>2)return null
if(z> -8.33&&(Math.abs(x-1.59)<.137||right!==(lastX>1.59)))return null
const t=Math.min(1,Math.max(0,(-z-5.61)/2.62))
return {floor:f,lower,rise:(lower-f+(right?1-t*.5:t*.5))*H}
}
