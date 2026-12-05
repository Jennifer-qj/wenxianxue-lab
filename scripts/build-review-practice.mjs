import fs from "node:fs";
import yaml from "js-yaml";

const stems=Array.from({length:13},(_,i)=>`ch${String(i+2).padStart(2,"0")}`);
const load=file=>yaml.load(fs.readFileSync(file,"utf8"));
const notes=load("content/notes/逐单元复查要点.yaml");
const concepts=new Map(fs.readdirSync("content/concepts").filter(f=>f.endsWith(".yaml")).flatMap(f=>load(`content/concepts/${f}`).items).map(item=>[item.id,item.label]));
const rotate=(array,n)=>array.slice(n%array.length).concat(array.slice(0,n%array.length));
const refs={};
for(const stem of stems) {
  const chapter=Number(stem.slice(2));
  const records=load(`content/reviews/${stem}.yaml`).items;
  const outline=load(`content/outline/${stem}.yaml`).items;
  if(records.length!==notes[chapter]?.length) throw Error(`Review note count mismatch: ${stem}`);
  const items=records.flatMap(({unit_id},i)=>{
    const unit=outline.find(item=>item.id===unit_id);
    const [material,check,claim,limit]=notes[chapter][i].split("｜");
    if(!unit || !limit || !unit.concept_ids.length) throw Error(unit_id);
    refs[unit_id]={material,check,claim,limit};
    const wrongs=[notes[chapter][(i+2)%records.length].split("｜")[1],notes[chapter][(i+4)%records.length].split("｜")[1]];
    const related=unit.concept_ids.map(id=>concepts.get(id)).filter(Boolean);
    const good=[check,`在记录里保留「${material}」的材料出处`];
    const bad=[`不核对原始材料，只摘记别人对「${material}」的结论`,`只留结论，不说明「${material}」哪一部分能支持它`];
    const evidence=rotate([...good,...bad],i);
    const a=rotate([check,...wrongs,"只记录现在的题名，不查材料细节"],i);
    const fill=related.find(label=>label.length>=2 && !material.includes(label) && !check.includes(label) && !claim.includes(label));
    const conceptClue=fill && unit.concept_ids.find(id=>concepts.get(id)===fill);
    const isTrue=i%2!==0;
    const explanation=`${claim}。${limit}。`;
    const quiz=(slot,fields)=>({id:`q-${stem}-${201+i*3+slot}`,chapter,concept_ids:unit.concept_ids,variant_of:unit_id,...fields});
    const first= i%5===1
      ? {type:"true_false",prompt:isTrue?`判断：面对「${material}」，应先${check}，再写结论。`:`判断：面对「${material}」，即使没有${check}，也可以把结果写成已经证实。`,answer:isTrue,explanation:`可从这一步入手：${check}。${explanation}`}
      : i%5===3&&conceptClue
      ? {type:"fill_blank",prompt:`“${material}”涉及哪些方法或术语？根据线索「${check}」，填写本单元一个相关概念（不必写书名号）。`,answers:related,explanation:`相关概念包括：${related.join("、")}。${explanation}`}
      : {type:"single_choice",prompt:`处理「${material}」时，下列哪项最直接对应这一材料的核对目标？`,options:a,answer:a.indexOf(check),explanation:`先${check}。${explanation}`};
    const second=i%4===1
      ? {type:"matching",prompt:`制作「${material}」的研究卡，把三个字段放到对应位置。`,pairs:[{left:"查验动作",right:check},{left:"材料支持的判断",right:claim},{left:"须保留的限制",right:limit}],explanation}
      : i%4===3
      ? {type:"classification",prompt:`将关于「${material}」的两条陈述，放进笔记中的恰当栏目。`,zones:["判断","限制"],items:rotate([{label:claim,zone:"判断"},{label:limit,zone:"限制"}],i),explanation}
      : {type:"evidence",prompt:`如果要让同伴复查「${material}」，下列哪些记录或操作值得保存？`,evidence_ids:evidence,answer_ids:good,explanation};
    const stages=[`写明材料对象：${material}`,`实际查验：${check}`,`把所见与判断分开写：${claim}`,`标出不宜推得的内容：${limit}`];
    const shuffled=rotate(stages,i%3+1);
    const third=i%5===2
      ? {type:"ordering",prompt:`为「${material}」整理一份记录。按照对象、查证、判断、限制的顺序排列。`,items:shuffled,answer:stages.map(step=>shuffled.indexOf(step)),explanation}
      : i%5===4
      ? {type:"multiple_choice",prompt:`围绕「${material}」写说明，哪些内容体现了这道题的判断及限制？`,options:rotate([claim,limit,...bad],i),answers:[claim,limit].map(value=>rotate([claim,limit,...bad],i).indexOf(value)),explanation}
      : {type:"short_answer",prompt:`给「${material}」写一条两三句话的研究记录：说清你会查哪里、材料能说明什么、还有什么不能断定。`,rubric:[`查验：${check}`,`判断：${claim}`,`限制：${limit}`],explanation};
    return [quiz(0,first),quiz(1,second),quiz(2,third)];
  });
  const file=`content/quiz/${stem}-extension.yaml`;
  const output="items:\n"+items.map(item=>"  - "+JSON.stringify(item)).join("\n")+"\n";
  if(process.argv.includes("--check")) {
    if(fs.readFileSync(file,"utf8").replaceAll("\r\n","\n")!==output) throw Error(`Stale generated file: ${file}`);
  } else fs.writeFileSync(file,output,"utf8");
}
const index=`// Generated from content/notes/逐单元复查要点.yaml and the chapter review queues.\nexport const unitRechecks: Record<string,{material:string;check:string;claim:string;limit:string}> = ${JSON.stringify(refs,null,2)};\n`;
const indexFile="src/data/unitRechecks.ts";
if(process.argv.includes("--check")) {
  if(fs.readFileSync(indexFile,"utf8").replaceAll("\r\n","\n")!==index) throw Error(`Stale generated file: ${indexFile}`);
} else fs.writeFileSync(indexFile,index,"utf8");
console.log(`Generated or verified ${Object.keys(refs).length*3} supplemental exercises from ${Object.keys(refs).length} review records.`);
