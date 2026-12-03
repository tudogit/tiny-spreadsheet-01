import*as fs from'fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const[V,U,R,A,D,Q,C]=['#VALUE!','#NUM!','#REF!','#N/A','#DIV/0!','#NAME?','#CIRC!'].map(e=>({e}));
const isE=v=>!!v?.e,tn=v=>typeof v=='number',ts=v=>typeof v=='string',tb=v=>typeof v=='boolean';
const mn=Math.min,mx=Math.max,sg=Math.sign;
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
const at=s=>[s.charCodeAt()-64,+s.slice(1)];
function pa(src){
const ts=[...src.matchAll(TOK)];let i=0;
const op=v=>ts[i]?.[5]==v;
const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,nx()];return a;};
const prim=()=>{const[,a,b,c,d]=ts[i++];
if(a||b)return['l',a?+a:b.slice(1,-1).replaceAll('""','"')];
if(c){const[p,q=p]=c.replaceAll('$','').split(':').map(at);return['g',{c1:mn(p[0],q[0]),r1:mn(p[1],q[1]),c2:mx(p[0],q[0]),r2:mx(p[1],q[1])},p===q];}
if(d){const w=d.toUpperCase(),args=[];if(!op('('))return w=='TRUE'||w=='FALSE'?['l',w=='TRUE']:['x'];
for(i++;!op(')');op(',')&&i++)args.push(cmp());i++;return['f',w,args];}
const e=cmp();return i++,e;};
const un=()=>'-+'.includes(ts[i]?.[5])?['n',ts[i++][5],un()]:prim();
const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a;};
const cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),['=','<>','<','>','<=','>=']);
return cmp();}
const NUMRE=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function wb(text){
const cs=new Map,z=[];
for(const line of text.split`\n`)if(line){
const[ref,s]=line.split`\t`,[c,r]=at(ref),x={c,r,ref};
if(s[0]=='='){x.ast=pa(s.slice(1));z.push(x);}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'||s=='FALSE'?s=='TRUE':/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cs.set(r*32+c,x);}
for(const f of z){
const out=new Set,st=[f.ast];
while(st.length){const[k,a,b,c]=st.pop();
if(k=='g'){if(b){const g=cs.get(a.r1*32+a.c1);g?.ast&&out.add(g);}
else{const{c1,r1,c2,r2}=a;for(const g of z)if(g.c>=c1&&g.c<=c2&&g.r>=r1&&g.r<=r2)out.add(g);}}
else if(k=='b')st.push(b,c);
else if(k=='n'||k=='p')st.push(k=='n'?b:a);
else if(k=='f')st.push(...b);}
f.dp=out;}
for(const f of z){
const st=[...f.dp];
while(st.length){const w=st.pop();if(w==f){f.ci=1;break;}if(w._s==f)continue;w._s=f;st.push(...w.dp);}}
const get=(c,r)=>{const x=cs.get(r*32+c);if(!x?.ast)return x?x.v:null;if(x.ci)return C;if(x.v===undefined)x.v=ev(x.ast)??0;return x.v;};
const fn=x=>isFinite(x)?x:U;
const tN=v=>{if(tn(v)||isE(v))return v;if(v==null)return 0;if(tb(v))return+v;const m=NUMRE.exec(v);return m?+m[1]/(m[2]?100:1):V;};
const tT=v=>ts(v)?v:v==null?'':isE(v)?v:tb(v)?v?'TRUE':'FALSE':+v.toPrecision(15)+'';
const tB=v=>tb(v)||isE(v)?v:v==null?false:tn(v)?v!==0:({TRUE:true,FALSE:false})[v.toUpperCase()]??V;
const bl=(x,y)=>x==null?tn(y)?0:ts(y)?'':false:x;
const rk=v=>tn(v)?0:ts(v)?1:2;
const ord=(a,b)=>{a=bl(a,b);b=bl(b,a);const d=rk(a)-rk(b);if(d)return sg(d);ts(a)&&(a=a.toLowerCase(),b=b.toLowerCase());return sg(a<b?-1:a>b);};
const rq=n=>n[0]=='g'?n[1]:null;
const all=({c1,r1,c2,r2})=>{const o=[];for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++)o.push(get(c,r));return o;};
const gv=a=>ev(a)??A;
const lk=(v,list,t)=>{let f=-1;for(let k=0;k<list.length;k++){const x=list[k];if(x==null||isE(x)||rk(x)!=rk(v))continue;const o=ord(x,v);if(t==0?!o:t==1?o<=0:o>=0){if(!t)return k;f=k;}else if(t)break;}return f;};
const wn=a=>{const v=tN(ev(a));return isE(v)?v:Math.trunc(v);};
const ct=(a,lo,hi)=>a.length>=lo&&a.length<=hi;
const agg=(a,f)=>{const o=[];for(const x of a){const q=rq(x);if(q){for(const v of all(q)){if(isE(v))return v;tn(v)&&o.push(v);}}else{const v=tN(ev(x));if(isE(v))return v;o.push(v);}}return f(o);};
const sd=(a,left)=>{if(!ct(a,1,2))return V;const t=tT(ev(a[0]));if(isE(t))return t;const n=a[1]?wn(a[1]):1;if(isE(n))return n;if(n<0)return V;return left?t.slice(0,n):n?t.slice(-n):'';};
const pt=(a,k)=>{if(!ct(a,1,1))return V;const n=wn(a[0]);if(isE(n))return n;if(n<61||n>2958465)return U;return parseInt(new Date((n-25569)*864e5).toJSON()?.split('-')[k]);};
const F={
SUM:a=>agg(a,x=>fn(x.reduce((s,y)=>s+y,0))),
AVERAGE:a=>agg(a,x=>!x.length?D:fn(x.reduce((s,y)=>s+y,0)/x.length)),
MIN:a=>agg(a,x=>x.length?x.reduce((s,y)=>y<s?y:s):0),
MAX:a=>agg(a,x=>x.length?x.reduce((s,y)=>y>s?y:s):0),
COUNT:a=>{let n=0;for(const x of a){const q=rq(x);if(q){for(const v of all(q))tn(v)&&n++;continue;}const v=ev(x);if(tn(v)||tb(v)||(ts(v)&&NUMRE.test(v)))n++;}return n;},
IF:a=>{if(!ct(a,2,3))return V;const c=tB(ev(a[0]));return isE(c)?c:c?ev(a[1]):a[2]?ev(a[2]):false;},
VLOOKUP:a=>{if(!ct(a,3,4))return V;const v=gv(a[0]);if(isE(v))return v;const q=rq(a[1]);if(!q)return V;const col=wn(a[2]);if(isE(col))return col;const ap=a[3]?tB(ev(a[3])):true;if(isE(ap))return ap;if(col<1)return V;if(col>q.c2-q.c1+1)return R;const k=lk(v,all({...q,c2:q.c1}),ap?1:0);return k<0?A:get(q.c1+col-1,q.r1+k);},
INDEX:a=>{if(!ct(a,2,3))return V;const q=rq(a[0]);if(!q)return V;let r=wn(a[1]);if(isE(r))return r;let c=1;if(a[2]){c=wn(a[2]);if(isE(c))return c;}else if(q.r1==q.r2&&q.c2>q.c1){c=r;r=1;}if(r<1||c<1)return V;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return R;return get(q.c1+c-1,q.r1+r-1);},
MATCH:a=>{if(!ct(a,2,3))return V;const v=gv(a[0]);if(isE(v))return v;const q=rq(a[1]);if(!q)return V;let t=1;if(a[2]){t=wn(a[2]);if(isE(t))return t;t=sg(t);}if(q.r1!=q.r2&&q.c1!=q.c2)return A;const k=lk(v,all(q),t);return k<0?A:k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=rq(x);for(const v of q?all(q):[ev(x)]){const t=tT(v);if(isE(t))return t;s+=t;}}return s;},
LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
LEN:a=>{if(!ct(a,1,1))return V;const t=tT(ev(a[0]));return isE(t)?t:t.length;},
DATE:a=>{if(!ct(a,3,3))return V;const p=a.map(wn),e=p.find(isE);if(e)return e;const[y,m,d]=p;if(y<1900||y>9999)return U;if(!(m*0==0)||d!=d)return NaN;const s=Date.UTC(y,m-1,d)/864e5+25569;return s>60&&s<2958466?s:U;},
YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)};
function ev(n){
const[k,a,b,c]=n;
if(k=='l'||k=='x')return k=='l'?a:Q;
if(k=='g')return b?get(a.c1,a.r1):V;
if(k=='n'||k=='p'){if(k=='n'&&a=='+')return ev(b);const x=tN(ev(k=='n'?b:a));return isE(x)?x:k=='p'?x/100:x==0?0:-x;}
if(k=='f')return a in F?F[a](b):Q;
const x=ev(b),y=ev(c);
if(a=='&'){const s=tT(x);if(isE(s))return s;const t=tT(y);return isE(t)?t:s+t;}
if('+-*/^'.includes(a)){const u=tN(x);if(isE(u))return u;const w=tN(y);if(isE(w))return w;if(a=='/')return w==0?D:fn(u/w);if(a=='^'){if(u==0&&w==0)return U;if(u==0&&w<0)return D;const p=u**w;return p!=p?U:fn(p);}return fn(a=='+'?u+w:a=='-'?u-w:u*w);}
if(isE(x))return x;if(isE(y))return y;
const o=ord(x,y);return a=='='?!o:a=='<>'?!!o:a=='<'?o<0:a=='>'?o>0:a=='<='?o<=0:o>=0;}
const fm=v=>isE(v)?v.e:tb(v)?v?'TRUE':'FALSE':ts(v)?JSON.stringify(v):''+(v+0);
return z.map(x=>x.ref+'\t'+fm(get(x.c,x.r))+'\n').join('');}
for(const id of fs.readdirSync(I)){
fs.mkdirSync(O+'/'+id,{recursive:true});
fs.writeFileSync(O+'/'+id+'/values.txt',wb(''+fs.readFileSync(I+'/'+id+'/workbook.txt')));}
