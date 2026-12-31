// Door 11, the orchard of all seasons. B walks inside a round walled garden that morphs with the season; A stands outside at a brass crank with the almanac.
import{T}from'./kit.js';import{inside}from'./orchard/inside.js';import{outside}from'./orchard/outside.js';
export default{id:'orchard',env:role=>role==='A'?{bg:'#1c2c5c',fog:['#30467e',.016],exposure:1.02,hemi:['#9db8ff','#4a4468',.4],key:{c:'#ffdcae',i:62,p:[3,9,11],t:[0,1.2,0],angle:.62,pen:.8,d:40},rim:{c:'#7fa8ff',i:50,p:[-8,8,3],t:[0,1.5,0],angle:.7,d:40},pts:[{c:'#ffffff',i:5,d:9,p:[-.2,1.4,.9]},{c:'#ffb45a',i:3,d:6,p:[6.1,3.4,1.9]},{c:'#ffb45a',i:4,d:7,p:[-5,2.7,1.8]}]}
 :{bg:'#bfe4ff',fog:['#dcecff',.011],exposure:1,hemi:['#dcebff','#8a9a6a',.75],key:{c:'#fff0d8',i:420,p:[5,15,7],t:[0,1,0],angle:.72,pen:.6,d:60},rim:{c:'#bcd4ff',i:0,p:[0,-60,0],t:[0,-70,0],angle:.7},pts:[{c:'#9fd4ff',i:0,d:7,p:[0,4,2]}]},
 create:ctx=>ctx.role==='A'?outside(ctx):inside(ctx)};
