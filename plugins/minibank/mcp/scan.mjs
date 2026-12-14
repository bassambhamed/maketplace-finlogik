import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { resolve, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const fee = 'src/MiniBank.Transfers/Domain/TransferFeeCalculator.cs';
const service = 'src/MiniBank.Transfers/Application/TransferService.cs';
const expected = {
  'MB-001': [fee, 'decimal-fee'],
  'MB-002': [fee, 'fee-rounding'],
  'MB-003': [service, 'debit-not-found']
};
const hash = s => createHash('sha256').update(s).digest('hex');
function read(root,relative) {
  const file = resolve(root, relative);
  if (realpathSync(file) !== file) throw Error('Lien symbolique refusé');
  const stat = statSync(file);
  if (!stat.isFile() || stat.size > 512 * 1024) throw Error('Source invalide ou trop volumineuse');
  return readFileSync(file,'utf8');
}

export function catalog() {
  const raw = read(plugin,'codescene-minibank.json');
  const data = JSON.parse(raw);
  if (data.rules?.length !== 3 || new Set(data.rules.map(r=>r.id)).size !== 3 ||
      !data.version || data.rules.some(r => !Object.hasOwn(expected,r.id) ||
      r.severity !== 'BLOCKER' || r.file !== expected[r.id][0] || r.detector !== expected[r.id][1] ||
      !r.title || !r.contract || !r.remediation || !r.acceptance?.length))
    throw Error('Référentiel incomplet ou incompatible avec les trois détecteurs du TP');
  return {...data, catalogSha256:hash(raw)};
}

// Masquer les commentaires et chaînes C# simples en préservant les positions.
// Les constructions inconnues nécessitent une revue, jamais une validation implicite.
function mask(s) {
  return s.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|@"(?:""|[^"])*"|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,
    m=>m.replace(/[^\n]/g,' '));
}
function inspect(detector,raw) {
  const code = mask(raw);
  const unknown = {status:'REVIEW', reason:'Structure non reconnue. Vérifier manuellement le contrat et les tests.'};
  const result = (status,offset) => ({
    status, line:code.slice(0,offset).split('\n').length
  });
  if (detector === 'debit-not-found') {
    const begin = /\bvar\s+debit\s*=\s*await\s+accounts\.DebitAsync\s*\([^;]*\);/.exec(code);
    if (!begin) return unknown;
    const tail = code.slice(begin.index + begin[0].length);
    const end = tail.search(/\b(?:accounts\.CreditAsync|store\.Add)\s*\(/);
    if (end < 0) return unknown;
    const guards = tail.slice(0,end);
    if (!/AccountOperationStatus\s*\.\s*NotFound\b/.test(guards))
      return result('OPEN',begin.index);
    const guard = /if\s*\(\s*debit\s*==\s*AccountOperationStatus\.NotFound\s*\)\s*\{?\s*return\s+Reject\s*\(\s*TransferError\.SourceAccountNotFound\s*\)\s*;/;
    return guard.test(guards) ? result('PASS',begin.index) : unknown;
  }
  const calc = /\b(?:var|decimal|double)\s+fee\s*=\s*(?:Math|decimal|Decimal)\.Round\s*\(([^;]*)\)\s*;/.exec(code);
  if (!calc || !/\bCompute\s*\(/.test(code) || !/CrossCurrencyRate/.test(calc[1])) return unknown;
  const args = calc[1].replace(/\s/g,'');
  const converted = /\((double|float)\)|Convert\.To(Double|Single)\(/.test(args);
  if (detector === 'decimal-fee') {
    if (converted || /^double/.test(calc[0])) return result('OPEN',calc.index);
    return /^(amount\*CrossCurrencyRate|CrossCurrencyRate\*amount),/.test(args) &&
      /\bdecimal\s+CrossCurrencyRate\s*=/.test(code) && /Compute\s*\(\s*decimal\s+amount\b/.test(code)
      ? result('PASS',calc.index) : unknown;
  }
  if (/,2,(?:System\.)?MidpointRounding\.AwayFromZero$/.test(args)) return result('PASS',calc.index);
  return /,2(?:,(?:System\.)?MidpointRounding\.\w+)?$/.test(args) ? result('OPEN',calc.index) : unknown;
}

export function scan(projectRoot) {
  if (!isAbsolute(projectRoot)) throw Error('Chemin absolu requis');
  const root = realpathSync(projectRoot);
  read(root,'MiniBank.slnx');
  read(root,'src/MiniBank.Transfers/MiniBank.Transfers.csproj');
  const {rules,version,catalogSha256} = catalog();
  const files = new Map();
  const checks = rules.map(({id,file,detector,title,severity,symbol}) => {
    const info = {id,file,title,severity,symbol};
    try {
      if (!files.has(file)) files.set(file,read(root,file));
      const source = files.get(file);
      return {...info,sha256:hash(source),...inspect(detector,source)};
    } catch(e) {
      return {...info,status:'REVIEW',reason:e.code || 'Fichier illisible ou lien refusé'};
    }
  });
  const totals = Object.fromEntries(['OPEN','PASS','REVIEW'].map(s=>[s,checks.filter(c=>c.status===s).length]));
  return {version,catalogSha256,scannedAt:new Date().toISOString(),totals,checks};
}
