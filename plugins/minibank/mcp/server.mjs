import {createInterface} from 'node:readline';
import {catalog,scan} from './scan.mjs';

const versions = ['2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
const schema = (properties={})=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
const tools = [
  {name:'list_rules',description:'Lister les règles du TP MiniBank et la version du catalogue local.',inputSchema:schema()},
  {name:'get_rule',description:'Lire le contrat, la remédiation et les critères pour un identifiant MiniBank.',inputSchema:schema({id:{type:'string',enum:['MB-001','MB-002','MB-003']}})},
  {name:'scan_blockers',description:'Relire les deux sources MiniBank et évaluer les trois règles. OPEN, PASS ou REVIEW par règle.',inputSchema:schema({projectRoot:{type:'string',minLength:1,description:'Chemin absolu du dossier de travail MiniBank contenant MiniBank.slnx'}})}
].map(t=>({...t,annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}}));
const output = obj=>process.stdout.write(JSON.stringify(obj)+'\n');
let initialized = false;
function handle(req) {
  const {method,id,params={}} = req ?? {};
  const fail=(code,message)=>output({jsonrpc:'2.0',id:id??null,error:{code,message}});
  const ok=result=>output({jsonrpc:'2.0',id,result});
  if (req?.jsonrpc!=='2.0'||typeof method!=='string') return fail(-32600,'Invalid Request');
  if (id===undefined) return;
  if (method==='ping') return ok({});
  if (method==='initialize') {
    initialized=true;
    return ok({protocolVersion:versions.includes(params?.protocolVersion)?params.protocolVersion:versions[0],
      capabilities:{tools:{listChanged:false}},serverInfo:{name:'minibank-quality',version:'1.0.0'}});
  }
  if (!initialized) return fail(-32002,'Initialize first');
  if (method==='tools/list') return ok({tools});
  if (method!=='tools/call') return fail(-32601,'Method not found');
  const tool=tools.find(t=>t.name===params?.name);
  if (!tool) return fail(-32602,'Unknown tool');
  const args=params.arguments===undefined?{}:params.arguments;
  if (!args || typeof args!=='object' || Array.isArray(args) ||
      Object.keys(args).length!==tool.inputSchema.required.length ||
      (tool.name==='scan_blockers' && (typeof args.projectRoot!=='string' || !args.projectRoot.trim())) ||
      (tool.name==='get_rule' && !tool.inputSchema.properties.id.enum.includes(args.id)))
    return fail(-32602,'Invalid arguments');
  try {
    let payload;
    if (tool.name==='scan_blockers') payload=scan(args.projectRoot);
    else {
      const data=catalog();
      payload=tool.name==='get_rule'?data.rules.find(r=>r.id===args.id):
        {...data,rules:data.rules.map(({id,title,severity,file,symbol})=>({id,title,severity,file,symbol}))};
    }
    ok({content:[{type:'text',text:JSON.stringify(payload)}],isError:false});
  } catch {
    ok({content:[{type:'text',text:'Vérifier le chemin absolu de MiniBank, les fichiers de solution et le référentiel du plugin.'}],isError:true});
  }
}
for await (const line of createInterface({input:process.stdin,crlfDelay:Infinity})) {
  let req;
  try { req=JSON.parse(line); }
  catch { output({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}}); continue; }
  handle(req);
}
