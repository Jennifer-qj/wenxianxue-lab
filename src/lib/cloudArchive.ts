import { applyLearningArchive, collectLearningArchive, isLearningKey, MAX_ARCHIVE_BYTES, parseLearningArchive, type LearningArchivePayload } from "./archiveTransfer";
import { browserStorage, readLocalJson, writeLocalJson, removeLocalValue } from "./localData";

export const CLOUD_KEY = "wxlab-cloud-credentials";
export const CLOUD_EVENT = "wxlab-cloud-status";
export const API_URL = (import.meta.env.PUBLIC_ARCHIVE_API_URL || "").replace(/\/$/, "");
const te = new TextEncoder();
type Credentials = { code: string; revision: number; fingerprint: string; syncedAt: string };
export type CloudStatus = { kind: "local" | "ready" | "syncing" | "synced" | "conflict" | "error"; message: string };
export type RemoteArchive = { payload: LearningArchivePayload; revision: number; updatedAt: string };
let syncing = false;
let conflict = false;
let suspended = 0;

function announce(status: CloudStatus) { if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(CLOUD_EVENT, {detail:status})); }
function base64(bytes: Uint8Array): string {
  let binary = "";
  for (let i=0; i<bytes.length; i+=8192) binary += String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
}
function unbase64(text: string): Uint8Array<ArrayBuffer> { return Uint8Array.from(atob(text.replace(/-/g,"+").replace(/_/g,"/")), c=>c.charCodeAt(0)); }
async function digest(text: string) { return new Uint8Array(await crypto.subtle.digest("SHA-256", te.encode(text))); }
export function normalizeRecoveryCode(code: string): string { return code.trim().replace(/-/g,"").toLowerCase(); }
export function validRecoveryCode(code: string): boolean { return /^wx1_[a-f0-9]{64}$/.test(normalizeRecoveryCode(code)); }
export function generateRecoveryCode(): string {
  return "wx1_" + [...crypto.getRandomValues(new Uint8Array(32))].map(v=>v.toString(16).padStart(2,"0")).join("");
}
async function encryptionKey(code: string) {
  return crypto.subtle.importKey("raw", await digest(`wxlab:encryption:v1:${normalizeRecoveryCode(code)}`), "AES-GCM", false, ["encrypt","decrypt"]);
}
export async function authorizationToken(code: string): Promise<string> {
  if (!validRecoveryCode(code)) throw new Error("恢复码格式不正确，请粘贴完整恢复码。");
  return "wxa_" + base64(await digest(`wxlab:authorization:v1:${normalizeRecoveryCode(code)}`));
}
export async function encryptArchive(payload: LearningArchivePayload, code: string): Promise<string> {
  if (!validRecoveryCode(code)) throw new Error("恢复码格式不正确。");
  const plaintext = te.encode(JSON.stringify(payload));
  if (plaintext.byteLength > 512000) throw new Error("档案超过云备份的 500KB 限制，请先导出文件备份；本地档案不会被删除。");
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:te.encode("wxlab-learning-archive-v1")}, await encryptionKey(code), plaintext);
  return `v1.${base64(iv)}.${base64(new Uint8Array(ciphertext))}`;
}
export async function decryptArchive(ciphertext: string, code: string): Promise<LearningArchivePayload> {
  const [version,iv,data] = ciphertext.split(".");
  if (version!=="v1" || !iv || !data || ciphertext.length > MAX_ARCHIVE_BYTES) throw new Error("云端档案格式不受支持。");
  let plain;
  try {plain = await crypto.subtle.decrypt({name:"AES-GCM",iv:unbase64(iv),additionalData:te.encode("wxlab-learning-archive-v1")}, await encryptionKey(code), unbase64(data));}
  catch {throw new Error("无法解密档案，请检查恢复码是否完整。当前记录未被修改。");}
  return parseLearningArchive(new TextDecoder().decode(plain)).payload;
}
async function fingerprint(payload: LearningArchivePayload): Promise<string> {
  const {exportedAt: _, ...content} = payload;
  return base64(await digest(JSON.stringify(content)));
}
export function cloudCredentials(): Credentials | null {
  const value = readLocalJson<Credentials | null>(CLOUD_KEY, null);
  return value && validRecoveryCode(value.code) && Number.isInteger(value.revision) && value.revision > 0 ? value : null;
}
async function request(code: string, method: string, revision?: number, ciphertext?: string) {
  if (!API_URL) throw new Error("云备份服务尚未配置；本地保存和文件备份可正常使用。");
  const response = await fetch(`${API_URL}/v1/archive`, {
    method, signal: AbortSignal.timeout(18000), cache:"no-store",
    headers:{Authorization:`Bearer ${await authorizationToken(code)}`, ...(revision!==undefined?{"If-Match":String(revision)}:{}), ...(ciphertext?{"Content-Type":"application/json"}:{})},
    ...(ciphertext?{body:JSON.stringify({ciphertext})}:{}),
  });
  if (response.status === 409) {conflict = true; throw new Error("云端记录已被另一设备更新，自动备份已暂停。请在学习进度页比较两份记录后选择，系统不会覆盖任何一份。");}
  if (response.status === 404) throw new Error("没有找到这份档案，请检查恢复码；本机内容没有改变。");
  if (!response.ok) throw new Error(`云备份暂不可用（${response.status}），学习记录仍保存在此浏览器。`);
  return response.json();
}
export async function fetchRemoteArchive(code: string): Promise<RemoteArchive> {
  const result = await request(code,"GET");
  if (!Number.isInteger(result.revision) || typeof result.ciphertext!=="string") throw new Error("云端返回格式不正确，未修改本机记录。");
  return {payload:await decryptArchive(result.ciphertext,code),revision:result.revision,updatedAt:result.updated_at};
}
export async function createCloudArchive(): Promise<string> {
  const storage = browserStorage(); if (!storage) throw new Error("浏览器拒绝保存，请先允许本地存储。");
  const code = generateRecoveryCode();
  const payload = collectLearningArchive(storage);
  const result = await request(code,"PUT",0,await encryptArchive(payload,code));
  const saved=writeLocalJson(CLOUD_KEY,{code,revision:result.revision,fingerprint:await fingerprint(payload),syncedAt:result.updated_at}).ok;
  conflict = false; announce({kind:saved?"synced":"error",message:saved?"云备份已建立。请立即另存恢复码。":"云端已创建，但浏览器未能保存连接信息；请立即下载下方恢复码。本地自动备份尚未开启。"});
  return code;
}
export async function restoreRemoteArchive(code: string, remote: RemoteArchive): Promise<void> {
  const storage = browserStorage(); if (!storage) throw new Error("浏览器未开放本地存储。");
  const previous = collectLearningArchive(storage);
  if (!writeLocalJson("wxlab-before-cloud-restore",previous).ok) throw new Error("无法保存本机安全副本，已取消恢复。请先导出档案并检查剩余空间。");
  suspended++;
  try {
    if (!applyLearningArchive(remote.payload,storage)) throw new Error("恢复失败，已尽量回滚；本机安全副本仍保留。");
    if (!writeLocalJson(CLOUD_KEY,{code:normalizeRecoveryCode(code),revision:remote.revision,fingerprint:await fingerprint(remote.payload),syncedAt:remote.updatedAt}).ok) throw new Error("档案已恢复，但未能保存连接信息；请保管恢复码并重新连接。");
    conflict = false;
    ["wxlab-library-updated","wxlab-progress-updated","wxlab-chapter-journey-updated","wxlab-archive-restored"].forEach(name=>window.dispatchEvent(new CustomEvent(name)));
    announce({kind:"synced",message:"云端档案已恢复；恢复前的本机副本仍可下载。"});
  } finally {suspended--;}
}
export async function replaceRemoteArchive(code: string, remote: RemoteArchive): Promise<void> {
  const storage=browserStorage(); if (!storage) throw new Error("浏览器未开放本地存储。");
  if (!writeLocalJson("wxlab-before-cloud-upload",remote.payload).ok) throw new Error("未能保存云端安全副本，已取消替换。请先导出两份记录。");
  const payload=collectLearningArchive(storage);
  const result=await request(code,"PUT",remote.revision,await encryptArchive(payload,code));
  if (!writeLocalJson(CLOUD_KEY,{code:normalizeRecoveryCode(code),revision:result.revision,fingerprint:await fingerprint(payload),syncedAt:result.updated_at}).ok) throw new Error("备份已上传，但连接状态未能写入。请保管恢复码。");
  conflict=false; announce({kind:"synced",message:"已用本机档案更新云端；替换前的云端副本仍可下载。"});
}
export async function syncCloudArchive(): Promise<void> {
  if (syncing || conflict || suspended || !API_URL) return;
  const credentials = cloudCredentials(), storage=browserStorage(); if(!credentials || !storage) return;
  syncing = true;
  try {
    const payload=collectLearningArchive(storage), hash=await fingerprint(payload);
    if (hash===credentials.fingerprint) return;
    announce({kind:"syncing",message:"正在加密备份……"});
    const result=await request(credentials.code,"PUT",credentials.revision,await encryptArchive(payload,credentials.code));
    if (cloudCredentials()?.code!==credentials.code) return; // Stopping/changing this device's connection wins over an in-flight request.
    if (!writeLocalJson(CLOUD_KEY,{...credentials,revision:result.revision,fingerprint:hash,syncedAt:result.updated_at}).ok) throw new Error("云端已保存，但本机连接状态未能写入，请先导出文件备份。");
    announce({kind:"synced",message:`最近备份：${new Date(result.updated_at).toLocaleString("zh-CN")}`});
  } catch(error) {announce({kind:conflict?"conflict":"error",message:error instanceof Error?error.message:"网络异常，稍后可重试。"});}
  finally {syncing=false;}
}
export function disconnectCloudArchive() {removeLocalValue(CLOUD_KEY); conflict=false; announce({kind:"local",message:"已停止此设备的云备份，本地记录未删除。"});}
export async function deleteCloudArchive() {
  const credentials=cloudCredentials(); if (!credentials) return;
  await request(credentials.code,"DELETE",credentials.revision); disconnectCloudArchive();
}
export function startCloudAutoSync(): () => void {
  if (!API_URL || typeof window==="undefined") return ()=>{};
  let timer:number|undefined;
  const schedule = (event?:Event) => {
    if (event instanceof CustomEvent && !isLearningKey(event.detail?.key || "")) return;
    if (suspended || !cloudCredentials()) return;
    window.clearTimeout(timer); timer=window.setTimeout(()=>void syncCloudArchive(),12000);
  };
  window.addEventListener("wxlab-storage-updated",schedule);
  window.addEventListener("online",schedule);
  let counted=false;
  const countVisit=()=>{
    if(counted||navigator.doNotTrack==="1"||readLocalJson<boolean>("wxlab-visit-consent",false)!==true)return;
    counted=true;
    void fetch(`${API_URL}/v1/visit`,{method:"POST",signal:AbortSignal.timeout(8000)}).catch(()=>{});
  };
  window.addEventListener("wxlab-visit-consent-changed",countVisit);
  countVisit();
  schedule();
  return ()=>{window.clearTimeout(timer);window.removeEventListener("wxlab-storage-updated",schedule);window.removeEventListener("online",schedule);window.removeEventListener("wxlab-visit-consent-changed",countVisit);};
}
