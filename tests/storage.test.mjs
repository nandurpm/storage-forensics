import assert from "node:assert/strict";import test from "node:test";import { mkdtemp,readFile,rm,writeFile } from "node:fs/promises";import { tmpdir } from "node:os";import { join } from "node:path";import { aggregateScan,assertSafeResolvedScope,assertSafeScope,compareSnapshots,createSnapshot,scanFolder } from "../src/analyze.mjs";import { createSyntheticFixture } from "../src/fixtures.mjs";import { reportHtml,writeReport } from "../src/report.mjs";
async function fixture(){const root=await mkdtemp(join(tmpdir(),'storage-forensics-'));await createSyntheticFixture(root);return root}test('aggregates synthetic file metadata into folder and type distributions',()=>{const scan=aggregateScan('/safe',[{path:'/safe/a.txt',relativePath:join('docs','a.txt'),name:'a.txt',extension:'.txt',size:10,modifiedAt:1},{path:'/safe/image.bin',relativePath:join('media','image.bin'),name:'image.bin',extension:'.bin',size:90,modifiedAt:1}],[],[],{oldDays:1,scannedEntries:2});assert.equal(scan.summary.totalBytes,100);assert.equal(scan.folderSizes[0].folder,'media');assert.equal(scan.fileTypes.find(item=>item.extension==='.txt').count,1)});test('finds same-content duplicate groups by streaming candidate hashes',async()=>{const root=await fixture();try{const scan=await scanFolder(root);assert.equal(scan.duplicates.length,1);assert.equal(scan.duplicates[0].files.length,2);assert.equal(scan.duplicates[0].wastedBytes,scan.duplicates[0].size)}finally{await rm(root,{recursive:true,force:true})}});test('excludes configured paths and refuses protected system scopes',async()=>{const root=await fixture();try{const scan=await scanFolder(root,{exclusions:['media']});assert.equal(scan.files.some(file=>file.relativePath.startsWith('media')),false);assert.throws(()=>assertSafeScope('/proc'),/protected system path/)}finally{await rm(root,{recursive:true,force:true})}});test('creates comparable snapshots and reports growth changes',()=>{const first=createSnapshot(aggregateScan('/safe',[{relativePath:'a.txt',size:10,modifiedAt:1}],[],[],{}));const second=createSnapshot(aggregateScan('/safe',[{relativePath:'a.txt',size:15,modifiedAt:2},{relativePath:'b.txt',size:5,modifiedAt:2}],[],[],{}));const result=compareSnapshots(first,second);assert.equal(result.bytesDelta,10);assert.equal(result.added,1);assert.equal(result.changed,1)});test('writes an explicitly read-only report with distributions and duplicate boundaries',async()=>{const root=await fixture(),out=await mkdtemp(join(tmpdir(),'storage-forensics-report-'));try{const scan=await scanFolder(root),outputs=await writeReport(scan,out),html=await readFile(outputs.html,'utf8');assert.match(html,/Read-only local storage inventory/);assert.match(html,/Folder-size map/);assert.match(html,/Duplicate groups/);assert.match(reportHtml(scan),/does not change, delete, move, or upload/)}finally{await rm(root,{recursive:true,force:true});await rm(out,{recursive:true,force:true})}});

test('demo metadata has no real filesystem paths or capacity',async()=>{
  const {syntheticReport}=await import('../src/synthetic-report.mjs');
  const report=syntheticReport();
  assert.equal(report.root,'Synthetic illustrative records only');
  assert.equal(report.summary.files,4);
  assert.equal(report.duplicates.length,1);
  assert.ok(report.files.every(file=>file.path.startsWith('synthetic-demo')));
  assert.match(reportHtml(report),/Synthetic illustrative records only/);
});
test('fixture refuses nonempty directories and keeps synthetic sentinel',async()=>{
  const root=await mkdtemp(join(tmpdir(),'storage-forensics-sentinel-'));
  try{await writeFile(join(root,'sentinel.txt'),'keep');await assert.rejects(()=>createSyntheticFixture(root),/empty, non-symlink/);assert.equal(await readFile(join(root,'sentinel.txt'),'utf8'),'keep')}finally{await rm(root,{recursive:true,force:true})}
});
test('host serves only synthetic records with exact report routes',async()=>{
  const {reportRoute}=await import('../src/synthetic-report.mjs');
  assert.equal(reportRoute('GET','/').name,'storage-forensics.html');
  assert.equal(reportRoute('GET','/storage-forensics.json').name,'storage-forensics.json');
  assert.equal(reportRoute('GET','/private.json'),null);
  assert.equal(reportRoute('POST','/'),null);
  const source=await readFile(new URL('../src/render.mjs',import.meta.url),'utf8');
  assert.doesNotMatch(source,/readdir|readFile|createReadStream|findHtml|scanFolder|capacityFor/);
  assert.match(source,/syntheticReport\(\)/);
});

test('protected path classification is fail-closed on Windows and POSIX strings',()=>{
  for(const path of ['C:/','C:/Windows','D:/WINDOWS/System32','C:/Program Files','C:/Program Files (x86)/example','C:/ProgramData','//synthetic/share','C:/proc'])assert.throws(()=>assertSafeResolvedScope(path,'win32'),/protected system path/);
  for(const path of ['/','/proc','/sys/example','/etc','/usr']) assert.throws(()=>assertSafeResolvedScope(path,'linux'),/protected system path/);
  assert.equal(assertSafeResolvedScope('C:/SyntheticFixture','win32'),'C:/SyntheticFixture');
  assert.equal(assertSafeResolvedScope('/synthetic-fixture','linux'),'/synthetic-fixture');
});
