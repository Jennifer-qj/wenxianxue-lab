import { describe, it, expect, beforeEach } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../cloudflare/worker.mjs';
import { authorizationToken, generateRecoveryCode, encryptArchive, decryptArchive, validRecoveryCode } from '../src/lib/cloudArchive';
import { parseLearningArchive } from '../src/lib/archiveTransfer';

const payload = parseLearningArchive(JSON.stringify({version:5,progress:{unit:{completed:true}},wrongBook:{},library:{notes:{test:{text:'这是私人札记'}},bookmarks:{},recent:[]}})).payload;

describe('私人档案加密与恢复码',()=>{
  it('生成高熵恢复码，并把服务凭据与加密密钥分开',async()=>{
    const code=generateRecoveryCode();
    expect(validRecoveryCode(code)).toBe(true);
    expect(generateRecoveryCode()).not.toBe(code);
    const token=await authorizationToken(code);
    expect(token).toMatch(/^wxa_[A-Za-z0-9_-]{43}$/);
    expect(token).not.toContain(code);
  });
  it('加密可还原，但错误恢复码和篡改密文都无法解密',async()=>{
    const code=generateRecoveryCode();
    const encrypted=await encryptArchive(payload,code);
    expect(encrypted).not.toContain('私人札记');
    expect(await decryptArchive(encrypted,code)).toEqual(payload);
    expect(await encryptArchive(payload,code)).not.toBe(encrypted);
    await expect(decryptArchive(encrypted,generateRecoveryCode())).rejects.toThrow('无法解密');
    const pieces=encrypted.split('.');pieces[2]=(pieces[2][0]==='A'?'B':'A')+pieces[2].slice(1);
    await expect(decryptArchive(pieces.join('.'),code)).rejects.toThrow('无法解密');
  });
});

describe('Worker 使用真实 SQLite 验证隔离与冲突',()=>{
  let env;
  beforeEach(()=>{
    const sqlite=new DatabaseSync(':memory:');
    sqlite.exec(readFileSync(new URL('../cloudflare/migrations/0001_learning_archives.sql',import.meta.url),'utf8'));
    env={ALLOWED_ORIGINS:'https://jennifer-qj.github.io',STATS_STARTED:'2026-12-05',DB:{prepare(sql){return{bind(...args){return{async first(){return sqlite.prepare(sql).get(...args)||null;},async run(){const result=sqlite.prepare(sql).run(...args);return{meta:{changes:Number(result.changes)}};}};},async first(){return sqlite.prepare(sql).get()||null;}};}}};
  });
  const call=(env,method,token,revision,body,path='/v1/archive')=>worker.fetch(new Request('https://records.example'+path,{method,headers:{Origin:'https://jennifer-qj.github.io',...(token?{Authorization:'Bearer '+token}:{}),...(revision!==undefined?{'If-Match':String(revision)}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
  it('创建、读回、条件更新；过期版本不能覆盖新档案',async()=>{
    const code=generateRecoveryCode(),token=await authorizationToken(code),ciphertext=await encryptArchive(payload,code);
    expect((await call(env,'PUT',token,0,{ciphertext})).status).toBe(200);
    const read=await(await call(env,'GET',token)).json();expect(read.revision).toBe(1);
    expect(await decryptArchive(read.ciphertext,code)).toEqual(payload);
    expect((await call(env,'PUT',token,1,{ciphertext})).status).toBe(200);
    expect((await call(env,'PUT',token,1,{ciphertext})).status).toBe(409);
    expect((await call(env,'DELETE',token,1)).status).toBe(409);
    expect((await call(env,'DELETE',token,2)).status).toBe(200);
  });
  it('其他恢复码看不到该档案，未认证和明文写入均拒绝',async()=>{
    const token=await authorizationToken(generateRecoveryCode());
    expect((await call(env,'GET',null)).status).toBe(401);
    expect((await call(env,'PUT',token,0,{ciphertext:'私人札记'})).status).toBe(400);
    const code=generateRecoveryCode();
    await call(env,'PUT',token,0,{ciphertext:await encryptArchive(payload,code)});
    expect((await call(env,'GET',await authorizationToken(generateRecoveryCode()))).status).toBe(404);
  });
  it('拒绝非白名单来源；统计不包含札记、凭据或真实用户数',async()=>{
    const bad=await worker.fetch(new Request('https://records.example/v1/stats',{headers:{Origin:'https://evil.example'}}),env);
    expect(bad.status).toBe(403);
    const stats=await(await call(env,'GET',null,undefined,undefined,'/v1/stats')).json();
    expect(stats).toEqual({archives:0,views:0,since:'2026-12-05',scope:'opt_in_page_views'});
    for(let i=0;i<2;i++) expect((await call(env,'POST',null,undefined,undefined,'/v1/visit')).status).toBe(200);
    expect((await (await call(env,'GET',null,undefined,undefined,'/v1/stats')).json()).views).toBe(2);
  });
});
