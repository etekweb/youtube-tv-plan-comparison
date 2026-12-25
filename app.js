const groups={...membership,'Spanish Plan':spanish}
const groupOf=Object.fromEntries(Object.entries(membership).flatMap(([group,ids])=>ids.map(id=>[id,group])))
const palette=['#ed2041','#2264e6','#8644dc','#098579','#bc4e10','#9e3971','#4f58bf','#077cb1','#9d6111','#b73847','#5e7223','#216381','#5746ac','#cf530e','#087b8f','#b93874']
const order=['YouTube TV','Sports','Entertainment','News','Family']
const choices=[...bundles,['Spanish Plan','24.99'],['News',null],['Family',null]]
const rank=name=>order.includes(name)?order.indexOf(name):99
const plans=choices.sort(([a],[b])=>rank(a)-rank(b)).map(([name,price],id)=>{
 const parts=name.split(' + ')
 const ids=name==='Spanish Plan'?spanish:
  name==='YouTube TV'?Object.values(membership).flat():
  [...membership.Shared,...parts.flatMap(key=>membership[key])]
 const top=name==='YouTube TV'?[1,2,4,53,27]:name.startsWith('Sports')?[53,108,64,99,24]:
  name.startsWith('News')?[27,60,25,16,94]:name==='Family'?[46,109,28,105,47]:
  name==='Spanish Plan'?[151,162,172,160,161]:[8,21,66,80,69]
 const short=name==='YouTube TV'?'Main':name==='Spanish Plan'?'ES':name==='Entertainment'?'Ent.':parts.length>1?parts.map(x=>x[0]).join('+'):name.split(' ')[0]
 return {id,name,short,price,ids,color:palette[id],featured:[...new Set([...top.filter(x=>ids.includes(x)),...ids])].slice(0,5)}
})
const featured=[1,2,3,4,53,27,108,8,21,46,60,66,80,69,109,99,140,137]
const paths={
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.2',
 arrow:'M5 19 19 5M6 5h13v13',down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',
 tv:'M4 4h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M8 21h8',
 sliders:'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 star:'m12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1z',
 check:'m5 12 4.5 4.5L19 7',sort:'M7 20V4L3 8m14-4v16l4-4'
}
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
let saved=[]
try{saved=JSON.parse(localStorage.tvFavorites||'[]')}catch{}
Vue.createApp({
 data:()=>({plans,networks,logoId,groupOf,url:'https://tv.youtube.com/learn/explore-plans/',chosen:[1,2,3,4],slot:-1,draft:[],includedOnly:false,hideShared:false,query:'',sort:0,only:false,favorites:saved.filter(id=>networks[id]),category:'All groups',categories:['All groups',...Object.keys(groups)]}),
 computed:{
  allGroups(){return this.category==='All groups'},
  excludeShared(){return this.allGroups && this.hideShared},
  selected(){
   return this.chosen.map(id=>{
    const plan=plans[id]
    if(!this.excludeShared)return plan
    const ids=plan.ids.filter(i=>groupOf[i]!=='Shared')
    const featured=[...new Set([...plan.featured.filter(i=>ids.includes(i)),...ids])].slice(0,5)
    return {...plan,ids,featured}
   })
  },
  rows(){
   const rank=i=>featured.includes(i)?featured.indexOf(i):100
   const channels=this.allGroups && this.includedOnly
    ? [...new Set(this.selected.flatMap(p=>p.ids))]
    : Object.keys(networks).map(Number)
   return channels
    .filter(i=>(!this.only||this.favorites.includes(i))&&(!this.excludeShared||groupOf[i]!=='Shared')&&(!groups[this.category]||groups[this.category].includes(i))&&normalize(networks[i]).includes(normalize(this.query)))
    .sort((a,b)=>(!this.sort&&rank(a)-rank(b))||networks[a].localeCompare(networks[b])*(this.sort===2?-1:1))
  }
 },
 methods:{
  choose(i){this.slot=i;this.draft=[...this.chosen];this.$refs.picker.showModal();this.$refs.list.scrollTop=0},
  pick(id){
   if(this.slot===-2){this.draft.push(id);this.apply()}
   else if(this.slot>=0){this.draft[this.slot]=id;this.apply()}
   else if(this.draft.includes(id))this.draft=this.draft.filter(x=>x!==id)
   else this.draft.push(id)
  },
  apply(){this.chosen=[...this.draft];this.slot=-1;this.$refs.picker.close()},
  star(i){this.favorites=this.favorites.includes(i)?this.favorites.filter(x=>x!==i):[...this.favorites,i];try{localStorage.tvFavorites=JSON.stringify(this.favorites)}catch{}},
  reset(){this.query='';this.only=this.hideShared=this.includedOnly=false;this.category='All groups'}
 }
}).component('icon',{props:['n'],data:()=>({paths}),template:'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path :d="paths[n]"/></svg>'}).mount('#app')



