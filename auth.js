/* Login helper. The key below is Supabase's PUBLISHABLE key, it is meant to be public.
   What protects the data is the private bucket and its row level policy, not this file. */
(()=>{
"use strict";
const BASE="https://qdtttiaehgdnspjlrekq.supabase.co",KEY="sb_publishable_2-lRID4Qw10uNnerwjUjWw_FLqB41tX",DOMAIN="example.com",K="mmt_session";
const read=()=>{try{return JSON.parse(localStorage.getItem(K)||"null")}catch(e){return null}};
const write=s=>{try{s?localStorage.setItem(K,JSON.stringify(s)):localStorage.removeItem(K)}catch(e){}};
async function tokenReq(grant,body){
 try{const r=await fetch(BASE+"/auth/v1/token?grant_type="+grant,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));return{ok:r.ok,status:r.status,j}}
 catch(e){return{ok:false,status:0,j:{}}}}
const pack=j=>({access:j.access_token,refresh:j.refresh_token,exp:Math.floor(Date.now()/1000)+(Number(j.expires_in)||3600)});
async function login(user,pass){
 const u=String(user||"").trim().toLowerCase();
 if(!/^[a-z0-9._-]{1,40}$/.test(u)||!pass)return{ok:false,msg:"Wrong username or password."};
 const r=await tokenReq("password",{email:u+"@"+DOMAIN,password:String(pass)});
 if(r.ok&&r.j.access_token){write(pack(r.j));return{ok:true}}
 return{ok:false,msg:r.status===429?"Too many tries. Wait a minute and try again.":(r.status===0||r.status>=500)?"Login service not reachable. Try again in a moment.":"Wrong username or password."}}
async function token(){
 const s=read();if(!s||!s.access)return null;
 if(s.exp-60>Date.now()/1000)return s.access;
 const r=await tokenReq("refresh_token",{refresh_token:s.refresh});
 if(r.ok&&r.j.access_token){write(pack(r.j));return r.j.access_token}
 if(r.status>=400&&r.status<500)write(null);
 return null}
function logout(){write(null)}
async function fetchData(){
 const t=await token();if(!t)return{ok:false,status:401};
 try{const r=await fetch(BASE+"/storage/v1/object/authenticated/dash/data.json?t="+Date.now(),{headers:{apikey:KEY,Authorization:"Bearer "+t},cache:"no-store"});
  if(r.status===401||r.status===403){write(null);return{ok:false,status:401}}
  if(!r.ok)return{ok:false,status:r.status};
  return{ok:true,status:200,json:await r.json()}}
 catch(e){return{ok:false,status:0}}}
window.MMTAuth={login,token,logout,fetchData,signedIn:()=>!!read()};
})();
