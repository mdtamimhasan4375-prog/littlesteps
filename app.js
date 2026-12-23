/* LittleSteps Preschool shared logic: theme, accounts (salted SHA-256 hash only), data, helpers */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem('ls_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem('ls_'+k,JSON.stringify(v))}};
const taka=n=>'৳'+Number(n).toLocaleString('en-IN');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3400)}
function applyTheme(){document.documentElement.dataset.theme=store.get('theme','light')}
applyTheme();
function toggleTheme(){store.set('theme',store.get('theme','light')==='dark'?'light':'dark');applyTheme();toast(store.get('theme')==='dark'?'Dark theme on':'Light theme on')}
async function hashPw(pw,salt){const data=new TextEncoder().encode(salt+'::'+pw);const buf=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}
const users=()=>store.get('users',[]), session=()=>store.get('session',null);
function currentUser(){const s=session();return s?users().find(u=>u.email===s)||null:null}
function requireLogin(){if(!currentUser()){toast('Please log in first');setTimeout(()=>location.href='login.html',700);return false}return true}
function logout(){store.set('session',null);toast('Logged out. See you soon!');setTimeout(()=>location.href='index.html',600)}
function openModal(html){closeModal();const bg=document.createElement('div');bg.className='modal-bg';bg.id='modal-bg';bg.innerHTML=`<div class="modal" role="dialog" aria-modal="true">${html}</div>`;bg.addEventListener('click',e=>{if(e.target===bg)closeModal()});document.body.appendChild(bg)}
function closeModal(){const m=$('#modal-bg');if(m)m.remove()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
const refCode=p=>p+'-'+Math.random().toString(36).slice(2,7).toUpperCase();
const validEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const validPhone=p=>/^(\+?880|0)1[3-9]\d{8}$/.test(p.replace(/[\s-]/g,''));

const PROGRAMS=[
{id:'toddler',name:'Toddler Playgroup',cat:'Early Years',age:'2–3 years',ageMin:2,ageMax:3,time:'9:00 AM – 11:30 AM',days:'Sun–Thu',ratio:'1:6',fee:6500,admission:10000,img:'images/toddler.jpg',rating:4.9,seats:4,desc:'A gentle first step away from home — sensory play, songs, water and sand, and lots of cuddles from two dedicated teachers per room.',schedule:[['9:00','Welcome songs & free play'],['9:40','Sensory stations: sand, water, dough'],['10:20','Snack & story time'],['10:50','Garden play & bubbles'],['11:20','Goodbye circle']],includes:['Two teachers + one carer per room','Daily photo update for parents','All play materials & art supplies','Nap corner for tired toddlers']},
{id:'nursery',name:'Nursery',cat:'Early Years',age:'3–4 years',ageMin:3,ageMax:4,time:'8:30 AM – 12:00 PM',days:'Sun–Thu',ratio:'1:8',fee:7000,admission:10000,img:'images/blocks.jpg',rating:4.9,seats:6,desc:'Phonics games, number songs, messy art and first friendships. Nursery builds the language and independence children need for Pre-KG.',schedule:[['8:30','Morning circle & calendar'],['9:00','Phonics through play'],['9:45','Art & messy play'],['10:30','Snack & outdoor play'],['11:15','Numbers, puzzles & story']],includes:['Jolly Phonics starter programme','Weekly art portfolio sent home','Garden & soft-play access','Termly parent-teacher meeting']},
{id:'prekg',name:'Pre-Kindergarten',cat:'Kindergarten',age:'4–5 years',ageMin:4,ageMax:5,time:'8:30 AM – 12:30 PM',days:'Sun–Thu',ratio:'1:10',fee:7500,admission:10000,img:'images/drawing.jpg',rating:4.8,seats:5,desc:'Reading readiness, early writing, maths with real objects and a big focus on confidence, sharing and speaking in full sentences.',schedule:[['8:30','Morning circle & news sharing'],['9:00','Phonics & early reading'],['9:50','Maths with manipulatives'],['10:40','Snack & playground'],['11:20','Writing, art & Bangla rhymes']],includes:['Reading book to take home weekly','Handwriting readiness programme','Swimming-readiness water play (summer)','Progress report every term']},
{id:'kg',name:'Kindergarten',cat:'Kindergarten',age:'5–6 years',ageMin:5,ageMax:6,time:'8:30 AM – 1:00 PM',days:'Sun–Thu',ratio:'1:10',fee:8000,admission:10000,img:'images/hands.jpg',rating:5.0,seats:3,desc:'Our school-readiness year: fluent phonics, sentence writing, number bonds to 20, science discovery and a graduation ceremony families love.',schedule:[['8:30','Morning meeting & targets'],['9:00','English reading & writing'],['10:00','Maths & problem solving'],['10:50','Snack & outdoor games'],['11:30','Science, Bangla & creative time']],includes:['School-readiness assessment each term','Graduation ceremony & yearbook','Library card & weekly book bag','Interview practice for primary schools']},
{id:'montessori',name:'Montessori Morning',cat:'Montessori',age:'3–6 years',ageMin:3,ageMax:6,time:'8:00 AM – 12:00 PM',days:'Sun–Thu',ratio:'1:8',fee:9000,admission:12000,img:'images/classroom.jpg',rating:4.9,seats:4,desc:'A calm, mixed-age Montessori classroom with certified guides, real wooden materials and long uninterrupted work cycles children choose themselves.',schedule:[['8:00','Arrival & practical life work'],['8:45','Montessori work cycle'],['10:15','Snack prepared by children'],['10:45','Garden & nature study'],['11:30','Story, songs & reflection']],includes:['Certified Montessori guides','Full set of Montessori materials','Mixed-age peer learning','Detailed observation notes for parents']},
{id:'afterschool',name:'After-School Care',cat:'Care & Clubs',age:'3–7 years',ageMin:3,ageMax:7,time:'1:00 PM – 6:00 PM',days:'Sun–Thu',ratio:'1:8',fee:4500,admission:3000,img:'images/story.jpg',rating:4.8,seats:9,desc:'Safe, happy afternoons for working parents — homework help, a hot snack, supervised play and a quiet corner for reading or rest.',schedule:[['1:00','Arrival & hot snack'],['1:45','Homework help'],['2:45','Free play & garden'],['4:00','Art, games & story'],['5:15','Quiet reading until pickup']],includes:['Homework supervision','Hot afternoon snack','Pickup until 6:00 PM','Daily note in the parent portal']},
{id:'weekend',name:'Weekend Art & Music Club',cat:'Care & Clubs',age:'3–7 years',ageMin:3,ageMax:7,time:'10:00 AM – 12:30 PM',days:'Fri–Sat',ratio:'1:10',fee:3500,admission:2000,img:'images/music.jpg',rating:4.9,seats:11,desc:'Saturday-morning creativity: painting, clay, rhythm instruments, choir songs and a mini exhibition for parents at the end of every term.',schedule:[['10:00','Warm-up songs & rhythm'],['10:40','Art project of the week'],['11:30','Snack break'],['11:50','Music & movement'],['12:15','Show-and-tell circle']],includes:['All art materials included','Term-end mini exhibition','Take-home artwork folder','Sibling discount available']},
{id:'summer',name:'Summer Camp',cat:'Care & Clubs',age:'3–7 years',ageMin:3,ageMax:7,time:'9:00 AM – 1:00 PM',days:'4-week camp',ratio:'1:8',fee:12000,admission:0,img:'images/outdoor.jpg',rating:4.9,seats:14,desc:'Four weeks of water play, nature hunts, cooking, sports and crafts in our shaded garden — the happiest way to spend the summer break.',schedule:[['9:00','Camp songs & team games'],['9:45','Water play & garden science'],['10:45','Snack & cooking fun'],['11:30','Sports, crafts & treasure hunts'],['12:40','Reflection circle']],includes:['Camp T-shirt & cap','Daily snack & fruit','Friday family showcase','All activity materials']},
];
const TEACHERS=[
{id:'ayesha',name:'Ayesha Siddiqua',cls:'Kindergarten',qual:'M.Ed (Early Childhood), Dhaka University',years:12,rating:5.0,img:'images/teacher.jpg',bio:'Our head of Kindergarten and the teacher parents ask for by name. Ayesha turns phonics into games and knows exactly how to get shy children talking.'},
{id:'farhana',name:'Farhana Islam',cls:'Nursery',qual:'B.Ed (Hons), Montessori Diploma',years:9,rating:4.9,img:'images/hero.jpg',bio:'Farhana leads Nursery with songs for everything — tidy-up songs, hand-washing songs, even a lining-up song. Her classroom runs on joy and routine.'},
{id:'nusrat',name:'Nusrat Jahan',cls:'Toddler Playgroup',qual:'Diploma in Child Care & Development',years:7,rating:4.9,img:'images/toddler.jpg',bio:'The calmest pair of hands in Uttara. Nusrat specialises in first separations and sends parents a photo update before the morning is half over.'},
{id:'sharmin',name:'Sharmin Akter',cls:'Pre-Kindergarten',qual:'B.A. English, PGCE (Early Years)',years:10,rating:4.8,img:'images/drawing.jpg',bio:'Sharmin builds reading readiness through stories, rhymes and a classroom library children are allowed to get gloriously messy with.'},
{id:'tanvir',name:'Tanvir Ahmed',cls:'After-School Care',qual:'B.Sc Physical Education',years:6,rating:4.8,img:'images/blocks.jpg',bio:'Our after-school lead and garden-games champion. Tanvir runs homework help like a team sport — focused, fair and finished on time.'},
{id:'priya',name:'Priya Das',cls:'Montessori Morning',qual:'AMI Montessori Diploma (3–6)',years:11,rating:5.0,img:'images/classroom.jpg',bio:'AMI-certified Montessori guide who believes children rise to real responsibility. In her room, three-year-olds pour their own water and clear their own plates.'},
{id:'rumana',name:'Rumana Chowdhury',cls:'Weekend Art & Music Club',qual:'B.F.A, Dhaka University',years:8,rating:4.9,img:'images/music.jpg',bio:'Artist and choir leader behind our weekend club. Rumana ends every term with a mini exhibition where every child is a featured artist.'},
{id:'sabrina',name:'Sabrina Rahman',cls:'Summer Camp',qual:'B.Ed, First Aid & Lifeguard Certified',years:7,rating:4.9,img:'images/outdoor.jpg',bio:'Camp director and water-play safety lead. Sabrina plans summers full of treasure hunts, cooking and garden science — and immaculate safety checks.'},
];
const GALLERY=[
['images/hero.jpg','Classroom','High-fives at the activity table'],
['images/reading.jpg','Reading','Book corner with friends'],
['images/drawing.jpg','Art & Play','Drawing and colouring time'],
['images/hands.jpg','Classroom','Hands up for morning circle'],
['images/outdoor.jpg','Outdoors','Story picnic in the garden'],
['images/blocks.jpg','Art & Play','Building big ideas together'],
['images/story.jpg','Reading','Cosy reading on the sofa'],
['images/music.jpg','Music','Singing around the piano'],
['images/classroom.jpg','Classroom','Focused work at our tables'],
['images/pencil.jpg','Art & Play','First pencil grip practice'],
['images/toddler.jpg','Classroom','Toddler sensory play'],
['images/teacher.jpg','Classroom','Learning with our teachers'],
];
const NOTICES=[
['Admissions open for January 2027 term','Applications for Toddler Playgroup to Kindergarten are now open. Sibling priority closes 15 November.'],
['Open house — Saturday 10:00 AM','Tour the classrooms, meet our teachers and let your child try the garden. Book your slot on the Tour page.'],
['Winter concert rehearsals','Kindergarten and Pre-KG rehearsals run every Tuesday and Thursday after snack. Costume notes are in the parent portal.'],
['Fee reminder','Term fees are due by the 10th. Pay online by bKash, Nagad or card from the Tuition page and keep your receipt.'],
];
function nextDays(n){const out=[];const d=new Date();for(let i=1;i<=n;i++){const x=new Date(d);x.setDate(d.getDate()+i);out.push(x)}return out}
const fmtDay=d=>d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
const isoDay=d=>{const x=new Date(d.getTime()-d.getTimezoneOffset()*60000);return x.toISOString().slice(0,10)};
function slotTaken(key,date,time,collection){let h=0;const s=key+date+time;for(const c of s)h=(h*31+c.charCodeAt(0))%997;const mine=store.get(collection,[]).some(b=>(b.teacherId===key||b.key===key)&&b.date===date&&b.time===time&&b.status!=='Cancelled');return mine||h%4===0}
const favs=()=>store.get('favs',[]);
function toggleFav(id,btn){let f=favs();if(f.includes(id)){f=f.filter(x=>x!==id);toast('Removed from favourites')}else{f.push(id);toast('Saved to favourites ♥')}store.set('favs',f);if(btn){btn.classList.toggle('on',f.includes(id));btn.textContent=f.includes(id)?'♥':'♡'}}
function programCard(p){const f=favs().includes(p.id);return `<article class="card"><img class="ph" src="${p.img}" alt="${esc(p.name)} at LittleSteps Preschool"><div class="body">
<div class="row" style="justify-content:space-between"><div class="chips"><span class="chip">${p.cat}</span><span class="chip">Ages ${p.age}</span></div><button class="fav ${f?'on':''}" aria-label="Save ${esc(p.name)} to favourites" onclick="toggleFav('${p.id}',this)">${f?'♥':'♡'}</button></div>
<h3>${p.name}</h3><p>${p.desc}</p>
<p class="muted" style="font-size:.88rem">🕘 ${p.time} · ${p.days}<br>👩‍🏫 Ratio ${p.ratio} · ★ ${p.rating} · ${p.seats} seats left</p>
<div class="row" style="justify-content:space-between;margin-top:auto"><span class="price">${taka(p.fee)}<small> /month</small></span></div>
<div class="row"><button class="btn small ghost" onclick="programModal('${p.id}')">Details</button><a class="btn small" href="admissions.html?program=${p.id}">Apply now</a></div>
</div></article>`}
function programModal(id){const p=PROGRAMS.find(x=>x.id===id);if(!p)return;openModal(`<button class="x" onclick="closeModal()" aria-label="Close">×</button>
<img src="${p.img}" alt="${esc(p.name)}" style="border-radius:18px;height:220px;width:100%;object-fit:cover">
<h2>${p.name}</h2><div class="chips"><span class="chip">${p.cat}</span><span class="chip">Ages ${p.age}</span><span class="chip">${p.time}</span><span class="chip">Ratio ${p.ratio}</span><span class="chip">★ ${p.rating}</span></div>
<p class="muted">${p.desc}</p><h3>A typical day</h3>
<ul>${p.schedule.map(s=>`<li><b>${s[0]}</b> — ${s[1]}</li>`).join('')}</ul>
<h3>What's included</h3><ul>${p.includes.map(s=>`<li>${s}</li>`).join('')}</ul>
<p class="muted">Admission fee ${p.admission?taka(p.admission)+' one-time':'included in camp fee'}. ${p.seats} seats left for the next term.</p>
<div class="row" style="justify-content:space-between"><span class="price">${taka(p.fee)}<small> /month</small></span><a class="btn" href="admissions.html?program=${p.id}">Apply for ${p.name}</a></div>`)}
function teacherCard(t){return `<article class="card"><img class="ph" src="${t.img}" alt="Teacher ${esc(t.name)} with her class"><div class="body">
<div class="chips"><span class="chip">${t.cls}</span><span class="chip">${t.years} yrs teaching</span></div>
<h3>${t.name}</h3><p>${t.bio}</p>
<p class="muted" style="font-size:.88rem">🎓 ${t.qual}<br>★ ${t.rating} parent rating</p>
<div class="row" style="margin-top:auto"><button class="btn small sky" onclick="meetingModal('${t.id}')">Book a meeting</button></div>
</div></article>`}
const MEET_TIMES=['9:00 AM','10:00 AM','11:00 AM','12:30 PM','2:00 PM','3:30 PM'];
let meetSel={};
function meetingModal(id){const t=TEACHERS.find(x=>x.id===id);if(!t)return;meetSel={teacher:id,date:'',time:''};
const days=nextDays(7);
openModal(`<button class="x" onclick="closeModal()" aria-label="Close">×</button>
<h2>Meet ${t.name}</h2><p class="muted">${t.cls} · ${t.qual}. Pick a day and time for a 20-minute parent meeting at school or by phone.</p>
<label>Choose a day</label><div class="slots" id="meet-days">${days.map(d=>`<button type="button" class="slot daybtn" data-date="${isoDay(d)}" onclick="pickMeetDay(this,'${isoDay(d)}')">${fmtDay(d)}</button>`).join('')}</div>
<label>Choose a time</label><div class="slots" id="meet-times"><span class="muted">Pick a day first to see open times.</span></div>
<p class="err" id="meet-err"></p>
<button class="btn" style="width:100%" onclick="confirmMeeting()">Confirm meeting</button>`)}
function pickMeetDay(btn,date){meetSel.date=date;meetSel.time='';$$('#meet-days .daybtn').forEach(b=>b.classList.toggle('sel',b===btn));
$('#meet-times').innerHTML=MEET_TIMES.map(tm=>{const taken=slotTaken(meetSel.teacher,date,tm,'meetings');return `<button type="button" class="slot" ${taken?'disabled':''} onclick="pickMeetTime(this,'${tm}')">${tm}${taken?' · booked':''}</button>`}).join('')}
function pickMeetTime(btn,tm){meetSel.time=tm;$$('#meet-times .slot').forEach(b=>b.classList.toggle('sel',b===btn))}
function confirmMeeting(){if(!currentUser()){toast('Please log in to book a meeting');setTimeout(()=>location.href='login.html',700);return}
if(!meetSel.date||!meetSel.time){$('#meet-err').textContent='Please choose both a day and a time.';return}
const t=TEACHERS.find(x=>x.id===meetSel.teacher);const u=currentUser();
const list=store.get('meetings',[]);const ref=refCode('LSM');
list.push({ref,teacherId:t.id,teacher:t.name,date:meetSel.date,time:meetSel.time,email:u.email,status:'Confirmed',created:new Date().toISOString()});
store.set('meetings',list);closeModal();toast(`Meeting with ${t.name} booked for ${meetSel.date} at ${meetSel.time}. Reference ${ref}`)}
const NAV=[['index.html','Home'],['programs.html','Programs'],['teachers.html','Teachers'],['admissions.html','Admissions'],['tour.html','Book a Tour'],['tuition.html','Tuition'],['gallery.html','Gallery']];
function chrome(){
  const page=location.pathname.split('/').pop()||'index.html';const u=currentUser();
  const h=document.createElement('header');h.className='site';
  h.innerHTML=`<div class="wrap nav"><a class="logo" href="index.html"><span class="mark">👣</span><span>LittleSteps<small>Preschool · Uttara</small></span></a>
  <nav>${NAV.map(([href,label])=>`<a href="${href}" class="${page===href?'active':''}">${label}</a>`).join('')}</nav>
  <div class="acts"><button class="iconbtn" onclick="toggleTheme()" aria-label="Toggle dark theme">◐</button>
  ${u?`<a class="btn small" href="dashboard.html">${esc(u.name.split(' ')[0])}'s portal</a><button class="iconbtn" onclick="logout()" aria-label="Log out" title="Log out">⏻</button>`:`<a href="login.html" style="font-weight:800">Log in</a><a class="btn small" href="signup.html">Sign up</a>`}
  </div></div><div class="rainbow"></div>`;
  document.body.prepend(h);
  const f=document.createElement('footer');f.className='site';
  f.innerHTML=`<div class="wrap">
  <div><a class="logo" href="index.html"><span class="mark">👣</span><span>LittleSteps<small>Preschool · Uttara</small></span></a>
  <p>A warm, playful preschool for ages 2–6 in the heart of Uttara — small classes, caring teachers and learning through play since 2016.</p>
  <p>House 7, Road 12, Sector 6<br>Uttara, Dhaka 1230, Bangladesh</p></div>
  <div><h4>Programs</h4><a href="programs.html">All programs</a><a href="teachers.html">Meet our teachers</a><a href="gallery.html">Photo gallery</a><a href="tuition.html">Tuition & fees</a><a href="tour.html">Book a campus tour</a></div>
  <div><h4>Parents</h4><a href="admissions.html">Admissions</a><a href="dashboard.html">Parent portal</a><a href="about.html">About us</a><a href="faq.html">FAQ</a><a href="contact.html">Contact</a></div>
  <div><h4>Talk to us</h4><a href="tel:+8801700000000">📞 +880 1700-000000</a><a href="mailto:hello@littlesteps.example">✉ hello@littlesteps.example</a><p>School hours<br>Sun–Thu · 8:30 AM – 1:00 PM<br>After-school care until 6:00 PM</p></div>
  </div><div class="copy">© ${new Date().getFullYear()} LittleSteps Preschool, Uttara, Dhaka. Little steps, big beginnings.</div>`;
  document.body.appendChild(f);
}
document.addEventListener('DOMContentLoaded',chrome);
