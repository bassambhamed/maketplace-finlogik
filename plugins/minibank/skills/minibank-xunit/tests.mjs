// Lancer depuis le dossier de la solution. Le plugin reste en lecture seule.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {copyFileSync, existsSync, mkdtempSync, rmSync, realpathSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const cwd=realpathSync(process.cwd());
for (const required of ['MiniBank.slnx','src/MiniBank.Transfers/MiniBank.Transfers.csproj']) {
  if (!existsSync(join(cwd,required))) throw Error('Lancer depuis application-minibank. Fichier absent : '+required);
}
const tmp=mkdtempSync(join(realpathSync(tmpdir()),'minibank-xunit-'));
const project='MiniBank.Lab.Tests.csproj';
function dotnet(...args) {
  console.log('dotnet',...args);
  const proc=spawnSync('dotnet',args,{cwd,stdio:'inherit',env:{...process.env,MiniBankRoot:cwd}});
  if (proc.error) throw proc.error;
  return proc.status??1;
}
try {
  for(const file of [project,'ContratsTests.cs']) {
    copyFileSync(fileURLToPath(new URL(file,import.meta.url)),join(tmp,file));
  }
  const path=join(tmp,project);
  process.exitCode=dotnet('build',path,'-m:1','-p:UseSharedCompilation=false','--nologo') ||
    dotnet('run','--no-build','--project',path,'--','-noColor','-verbose');
} finally {
  rmSync(tmp,{recursive:true,force:true});
}
