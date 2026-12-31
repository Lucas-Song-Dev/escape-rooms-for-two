// Practice game: only the five quick steps of carnival-r3, with one-line stand-ins for what happens in between.
import full from './carnival-r3.mjs';
const Q=['gate','seesaw','organ','dice','padlock'];
const SKIP={seesaw:'(Some time later.) Righty is now carrying an iron CANNONBALL.',organ:'(Some time later.) Lefty now has a long iron ORGAN CRANK.',padlock:'(Some time later.) The Ringmaster has lost his false moustache, and with it his S. He has run away through a gate, and Lefty now has his KEY RING.'};
const short=(id,v)=>c=>(SKIP[id]?SKIP[id]+'\n':'')+v(c).replace(/^Beasts for the Midnight Carousel:.*\n/,'');
export default{...full,id:'carnival-quick',title:'The Midnight Carnival: five small acts',v2:undefined,collect:undefined,
 roles:{A:{name:'THE GREAT LEFTY',intro:'Midnight. A dead fairground switched itself on, you both went in for a look, and the big tent laced itself shut behind you. A tannoy crackles. "AT LAST! LEFTY AND RIGHTY! I am the RINGMASTER, I am forty feet tall, and nobody leaves until I say so!" Between you and the way out are five small acts. You are LEFTY. Your partner is RIGHTY.'},B:{name:'THE GREAT RIGHTY',intro:'Midnight. A dead fairground switched itself on, you both went in for a look, and the big tent laced itself shut behind you. A tannoy crackles. "AT LAST! LEFTY AND RIGHTY! I am the RINGMASTER, I am forty feet tall, and nobody leaves until I say so!" Between you and the way out are five small acts. You are RIGHTY. Your partner is LEFTY.'}},
 outro:'The gate swings open on cold air and ordinary stars. "Thame time tomorrow?" says a small voice.',
 stages:Q.map((id,i)=>{const p=full.stages.find(x=>x.id===id);return{...p,after:i?[Q[i-1]]:undefined,needs:undefined,gives:undefined,view:{A:short(id,p.view.A),B:short(id,p.view.B)}}})};
