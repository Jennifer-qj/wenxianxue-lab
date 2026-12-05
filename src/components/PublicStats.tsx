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
      if(!Number.isInteger(data.archives)||data.archives<0||!Number.isInteger(data.views)||data.views<0||typeof data.since!=="string")throw Error();
      setStats(data);setMessage("");
    }).catch(()=>{if(!controller.signal.aborted)setMessage("统计暂时读取失败，稍后刷新即可；不影响阅读和保存。");});
    return()=>controller.abort();
  },[]);
  return <section id="public-stats" className="public-panel public-stats" aria-label="项目使用统计">
    <p className="eyebrow">公开使用统计</p>
    <h2>档案与访问</h2>
    {stats?<><dl><div><dt>现存云档案</dt><dd>{stats.archives.toLocaleString("zh-CN")} <small>份</small></dd><small>已创建且未删除的匿名学习档案</small></div><div><dt>页面访问</dt><dd>{stats.views.toLocaleString("zh-CN")} <small>次</small></dd><small>仅累计同意统计后的页面浏览</small></div></dl><p>访问统计起始：{stats.since}。本站没有实名注册，也不跟踪独立访客；一人可能创建多份档案或访问多次。</p></>:<p role="status">{message}</p>}
    {API_URL&&<label><input type="checkbox" checked={allowed} onChange={e=>{const selected=e.target.checked;const result=writeLocalJson("wxlab-visit-consent",selected);if(result.ok){setAllowed(selected);window.dispatchEvent(new Event("wxlab-visit-consent-changed"));}else setMessage("未能保存统计偏好，当前未作更改。");}}/>允许将我的页面访问计入匿名次数（可随时取消；不发送札记、页面地址或设备标识）</label>}
    {message&&stats&&<p role="status">{message}</p>}
  </section>;
}
