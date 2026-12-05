import { useEffect, useState } from "react";
import { API_URL } from "../lib/cloudArchive";
import { readLocalJson, writeLocalJson } from "../lib/localData";

export default function PublicStats() {
  const [stats,setStats]=useState<{archives:number;views:number;since:string}|null>(null);
  const [message,setMessage]=useState("正在读取统计……"),[allowed,setAllowed]=useState(false);
  useEffect(()=>{
    setAllowed(readLocalJson<boolean>("wxlab-visit-consent",false)===true);
    if(!API_URL){setMessage("访问统计尚未接通，不显示估算人数。");return;}
    const controller=new AbortController();
    fetch(`${API_URL}/v1/stats`,{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
      if(!Number.isInteger(data.archives)||!Number.isInteger(data.views))throw Error();
      setStats(data);setMessage("");
    }).catch(()=>{if(!controller.signal.aborted)setMessage("统计暂时读取失败，稍后刷新即可；不影响阅读和保存。");});
    return()=>controller.abort();
  },[]);
  return <section id="public-stats" className="public-panel public-stats" aria-label="项目使用统计">
    <h2>使用记录</h2>
    {stats?<><dl><div><dt>云端学习档案</dt><dd>{stats.archives.toLocaleString("zh-CN")}</dd></div><div><dt>同意统计的页面访问</dt><dd>{stats.views.toLocaleString("zh-CN")}</dd></div></dl><p>统计起始：{stats.since}。档案数不等于注册人数或独立用户数；未同意统计的访问不计入，访问次数也不代表人数。</p></>:<p role="status">{message}</p>}
    {API_URL&&<label><input type="checkbox" checked={allowed} onChange={e=>{const selected=e.target.checked;const result=writeLocalJson("wxlab-visit-consent",selected);if(result.ok){setAllowed(selected);window.dispatchEvent(new Event("wxlab-visit-consent-changed"));}else setMessage("未能保存统计偏好，当前未作更改。");}}/>允许将我的页面访问计入匿名次数（可随时取消；不发送札记、页面地址或设备标识）</label>}
    {message&&stats&&<p role="status">{message}</p>}
  </section>;
}
