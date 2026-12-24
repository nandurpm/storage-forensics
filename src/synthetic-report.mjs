import { join } from 'node:path';
import { aggregateScan } from './analyze.mjs';

// Static illustrative metadata only: no disk inventory, capacity query or file reads.
export function syntheticReport() {
  const make=(folder,name,extension,size,modifiedAt)=>({path:join('synthetic-demo',folder,name),relativePath:join(folder,name),name,extension,size,modifiedAt});
  const files=[make('documents','notes.txt','.txt',42,Date.UTC(2020,0,1)),make('documents','duplicate-a.txt','.txt',23,Date.UTC(2024,0,1)),make('media','duplicate-b.txt','.txt',23,Date.UTC(2024,0,1)),make('media','large.bin','.bin',8192,Date.UTC(2024,0,1))];
  return aggregateScan('Synthetic illustrative records only',files,[{size:23,wastedBytes:23,files:[files[1],files[2]]}],[],{oldDays:365,scannedEntries:files.length});
}
export function reportRoute(method,path) {
  if(method!=='GET')return null;
  if(path==='/'||path==='/storage-forensics.html')return {name:'storage-forensics.html',type:'text/html;charset=utf-8'};
  if(path==='/storage-forensics.json')return {name:'storage-forensics.json',type:'application/json;charset=utf-8'};
  return null;
}
