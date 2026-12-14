import {readFileSync, realpathSync, existsSync, readdirSync} from 'node:fs';
import {resolve, dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

const base=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFileSync(p,'utf8');
const json=p=>JSON.parse(read(p));
const catalog=json(join(base,'.github/plugin/marketplace.json'));
const item=catalog.plugins.find(p=>p.name==='minibank');
assert.equal(catalog.name,'formation-copilot');
assert.equal(item.source,'./plugins/minibank');
const root=resolve(base,item.source);
const manifest=json(join(root,'plugin.json'));
const mcp=json(join(root,'mcp.json'));
assert.equal(manifest.name,item.name);
assert.equal(manifest.version,item.version,'Synchroniser les deux versions');
assert.equal(manifest.$schema,'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
assert.equal(mcp.$schema,'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json');
const server=mcp.mcpServers['minibank-quality'];
assert.equal(server.type,'stdio');
assert.equal(server.command,'node');
assert.deepEqual(server.args,['${PLUGIN_ROOT}/mcp/server.mjs']);
const skills=new Set();
for(const id of ['orchestrator','codescene','testeur']){
  const agent=join(root,'com.github.copilot/agents',id+'.agent.md');
  const md=read(agent);
  assert.equal(md.match(/^name: (\S+)/m)[1],id);
  const tools=JSON.parse(md.match(/^tools: (\[.*\])/m)[1]);
  assert.equal(tools.includes('agent'),id==='orchestrator');
  for(const name of JSON.parse(md.match(/^skills: (\[.*\])/m)[1])){
    const skill=read(join(root,'skills',name,'SKILL.md'));
    assert.equal(skill.match(/^name: (\S+)/m)[1],name);
    skills.add(name);
  }
  for(const [,link] of md.matchAll(/\]\(([^)]+)\)/g))assert.ok(existsSync(resolve(dirname(agent),link)),link);
}
assert.equal(skills.size,5);
assert.equal(readdirSync(join(root,'skills'),{withFileTypes:true}).filter(e=>e.isDirectory()).length,5);
const project=process.argv[2]?realpathSync(resolve(process.argv[2])):undefined;
const rpc=(id,method,params={})=>JSON.stringify({jsonrpc:'2.0',id,method,params});
const call=(id,name,args={})=>rpc(id,'tools/call',{name,arguments:args});
const requests=[
 rpc(1,'initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'verifier',version:'1'}}),
 rpc(undefined,'notifications/initialized'),rpc(2,'tools/list'),call(3,'list_rules'),
 call(4,'get_rule',{id:'MB-003'}),call(5,'scan_blockers',{}),
 call(6,'scan_blockers',{projectRoot:root})
];
if(project)requests.push(call(7,'scan_blockers',{projectRoot:project}));
const child=spawnSync(process.execPath,[join(root,'mcp/server.mjs')],{cwd:root,encoding:'utf8',input:requests.join('\n')+'\n',timeout:12000});
assert.equal(child.status,0,child.stderr||String(child.error));
const res=child.stdout.trim().split(/\r?\n/).map(s=>JSON.parse(s));
assert.equal(res.length,requests.length-1);
assert.equal(res[0].result.serverInfo.name,'minibank-quality');
assert.deepEqual(res[1].result.tools.map(t=>t.name),['list_rules','get_rule','scan_blockers']);
const payload=id=>{
 const msg=res.find(x=>x.id===id).result;
 assert.equal(msg.isError,false,msg.content[0].text);
 return JSON.parse(msg.content[0].text);
};
assert.equal(payload(3).rules.length,3);
assert.equal(payload(4).id,'MB-003');
assert.equal(res[4].error.code,-32602);
assert.ok(res[5].result.isError);
console.log('OK · '+catalog.name+' · minibank '+item.version+' · 3 profils · 5 skills · 3 outils MCP');
if(project){
 const scan=payload(7);
 assert.equal(scan.catalogSha256,payload(3).catalogSha256);
 assert.equal(scan.checks.length,3);
 for(const c of scan.checks)console.log(c.id,c.status,c.file,c.line??c.reason);
 console.log(scan.totals);
 if(scan.totals.REVIEW)process.exitCode=2;
}
