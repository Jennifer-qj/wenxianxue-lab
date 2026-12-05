import { useSavedState, integerBetween, oneOf } from '../lib/useSavedState';
import { saveProgressEntry } from '../lib/progressArchive';
import './BookExplorer.css';

const parts = [
  {id:'frame', label:'栏线与版框', x:80,y:72,w:500,h:350, note:'围住正文的线条构成版框；观察四周的单、双边和行格。需要逐叶比较，不能只凭一处线条断代。'},
  {id:'center', label:'版心', x:315,y:72,w:42,h:350, note:'书叶中缝一带常见书名、卷次、叶码等信息。线装书常沿中缝折叠，版心不是装订孔所在的书脊。'},
  {id:'tail', label:'鱼尾', x:319,y:155,w:34,h:35, note:'版心中类似鱼尾的标记，可辅助识别折缝。形态、数量和位置可以描述版式，但某一种鱼尾不专属于某个朝代。'},
  {id:'title', label:'书名与卷次', x:319,y:95,w:34,h:56, note:'版心的题名和卷次帮助辨识书叶归属；仍需对照卷端、目录及全书，不能把简称误认为正式书名。'},
  {id:'page', label:'叶码', x:319,y:320,w:34,h:66, note:'古籍常按叶编号，一叶折叠后有两个半叶。记录图像页序、书叶编号与现代页码时应注明采用哪种计数。'},
  {id:'margin', label:'天头', x:80,y:25,w:500,h:42, note:'正文版框上方的空白部分称天头，下方称地脚。空白可能经裁切改变，批注也可能是后人添加。'},
] as const;
const checks = [
  {prompt:'哪一处通常可以找到书名、卷次、叶码等信息？',options:['天头','版心','书脊'],answer:1,explain:'版心常有书名、卷次、叶码；书脊则是装订的一侧，两者不可混淆。'},
  {prompt:'观察到双鱼尾，能否直接确定为某朝刻本？',options:['可以，鱼尾就是年代标签','不可以，需要序跋、刻工、避讳等材料互证'],answer:1,explain:'版式是鉴定线索，需要联合其他信息，不宜单凭鱼尾断代。'},
  {prompt:'把同一著作甲本与乙本的异文逐一比较，主要属于哪种校法？',options:['本校','对校','他校'],answer:1,explain:'对校比较同书异本；本校利用同书内部的复文，他校利用其他书的引文等旁证。'},
  {prompt:'目录中的“解题”主要起什么作用？',options:['只写书的售价','概述内容、作者及学术源流等','替古书改写正文'],answer:1,explain:'解题帮助读者认识一书的内容和学术位置，具体详略随目录体例而不同。'},
  {prompt:'蝴蝶装的典型结构特征是什么？',options:['有字面相向对折，折缝一侧粘连','纸叶一概单面向外穿线','长卷直接卷起'],answer:0,explain:'蝴蝶装有字面相向对折，以折缝一边粘连。实物可能经过改装，应检查原始结构。'},
  {prompt:'底本与另一版本有不同字，证据尚不足，下一步应当怎样处理？',options:['选更通顺的字就改掉','先记录异文和出处，继续检索并保留疑问'],answer:1,explain:'记录材料和依据可以让别人复查；证据不足时不应以顺文代替考证。'},
];

