import { describe, expect, it } from "vitest";
import { drawPractice } from "../src/lib/drawPractice";
import { unitRechecks } from "../src/data/unitRechecks";

describe("随机题单",()=>{
  const pool=Array.from({length:22},(_,i)=>({id:`q${i}`}));
  it("只在当前题池内抽题，同一轮不会重复",()=>{
    const drawn=drawPractice([...pool,pool[0]],[],10,()=>0.1);
    expect(new Set(drawn).size).toBe(10);
    expect(drawn.every(id=>pool.some(q=>q.id===id))).toBe(true);
  });
  it("优先抽上轮未出现的题，不足时补回；小题池不凑数",()=>{
    const first=drawPractice(pool,[],10,()=>0.3);
    const next=drawPractice(pool,first,10,()=>0.8);
    expect(next.some(id=>first.includes(id))).toBe(false);
    expect(drawPractice(pool.slice(0,3),[],10)).toHaveLength(3);
  });
  it("逐条材料索引覆盖全部待核验单元",()=>{
    expect(Object.keys(unitRechecks)).toHaveLength(134);
    expect(Object.values(unitRechecks).every(note=>note.material&&note.check&&note.claim&&note.limit)).toBe(true);
  });
  it("一轮优先覆盖不同单元，再抽同单元的变式",()=>{
    const pool=[{id:"a1",variant_of:"a"},{id:"a2",variant_of:"a"},{id:"b1",variant_of:"b"},{id:"b2",variant_of:"b"}];
    const drawn=drawPractice(pool,[],2,()=>0.99);
    expect(new Set(drawn.map(id=>id[0])).size).toBe(2);
  });
});
