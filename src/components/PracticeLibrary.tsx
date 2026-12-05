import { useMemo } from 'react';
import {useSavedState} from '../lib/useSavedState';
import StructuredPractice, {type Quiz} from './StructuredPractice';
const types:Record<string,string>={single_choice:'单选',multiple_choice:'多选',true_false:'判断',fill_blank:'填空',matching:'配对',ordering:'排序',classification:'归类',evidence:'证据判断',short_answer:'简答'};
export default function PracticeLibrary({quizzes}:{quizzes:Quiz[]}){
 const [chapter,setChapter]=useSavedState('wxlab-draft-practice/chapter','all'),[type,setType]=useSavedState('wxlab-draft-practice/type','all'),[query,setQuery]=useSavedState('wxlab-draft-practice/query',''),[started,setStarted]=useSavedState('wxlab-draft-practice/started',false);
 const [page,setPage]=useSavedState('wxlab-draft-practice/page',0);
 const searched=useMemo(()=>quizzes.filter(q=>[q.prompt,q.explanation].some(s=>s.includes(query.trim()))),[quizzes,query]);
 const candidates=searched.filter(q=>chapter==='all'||q.chapter===Number(chapter));
 const countType=(t:string)=>candidates.filter(q=>t==='all'||q.type===t).length;
 const activeType=countType(type) ? type : 'all';
 const filtered=candidates.filter(q=>activeType==='all'||q.type===activeType);
 const pageCount=Math.ceil(filtered.length/20);
 const activePage=Number.isInteger(page)?Math.min(Math.max(0,page),Math.max(0,pageCount-1)):0;
 const batch=filtered.slice(activePage*20,(activePage+1)*20);
 function flip(p:number){setPage(p);setStarted(false);}
 function reset(){setChapter('all');setType('all');setQuery('');flip(0);}
 return <div className="practice-library">
   <div className="public-panel practice-filters">
     <label>章节<select value={chapter} onChange={e=>{setChapter(e.target.value);setType('all');flip(0);}}>
       <option value="all">全部十四章 · {searched.length}题</option>{Array.from({length:14},(_,i)=>{const n=searched.filter(q=>q.chapter===i+1).length;return <option key={i} value={i+1} disabled={!n&&chapter!==String(i+1)}>第{i+1}章 · {n}题</option>;})}
     </select></label>
     <label>题型<select value={activeType} onChange={e=>{setType(e.target.value);flip(0);}}>
       <option value="all">全部题型 · {countType('all')}题</option>{Object.entries(types).map(([id,name])=><option key={id} value={id} disabled={!countType(id)}>{name} · {countType(id)}题</option>)}
     </select></label>
     <label>搜索题目或解析<input value={query} onChange={e=>{setQuery(e.target.value);setType('all');flip(0);}} placeholder="善本、装帧、目录……"/></label>
     <button type="button" onClick={reset}>重置条件</button>
   </div>
   <p aria-live="polite">找到 {filtered.length} 道题{batch.length?`，现在是第 ${activePage*20+1}–${activePage*20+batch.length} 道`:''}。</p>
   {!batch.length?<div className="public-panel"><p>{searched.length?`这章没有匹配题；其他章节还有 ${searched.length} 道。`:'试试简称、同义词，或去掉关键词。'}</p>{searched.length>0&&<button className="button" onClick={()=>{setChapter('all');setType('all');flip(0);}}>保留关键词，查看所有章节</button>} <button className="button secondary" onClick={reset}>清除筛选</button></div>:<>
     <nav className="practice-pages" aria-label="题库分页"><button type="button" disabled={activePage===0} onClick={()=>flip(activePage-1)}>上一组</button><span>第 {activePage+1} / {pageCount} 组</span><button type="button" disabled={activePage+1===pageCount} onClick={()=>flip(activePage+1)}>下一组</button></nav>
     {started?<StructuredPractice key={batch.map(q=>q.id).join(',')} quizzes={batch} library/>:<div className="public-panel"><h2>这一组的题目</h2><ol start={activePage*20+1}>{batch.map(q=><li key={q.id}>第{q.chapter}章 · {types[q.type]} · {q.prompt}</li>)}</ol><button className="button" onClick={()=>setStarted(true)}>开始这一组练习</button></div>}
   </>}
 </div>;
}
