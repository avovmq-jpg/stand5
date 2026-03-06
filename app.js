
let customers=[]
let visits=[]
let cycleDays=21
let todayRoute=[]

async function loadData(){
 const res=await fetch('data.json')
 const d=await res.json()
 customers=d.customers
 cycleDays=d.cycle_days
 renderCustomers()
 populateDropdown()
 renderKPI()
 renderOverdue()
}

function renderCustomers(){
 const q=document.getElementById('search').value?.toLowerCase()||''
 const list=document.getElementById('customerList')
 list.innerHTML=''
 customers.filter(c=>c.name.toLowerCase().includes(q))
 .forEach(c=>{
  const map=c.address?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.address):''
  const div=document.createElement('div')
  div.className='customer'
  div.innerHTML=c.name+' - '+(c.suburb||'')+' ('+c.cluster+') '+(map?'<a target="_blank" href="'+map+'">📍Map</a>':'')
  list.appendChild(div)
 })
}

function populateDropdown(){
 const sel=document.getElementById('visitCustomer')
 sel.innerHTML=''
 customers.forEach(c=>{
  const o=document.createElement('option')
  o.value=c.name
  o.textContent=c.name
  sel.appendChild(o)
 })
}

function generateToday(){
 const now=new Date()
 const overdue=customers.filter(c=>{
  if(!c.last_visit) return true
  const diff=(now-new Date(c.last_visit))/(1000*60*60*24)
  return diff>cycleDays
 })

 const shuffled=[...customers].sort(()=>0.5-Math.random())
 todayRoute=[...overdue,...shuffled].slice(0,20)

 const list=document.getElementById('todayList')
 list.innerHTML=''
 todayRoute.forEach(c=>{
  const div=document.createElement('div')
  div.className='todayItem'
  div.textContent=c.name+' ('+c.suburb+')'
  list.appendChild(div)
 })
}

function renderOverdue(){
 const now=new Date()
 const list=document.getElementById('overdue')
 list.innerHTML=''
 customers.forEach(c=>{
  if(!c.last_visit) return
  const diff=(now-new Date(c.last_visit))/(1000*60*60*24)
  if(diff>cycleDays){
   const div=document.createElement('div')
   div.className='overdueItem'
   div.textContent=c.name+' overdue '+Math.floor(diff)+' days'
   list.appendChild(div)
  }
 })
}

function saveVisit(){
 const cust=document.getElementById('visitCustomer').value
 const status=document.getElementById('visitStatus').value
 const notes=document.getElementById('visitNotes').value

 const v={customer:cust,status:status,notes:notes,date:new Date().toISOString()}
 visits.push(v)

 const c=customers.find(x=>x.name===cust)
 if(c){
  c.last_visit=new Date().toISOString()
  c.visits=(c.visits||0)+1
  c.status=status
 }

 localStorage.setItem('visits',JSON.stringify(visits))

 renderVisits()
 renderCustomers()
 renderKPI()
 renderOverdue()
}

function renderVisits(){
 const list=document.getElementById('visits')
 list.innerHTML=''
 visits.slice().reverse().forEach(v=>{
  const div=document.createElement('div')
  div.textContent=v.customer+' '+new Date(v.date).toLocaleDateString()+' - '+v.status+' - '+v.notes
  list.appendChild(div)
 })
}

function renderKPI(){
 const totalVisits=visits.length
 const active=customers.filter(c=>c.status=='active'||c.status=='standing_order').length
 const prospects=customers.filter(c=>c.status=='prospect').length

 const k=document.getElementById('kpi')
 k.innerHTML='<div class="kpiBox">'+
 '<div class="kpiItem">Visits Logged: '+totalVisits+'</div>'+
 '<div class="kpiItem">Active Accounts: '+active+'</div>'+
 '<div class="kpiItem">Prospects: '+prospects+'</div>'+
 '</div>'
}

function exportData(){
 const blob=new Blob([JSON.stringify({customers,visits},null,2)],{type:'application/json'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob)
 a.download='route_tracker_backup.json'
 a.click()
}

document.getElementById('search').addEventListener('input',renderCustomers)
document.getElementById('generateToday').onclick=generateToday
document.getElementById('saveVisit').onclick=saveVisit
document.getElementById('exportBtn').onclick=exportData

visits=JSON.parse(localStorage.getItem('visits')||'[]')

loadData()
renderVisits()
