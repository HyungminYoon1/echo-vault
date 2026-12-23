import {decodeSave,encodeSave,packRun,recordWin} from "./save.js";
export const SAVE_KEY="echo-vault-save-v1";
// Only this adapter obtains browser storage. Other modules accept this boundary.
export function browserStorage(){try{return globalThis.localStorage;}catch{return null;}}
export function loadSave(storage){return openVault(storage).read();}
function writeEncoded(storage,raw){
 storage.setItem(SAVE_KEY,raw);
 return storage.getItem(SAVE_KEY)===raw;
}
export function writeSave(storage,state,records){
 try{return writeEncoded(storage,encodeSave(state,records));}catch{return false;}
}
export function clearSave(storage){try{if(!storage)return false;storage.removeItem(SAVE_KEY);return storage.getItem(SAVE_KEY)===null;}catch{return false;}}

// Keep replay validation off the per-beat path unless another tab wrote the save.
export function openVault(storage) {
 let raw, cached;
 function read() {
  if(!storage)return {status:"unavailable"};
  try {
   const current=storage.getItem(SAVE_KEY);
   if(cached && current===raw)return cached;
   const next=current===null?{status:"empty"}:{status:"saved",...decodeSave(current)};
   raw=current;
   cached=next;
   return next;
  } catch {return {status:"invalid"};}
 }
 function save(state,expected) {
  const latest=read();
  if(latest.status==="invalid"||latest.status==="unavailable")return {ok:false};
  const current=latest.state??null;
  if(expected!==undefined && current!==expected &&
      JSON.stringify(current&&packRun(current))!==JSON.stringify(expected&&packRun(expected))){
   return {ok:false,conflict:true,current};
  }
  const records=recordWin(latest.records??new Map(),state);
  try {
   const encoded=encodeSave(state,records);
   if(!writeEncoded(storage,encoded))return {ok:false};
   raw=encoded;
   cached={status:"saved",state:structuredClone(state),records};
   return {ok:true,records,current:cached.state};
  } catch {return {ok:false};}
 }
 // Bind this one confirmation to the exact save, including any undecodable data.
 function prepareClear(){
  let snapshot;
  try{snapshot=storage.getItem(SAVE_KEY);}catch{return ()=>"unavailable";}
  return ()=>{
   try{
    if(storage.getItem(SAVE_KEY)!==snapshot)return "changed";
    return clearSave(storage)?"cleared":"unavailable";
   }catch{return "unavailable";}
  };
 }
 return {read,save,prepareClear};
}
