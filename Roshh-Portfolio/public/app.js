const $ = (s) => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced && 'IntersectionObserver' in window) {
 document.body.classList.add('motion-ready');
 const observer = new IntersectionObserver(entries => entries.forEach(entry => {if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}), {threshold:.08});
 document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
}
const now = new Date(); const hour=now.getHours();
$('#greeting').textContent=hour<12?'Good Morning':hour<17?'Good Afternoon':'Good Evening';
$('#greeting-icon').textContent=hour<17?'☀':'☾';
$('#year').textContent=now.getFullYear();
function updateTime(){$('#india-time').textContent=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date())};updateTime();setInterval(updateTime,60000);
const menu=$('.menu-toggle');const nav=$('#navigation');
function closeMenu(){nav.hidden=true;menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');document.body.style.overflow='';}
menu.addEventListener('click',()=>{const open=nav.hidden;nav.hidden=!open;menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');document.body.style.overflow=open?'hidden':'';if(open)nav.querySelector('a').focus();});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){closeMenu();menu.focus()}if(e.key==='Tab'&&!nav.hidden){const els=[...nav.querySelectorAll('a,button'),menu];const current=els.indexOf(document.activeElement);e.preventDefault();els[(current+(e.shiftKey?-1:1)+els.length)%els.length].focus()}});
const themeButton=$('#theme-toggle');function setTheme(dark){document.body.classList.toggle('dark',dark);themeButton.textContent=dark?'Switch to light':'Switch to dark';document.querySelector('meta[name="theme-color"]').content=dark?'#151318':'#fafafa'}
try{setTheme(localStorage.getItem('roshh-theme')==='dark')}catch{}
themeButton.addEventListener('click',()=>{const dark=!document.body.classList.contains('dark');setTheme(dark);try{localStorage.setItem('roshh-theme',dark?'dark':'light')}catch{}});
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});document.querySelectorAll('.project').forEach(p=>{p.hidden=button.dataset.filter!=='all'&&p.dataset.category!==button.dataset.filter;p.classList.add('visible')})}));
const projects={
 film:`<span class="detail-label">01 / VIDEO EDITING</span><h2>Social media reels<span>.</span></h2><p>I create engaging Instagram and Facebook Reels, combining cuts, transitions, subtitles, sound design, and motion graphics.</p><div class="detail-grid"><div><h3>Platforms</h3><p>Instagram and Facebook.</p></div><div><h3>Editing</h3><p>Cuts and transitions that bring footage together.</p></div><div><h3>Finishing</h3><p>Subtitles, sound design, and motion graphics.</p></div><div><h3>Software skills</h3><p>Adobe Premiere Pro and Adobe After Effects.</p></div></div><p class="detail-note">The cover is illustrative AI artwork. Finished reel files have not been added to this portfolio yet.</p>`,
 design:`<span class="detail-label">02 / GRAPHIC DESIGN</span><h2>Graphic design projects<span>.</span></h2><p>I design posters, social media creatives, thumbnails, and promotional graphics.</p><div class="detail-grid"><div><h3>Posters</h3><p>Visual layouts for promotional content.</p></div><div><h3>Social media</h3><p>Creatives designed for social platforms.</p></div><div><h3>Thumbnails</h3><p>Visuals that introduce a video's subject.</p></div><div><h3>Software skills</h3><p>Adobe Photoshop and Adobe Illustrator.</p></div></div><p class="detail-note">The cover is an illustrative design concept. Finished project files have not been added yet.</p>`,
 script:`<span class="detail-label">03 / SCRIPT WRITING</span><h2>Words before the edit<span>.</span></h2><p>I develop short-form video scripts, hooks, and content concepts, with a focus on visual storytelling and social media content creation.</p><div class="detail-grid"><div><h3>Short-form scripts</h3><p>A clear structure for a short video.</p></div><div><h3>Hooks</h3><p>Opening lines that introduce the idea.</p></div><div><h3>Content concepts</h3><p>Ideas that give the video a direction.</p></div><div><h3>Creative focus</h3><p>Visual storytelling and social media content.</p></div></div><p class="detail-note">This is an overview of my scriptwriting work. Finished scripts have not been attached yet.</p>`
};
const projectDialog=$('#project-dialog');document.querySelectorAll('[data-project]').forEach(b=>b.addEventListener('click',()=>{$('#project-detail').innerHTML=projects[b.dataset.project];projectDialog.showModal()}));
document.querySelectorAll('dialog').forEach(d=>{d.querySelector('.dialog-close').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});
$('#brief-open').addEventListener('click',()=>$('#brief-dialog').showModal());
function projectBrief(data) {
 return `Hi Roshh! I'd like to discuss a project.\n\nName: ${String(data.get('name') || '').trim()}\nService: ${data.get('service')}\n\nMy idea:\n${String(data.get('idea') || '').trim()}\n\nBudget (INR): ${String(data.get('budget') || '').trim() || 'To discuss'}\nTarget date: ${data.get('date') || 'Flexible'}`;
}
function whatsappBriefURL(message) { return 'https://wa.me/919313382143?text=' + encodeURIComponent(message); }
$('#brief-form').addEventListener('submit', e => {
 e.preventDefault();
 const message=projectBrief(new FormData(e.target));
 const link=$('#brief-fallback');link.href=whatsappBriefURL(message);link.hidden=false;
 window.open(link.href,'_blank','noopener,noreferrer');
 $('#brief-status').textContent='Your message is ready. If WhatsApp didn’t open, use the link below.';
});
$('#brief-download').addEventListener('click', () => {
 const form=$('#brief-form');if(!form.reportValidity())return;
 const content=projectBrief(new FormData(form))+'\n\nRoshh: +91 93133 82143\nEmail: roshanrabadiya.c@gmail.com\n';
 const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');
 a.href=url;a.download='Roshh-Project-Brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('#brief-status').textContent='Your brief is ready in your downloads.';
});
$('#brief-form').addEventListener('input',()=>{$('#brief-fallback').hidden=true;$('#brief-status').textContent=''});
