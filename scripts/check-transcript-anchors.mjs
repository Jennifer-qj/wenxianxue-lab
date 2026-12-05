// Private source files are read in place; no original text or local paths are exported.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

const directory = process.argv[2];
if (!directory) throw Error("Pass the private folder containing the three transcript Markdown files.");
const files = fs.readdirSync(directory).filter(name=>/\.md$/i.test(name)).sort();
if(files.length!==3) throw Error("Expected exactly three transcript files.");
const lines = files.map(file=>fs.readFileSync(path.join(directory,file),"utf8").split(/\r?\n/));
const records = [];
for (let chapter=2;chapter<=14;chapter++) {
  const stem = `ch${String(chapter).padStart(2,"0")}`;
  const read = group=>yaml.load(fs.readFileSync(`content/${group}/${stem}.yaml`,"utf8")).items;
  const units = read("outline");
  for(const record of read("reviews")) {
    const unit=units.find(item=>item.id===record.unit_id);
    if(!unit) throw Error(`Unknown unit: ${record.unit_id}`);
    let part=chapter<=5?1:chapter<=10?2:3;
    const ranges=[...record.evidence_note.split("；")[0].matchAll(/(第二册行|第三册行|续稿行|行)?(\d+)—(\d+)/g)].map(m=>{
      if(m[1]==="第二册行"||m[1]==="续稿行") part=2;
      if(m[1]==="第三册行") part=3;
      return {part,start:Number(m[2]),end:Number(m[3])};
    });
    if(!ranges.length) throw Error(`Missing locator: ${unit.id}`);
    let paragraphs=0;
    for(const {part,start,end} of ranges) {
      if(start<1||end<start||end>lines[part-1].length) throw Error(`Invalid locator: ${unit.id}`);
      const slice=lines[part-1].slice(start-1,end).filter(row=>!/^(\s*$|[#!]|仅供)/.test(row.trim()));
      if(!slice.length) throw Error(`No body text at ${unit.id}`);
      paragraphs+=slice.length;
    }
    records.push({id:unit.id, ranges, paragraphs});
  }
}
console.table(Array.from({length:13},(_,i)=>{
  const chapter=i+2;
  const subset=records.filter(({id})=>Number(id.slice(4,6))===chapter);
  return {chapter,units:subset.length,ranges:subset.reduce((n,r)=>n+r.ranges.length,0)};
}));
if(records.length!==134||new Set(records.map(r=>r.id)).size!==134) throw Error("Expected 134 unique units.");
console.log("134 transcript locators validated. This is a source check, not paper verification.");
