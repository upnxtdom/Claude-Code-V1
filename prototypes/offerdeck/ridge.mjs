// Ridgelight tokens from @augustasdesign + Citrine from his palette set
const T={glow:"#EEE9FF",lilac:"#C9BEFF",deep:"#6149DE",violet:"#A08CFF",ink:"#F2F2F3",
sub:"#A1A1A6",line:"#1D1D20",raised:"#19191C",surface:"#121214",void:"#08080A",
citrine:"#F6B93B",citrineHi:"#FFD37A",citrineDeep:"#7A4609"};
const h2r=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lin=c=>{c/=255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)};
const L=h=>{const[r,g,b]=h2r(h);return .2126*lin(r)+.7152*lin(g)+.0722*lin(b)};
const CR=(a,b)=>{const x=L(a),y=L(b);return((Math.max(x,y)+.05)/(Math.min(x,y)+.05))};
const p=(a,b,n)=>console.log(n.padEnd(34),CR(T[a],T[b]).toFixed(2));
console.log("--- on void #08080A ---");
["ink","sub","glow","lilac","violet","deep","citrine","citrineHi"].forEach(k=>p(k,"void",k));
console.log("--- on surface #121214 ---");
["ink","sub","violet","citrine"].forEach(k=>p(k,"surface",k));
console.log("--- on raised #19191C ---");
["ink","sub","violet","citrine"].forEach(k=>p(k,"raised",k));
console.log("--- action ink on citrine ---");
console.log("void on citrine".padEnd(34),CR(T.void,T.citrine).toFixed(2));
// sequential ramp: line -> deep -> violet -> lilac -> glow, OKLab L monotonic check
const sr=["#1D1D20","#241F3A","#2E2458","#3C2E86","#4E3BB4","#6149DE","#8068E8","#A08CFF","#C9BEFF"];
const f=c=>{c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)};
function oklabL(hex){const[R,G,B]=h2r(hex).map(f);
const l=Math.cbrt(.4122214708*R+.5363325363*G+.0514459929*B);
const m=Math.cbrt(.2119034982*R+.6806995451*G+.1073969566*B);
const s=Math.cbrt(.0883024619*R+.2817188376*G+.6299787005*B);
return .2104542553*l+.7936177850*m-.0040720468*s;}
console.log("--- seq ramp OKLab L ---");
let prev=-1,ok=true;
sr.forEach((c,i)=>{const v=oklabL(c);if(v<=prev)ok=false;prev=v;
console.log(`seq-${i*100}`.padEnd(10),c,v.toFixed(4),"vs void CR",CR(c,T.void).toFixed(2));});
console.log("monotonic:",ok?"PASS":"FAIL");
