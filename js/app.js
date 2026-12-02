const $ = (id) => document.getElementById(id);
const jobList = $("jobList");
const controls = [$("keywordFilter"), $("locationFilter"), $("typeFilter"), $("categoryFilter")];
function safe(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderJobs(list){
  $("resultCount").textContent = `Showing ${list.length} ${list.length===1?"opportunity":"opportunities"}`;
  if(!list.length){jobList.innerHTML='<div class="empty"><b>No matching jobs found</b><br>Try changing your search or clearing the filters.</div>';return;}
  jobList.innerHTML=list.map(job=>`<article class="job-card">
    <div class="job-top"><div class="company-logo" style="background:${job.color}">${safe(job.logo)}</div><button class="save" aria-label="Save ${safe(job.title)}" aria-pressed="false">♡</button></div>
    <h3>${safe(job.title)}</h3><p class="company-name">${safe(job.company)} · ${safe(job.experience)}</p>
    <div class="tags"><span>⌖ ${safe(job.location)}</span><span>${safe(job.type)}</span><span>${safe(job.category)}</span></div>
    <div class="job-bottom"><b>${safe(job.salary)}</b><button class="apply" data-apply="${job.id}">View & Apply →</button></div></article>`).join("");
}
function filterJobs(){
 const [term,location,type,category]=controls.map(c=>c.value.trim().toLowerCase());
 const list=jobs.filter(j=>{
  const searchable=[j.title,j.company,j.description,...j.skills].join(" ").toLowerCase();
  return (!term||searchable.includes(term))&&(!location||j.location.toLowerCase()===location)&&(!type||j.type.toLowerCase()===type)&&(!category||j.category.toLowerCase()===category);
 });
 renderJobs(list);
}
controls.forEach(c=>c.addEventListener(c.tagName==="INPUT"?"input":"change",filterJobs));
$("clearFilters").addEventListener("click",()=>{controls.forEach(c=>c.value="");filterJobs();});
$("heroSearch").addEventListener("submit",e=>{
 e.preventDefault();$("keywordFilter").value=$("heroKeyword").value;
 const loc=$("heroLocation").value.trim().toLowerCase();
 const known=[...$("locationFilter").options].some(o=>o.value.toLowerCase()===loc);
 $("locationFilter").value=known?loc.charAt(0).toUpperCase()+loc.slice(1):"";
 filterJobs();$("jobs").scrollIntoView({behavior:"smooth"});
});
document.querySelectorAll("[data-quick]").forEach(b=>b.addEventListener("click",()=>{
 $("keywordFilter").value=b.dataset.quick;filterJobs();$("jobs").scrollIntoView({behavior:"smooth"});
}));
jobList.addEventListener("click",e=>{
 const save=e.target.closest(".save");
 if(save){const active=save.classList.toggle("saved");save.textContent=active?"♥":"♡";save.setAttribute("aria-pressed",String(active));return;}
 const btn=e.target.closest("[data-apply]");if(btn)openApplication(Number(btn.dataset.apply));
});
function openApplication(id){
 const job=jobs.find(j=>j.id===id);if(!job)return;
 $("applicationForm").reset();$("appliedJobId").value=job.id;
 $("applicationRole").textContent=`${job.title} at ${job.company}`;$("formSuccess").hidden=true;
 $("applicationDialog").showModal();
}
$("closeDialog").addEventListener("click",()=>$("applicationDialog").close());
$("applicationDialog").addEventListener("click",e=>{if(e.target===$("applicationDialog"))$("applicationDialog").close();});
$("applicationForm").addEventListener("submit",e=>{
 e.preventDefault();if(!e.currentTarget.reportValidity())return;
 const job=jobs.find(j=>j.id===Number($("appliedJobId").value));
 $("formSuccess").textContent=`Your demo application for ${job.title} at ${job.company} has been validated. No information was sent or saved.`;
 $("formSuccess").hidden=false;e.currentTarget.reset();
});
$("companyGrid").innerHTML=companies.map(c=>`<article class="company-card"><div class="company-head"><div class="company-logo" style="background:${c.color}">${safe(c.initial)}</div><div><b>${safe(c.name)}</b><small>${safe(c.sector)}</small></div></div><p>${safe(c.about)}</p><strong>${c.openings} sample opening${c.openings===1?"":"s"} ↗</strong></article>`).join("");
$("year").textContent=new Date().getFullYear();
$("menuToggle").addEventListener("click",()=>{const open=$("navLinks").classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(open));});
$("navLinks").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{$("navLinks").classList.remove("open");$("menuToggle").setAttribute("aria-expanded","false");}));
renderJobs(jobs);
