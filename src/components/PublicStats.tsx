import { useEffect, useState } from "react";
import { API_URL } from "../lib/cloudArchive";
import { countPageView } from "../lib/publicVisits";

export default function PublicStats() {
  const [stats,setStats]=useState<{archives:number;views:number;since:string}|null>(null);
  const [message,setMessage]=useState("正在读取统计……");
  useEffect(()=>{
    if(!API_URL){setMessage("访问统计尚未接通，不显示估算人数。");return;}
    const controller=new AbortController();
    countPageView().then(()=>fetch(`${API_URL}/v1/stats`,{signal:controller.signal,credentials:"omit",referrerPolicy:"no-referrer"})).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
      if(!Number.isInteger(data.archives)||data.archives<0||!Number.isInteger(data.views)||data.views<0||typeof data.since!=="string")throw Error();
      setStats(data);setMessage("");
    }).catch(()=>{if(!controller.signal.aborted)setMessage("统计暂时读取失败，稍后刷新即可；不影响阅读和保存。");});
    return()=>controller.abort();
  },[]);
  return <section id="public-stats" className="public-panel public-stats" aria-label="项目使用统计">
    <p className="eyebrow">公开使用统计</p>
    <h2>档案与访问</h2>
    {stats?<><dl><div><dt>现存云档案</dt><dd>{stats.archives.toLocaleString("zh-CN")} <small>份</small></dd><small>已创建且未删除的学习档案</small></div><div><dt>页面访问</dt><dd>{stats.views.toLocaleString("zh-CN")} <small>次</small></dd><small>成功送达的浏览计数</small></div></dl><p>历史统计起始：{stats.since}，2026-12-06 起由手动允许改为自动尝试计数，旧记录保留。访问次数和档案数都不是独立用户人数。</p></>:<p role="status">{message}</p>}
    <p>打开或刷新页面时，浏览器会尝试发送一次无正文的计数请求；只累计次数，不发送札记、页面路径或设备标识。不使用统计 Cookie。</p>
    <details><summary>查看界面示例（非实时数据）</summary><p>示例：云档案 22 份、页面访问 134 次。示例不计入上方统计。</p></details>
  </section>;
}
