import {stairs} from './walk.js'
import {H} from './plan.js'
import assert from 'node:assert/strict'
let f=0,lower=null,x=.9,z=-4.5,h=0
function move(X,Z){
let n=stairs(X,Z,f,lower,x);assert(n)
let H2=n.floor*H+n.rise
assert(Math.abs(H2-h)<.11)
f=n.floor;h=H2;x=X;z=Z;lower=n.lower
}
let go=(X,Z)=>{let startX=x,startZ=z;for(let i=1;i<=50;i++)move(startX+(X-startX)*i/50,startZ+(Z-startZ)*i/50)}
for(let i=0;i<3;i++){go(.9,-4.76);go(.9,-8.8);go(2.3,-8.8);go(2.3,-4.81);assert.equal(f,i+1)}
for(let i=3;i>0;i--){go(2.3,-4.76);go(2.3,-8.8);go(.9,-8.8);go(.9,-4.81);assert.equal(f,i-1)}
assert(!stairs(2.3,-5.74,0,null,2.3))
assert(!stairs(.9,-5.74,3,null,.9))
console.log('All 6 stair transitions and both boundaries passed')
