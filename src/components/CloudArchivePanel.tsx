import { useEffect, useState } from "react";
import { API_URL, CLOUD_EVENT, cloudCredentials, createCloudArchive, deleteCloudArchive, disconnectCloudArchive, fetchRemoteArchive, replaceRemoteArchive, restoreRemoteArchive, syncCloudArchive, validRecoveryCode, type CloudStatus, type RemoteArchive } from "../lib/cloudArchive";
import { browserStorage, readLocalJson } from "../lib/localData";
import { collectLearningArchive, type LearningArchivePayload } from "../lib/archiveTransfer";
import "./CloudArchivePanel.css";

function download(value: unknown, name: string) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:"application/json"}));
  const link=document.createElement("a"); link.href=url; link.download=name; link.click(); URL.revokeObjectURL(url);
}
function summary(payload: LearningArchivePayload) {
  return `${Object.keys(payload.progress).length} 条学习记录，${Object.keys(payload.library.notes).length} 条札记，${Object.keys(payload.drafts).length} 项草稿，${Object.keys(payload.paperReviews).length} 章共校记录`;
}
export default function CloudArchivePanel() {
  const [connected,setConnected]=useState(false);
  const [status,setStatus]=useState<CloudStatus>({kind:"local",message:"默认仅保存在这台设备；你可以自由决定是否开启加密云备份。"});
  const [consent,setConsent]=useState(false), [busy,setBusy]=useState(false), [code,setCode]=useState(""), [newCode,setNewCode]=useState("");
  const [preview,setPreview]=useState<{code:string;remote:RemoteArchive}|null>(null);
  const [safeCopies,setSafeCopies]=useState(false);
  const [localSummary,setLocalSummary]=useState("");
  function refresh() {
    setConnected(!!cloudCredentials());
    const storage=browserStorage(); if(storage) setLocalSummary(summary(collectLearningArchive(storage)));
    setSafeCopies(!!readLocalJson("wxlab-before-cloud-restore",null)||!!readLocalJson("wxlab-before-cloud-upload",null));
  }
  useEffect(()=>{refresh();const listener=(event:Event)=>{setStatus((event as CustomEvent<CloudStatus>).detail);refresh();};window.addEventListener(CLOUD_EVENT,listener);return()=>window.removeEventListener(CLOUD_EVENT,listener);},[]);
  async function run(task:()=>Promise<void>) {
    setBusy(true);
    try{await task();refresh();}catch(error){setStatus({kind:"error",message:error instanceof Error?error.message:"操作未完成，本机学习记录没有被清空。"});}
    finally{setBusy(false);}
  }
  async function restorePreview() {
    const selected=code.trim()||cloudCredentials()?.code||"";
    setPreview({code:selected,remote:await fetchRemoteArchive(selected)});
    setCode("");
  }
  return <section id="cloud-archive" className="public-panel cloud-records" aria-labelledby="cloud-records-title">
    <header><p className="mini-label">学习档案</p><h2 id="cloud-records-title">用恢复码登录学习档案</h2><p>第一次使用可创建档案，已有恢复码可在新设备登录。学习进度、札记、练习与反馈草稿、本机共校记录随档案保存。已经公开提交的 GitHub 议题仍在 GitHub。</p></header>
    <div className="cloud-records__summary"><strong>{connected?"已在此设备登录档案":"访客 · 记录仅保存在此浏览器"}</strong><span>{localSummary||"正在读取本机档案……"}</span></div>
    {!API_URL?<p role="status">跨设备云备份尚未接通。本地自动保存和下方的文件导出、导入可以正常使用。</p>:<>
      {!connected&&<div className="cloud-records__consent"><h3>首次使用：创建档案</h3><label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>我了解：云备份会把加密档案存入 Cloudflare，恢复码由我自己保管；丢失后不能通过邮箱找回。未开启时不会上传札记。</label><button className="button" disabled={!consent||busy} onClick={()=>run(async()=>{setNewCode(await createCloudArchive());})}>创建档案并生成恢复码</button></div>}
      {newCode&&<div className="cloud-records__key"><strong>请立即另存这串恢复码，它相当于档案钥匙</strong><textarea readOnly aria-label="新档案恢复码" value={newCode} onFocus={e=>e.target.select()}/><p>不要发到聊天、公开反馈或 GitHub。拿到它的人能够读取和删除这份档案。</p><button onClick={()=>{const url=URL.createObjectURL(new Blob([`文献学实验室 · 私人档案恢复码\n\n${newCode}\n\n请私下保存。恢复码不能撤回；不要公开。`],{type:"text/plain;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download="文献学实验室-私人恢复码.txt";link.click();URL.revokeObjectURL(url);}}>下载恢复码</button><button onClick={()=>setNewCode("")}>我已另行保存，隐藏恢复码</button></div>}
      {connected&&<div className="cloud-records__actions"><button disabled={busy} onClick={()=>run(syncCloudArchive)}>现在备份</button><button disabled={busy} onClick={()=>run(restorePreview)}>比较云端与本机记录</button><button disabled={busy} onClick={()=>{if(window.confirm("只停止此设备的云备份；本机和云端档案均不删除。继续吗？")){disconnectCloudArchive();setNewCode("");refresh();}}}>停止此设备备份</button><button disabled={busy} onClick={()=>run(async()=>{if(!window.confirm("永久删除这份云端档案？本机学习记录仍保留。此操作不可撤销。"))return;await deleteCloudArchive();setNewCode("");setPreview(null);})}>删除云端档案</button></div>}
      <details className="cloud-records__restore" open={!connected}><summary>已有恢复码？在此设备登录</summary><p>粘贴完整恢复码。系统会先展示记录数量，未经确认不会替换本机内容。</p><label>恢复码<input type="password" autoComplete="off" spellCheck={false} value={code} onChange={e=>setCode(e.target.value)} maxLength={110}/></label><button disabled={busy||!validRecoveryCode(code)} onClick={()=>run(restorePreview)}>读取档案概况</button></details>
      {preview&&<div className="cloud-records__compare"><h3>请选择要继续使用的档案</h3><p>本机：{localSummary}</p><p>云端：{summary(preview.remote.payload)}。更新于 {new Date(preview.remote.updatedAt).toLocaleString("zh-CN")}。</p><p>系统不合并、不判断哪份更好。替换前会保留安全副本，也建议先下载两份。</p><div className="cloud-records__actions"><button onClick={()=>{const storage=browserStorage();if(storage)download(collectLearningArchive(storage),"本机学习档案.json");}}>下载本机档案</button><button onClick={()=>download(preview.remote.payload,"云端学习档案.json")}>下载云端档案</button><button disabled={busy} onClick={()=>run(async()=>{if(!window.confirm("用云端档案替换本机学习记录，并连接这份档案？替换前会保留本机安全副本。"))return;await restoreRemoteArchive(preview.code,preview.remote);setPreview(null);})}>使用云端这份</button><button disabled={busy} onClick={()=>run(async()=>{if(!window.confirm("用本机档案替换云端内容？替换前会保留云端安全副本。"))return;await replaceRemoteArchive(preview.code,preview.remote);setPreview(null);})}>使用本机这份</button><button onClick={()=>setPreview(null)}>暂不替换</button></div></div>}
      <p className={`cloud-records__status ${status.kind}`} role="status">{busy?"正在处理，请稍候……":status.message}</p>
    </>}
    {safeCopies&&<div className="cloud-records__actions"><button onClick={()=>{const copy=readLocalJson("wxlab-before-cloud-restore",null);if(copy)download(copy,"恢复前的本机档案.json");}}>下载恢复前的本机副本</button><button onClick={()=>{const copy=readLocalJson("wxlab-before-cloud-upload",null);if(copy)download(copy,"替换前的云端档案.json");}}>下载替换前的云端副本</button></div>}
    <p className="cloud-records__footnote">记录在浏览器内加密后上传，云端不保存恢复码或可读札记。它不是实名账号，也不能用来统计真实人数。免费额度用尽或网络不通时，云备份可能暂停，本地学习仍可继续。</p>
  </section>;
}