export default function BookExplorer(){
 const [part,setPart]=useSavedState('wxlab-draft-book/part',1,integerBetween(0,parts.length-1));
 const [mode,setMode]=useSavedState('wxlab-draft-book/mode','version',oneOf('version','catalog','collation'));
 const [answers,setAnswers]=useSavedState<Record<number,number>>('wxlab-draft-book/answers',{});
 const [submitted,setSubmitted]=useSavedState('wxlab-draft-book/submitted',false);
 const score=checks.filter((q,i)=>answers[i]===q.answer).length;
 return <div className="book-explorer">
 <nav aria-label="选择学习主题">{[['version','版本：看懂一叶书'],['catalog','目录：认识一部书'],['collation','校勘：比较两个本子']].map(([id,label])=><button key={id} aria-pressed={mode===id} onClick={()=>setMode(id)}>{label}</button>)}</nav>
 {mode==='version'&&<section className="book-observe"><figure><svg viewBox="0 0 660 470" role="img" aria-label="古籍版式教学示意，包含版心、鱼尾、叶码、栏线与天头"><rect x="15" y="8" width="630" height="450" rx="8" fill="#ecdfc1"/><rect x="80" y="72" width="500" height="350" fill="none" stroke="#3d3b30" strokeWidth="3"/>{Array.from({length:16},(_,i)=><line key={i} x1={94+i*30} x2={94+i*30} y1="73" y2="421" stroke="#665740" opacity=".35"/>)}<rect x="315" y="72" width="42" height="350" fill="#dfcfaa"/><path d="M319 158H353L336 184Z" fill="#343529"/><text x="335" y="100" writingMode="vertical-rl" fontSize="17">文獻學 卷一</text><text x="335" y="330" writingMode="vertical-rl" fontSize="17">一</text>{['觀書先辨其本','校異必記所據','目錄可考源流','文字各有來歷'].map((t,i)=><text key={t} x={540-i*62} y="100" writingMode="vertical-rl" fontSize="22" fill="#484534">{t}</text>)}{parts.map((p,i)=><g key={p.id} tabIndex={0} role="button" aria-label={`查看${p.label}`} onClick={()=>setPart(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setPart(i);}}}><rect x={p.x} y={p.y} width={p.w} height={p.h} fill={part===i?'#a33b2b25':'transparent'} stroke={part===i?'#a33b2b':'transparent'} strokeWidth="3"/><circle cx={p.x+8} cy={p.y+8} r="12" fill="#943c2e"/><text x={p.x+8} y={p.y+13} textAnchor="middle" fill="white" fontSize="13">{i+1}</text></g>)}</svg><figcaption>项目自制教学示意，文字与布局用于辨认位置，不对应某一真实刻本。</figcaption></figure><aside><p className="eyebrow">点图中数字，或选择下方名称</p><div className="book-parts">{parts.map((p,i)=><button key={p.id} aria-pressed={part===i} onClick={()=>setPart(i)}>{i+1} {p.label}</button>)}</div><h2>{parts[part].label}</h2><p aria-live="polite">{parts[part].note}</p><p>观察顺序：先看整叶 → 再记版式 → 查卷端、序跋和牌记 → 与其他版本比较。</p></aside></section>}
 {mode==='catalog'&&<section className="public-panel"><h2>目录记录能回答什么？</h2><p>把书名、卷数、责任者、版本和提要放在一起，才能分清“这是哪一部书”“所据的是哪一个本子”和“它讲什么”。</p><dl className="book-record"><div><dt>书名</dt><dd>《论语》：识别著作，仍要留意异名和简称。</dd></div><div><dt>责任者</dt><dd>区分撰、注、疏、辑、校等责任；封面有某人姓名不表示全部文字均为其所作。</dd></div><div><dt>版本</dt><dd>描述刻印、抄写、修版和印次等线索；“古籍”或“善本”不能代替版本著录。</dd></div><div><dt>提要／解题</dt><dd>概述内容及学术价值，必要时说明源流与存佚。目录也有编者立场和收录范围。</dd></div></dl></section>}
 {mode==='collation'&&<section className="public-panel"><h2>先列异文，再作取舍</h2><p>下列短句为教学虚构，用于练习记录异文。</p><div className="variant-pages"><div><small>底本甲</small><p>學而時習之</p></div><div><small>参校本乙</small><p>學而時<span>學</span>之</p></div></div><p>校记示例：“習”，乙本作“學”。仅凭两个本子的差异，尚不能断定哪个字更接近原文；下一步可查其他版本、早期引文和同书用例。</p><ol><li>对校：比较同一著作的不同传本。</li><li>本校：检查同书的复文、体例和上下文。</li><li>他校：检查其他书中的引用及相关材料。</li><li>理校：根据语言、文理等推断，须谨防主观臆改。</li></ol></section>}
 <section className="book-check"><h2>学会了吗？做六道观察与方法题</h2><p>先作答再看解析。得分记录保存到学习进度；可重做。</p>{checks.map((q,i)=><fieldset key={q.prompt}><legend>{i+1}. {q.prompt}</legend>{q.options.map((o,j)=><label key={o}><input type="radio" name={`book-check-${i}`} disabled={submitted} checked={answers[i]===j} onChange={()=>setAnswers(a=>({...a,[i]:j}))}/>{o}</label>)}{submitted&&<p className={answers[i]===q.answer?'check-right':'check-wrong'}>{answers[i]===q.answer?'答对了。':'还需复习。'}{q.explain}</p>}</fieldset>)}<button className="button" disabled={Object.keys(answers).length<checks.length} onClick={()=>{if(submitted){setSubmitted(false);setAnswers({});}else{setSubmitted(true);saveProgressEntry('book-observation',{completed:true,score,total:6,title:'古籍图解观察自测'});}}}>{submitted?'重新自测':'提交并查看解析'}</button>{submitted&&<p role="status">本轮 {score}/6。{score<6?'回到图解重新观察，再试一次。':'六题均答对，可以继续做章节材料分析。'}</p>}</section>
 </div>;
}
