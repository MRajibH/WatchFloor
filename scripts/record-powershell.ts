/**
 * Asks a real PowerShell what it answers to every line in tests/unit/powershell-snippets.txt,
 * and writes the answers next to it. The tests compare the practice PowerShell with them.
 *
 * Use: node scripts/record-powershell.ts /path/to/pwsh
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const pwsh = process.argv[2];
if (!pwsh) { console.error('Use: node scripts/record-powershell.ts /path/to/pwsh'); process.exit(1); }
const dir = join(import.meta.dirname, '../tests/unit');
const lines = readFileSync(join(dir, 'powershell-snippets.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('# '));
const files = JSON.parse(readFileSync(join(dir, 'powershell-files.json'), 'utf8')) as Record<string, string>;
const work = mkdtempSync(join(tmpdir(), 'wf-pwsh-'));
writeFileSync(join(work, 'in.json'), JSON.stringify({ files, lines: lines.map((l) => l.replaceAll('¶', '\n')) }));

// Each line gets its own session and its own folder, so that none can disturb the next.
writeFileSync(join(work, 'ask.ps1'), `
$ErrorActionPreference = 'Stop'
$us = [cultureinfo]'en-US'
[cultureinfo]::DefaultThreadCurrentCulture = $us
[cultureinfo]::DefaultThreadCurrentUICulture = $us
$in = Get-Content (Join-Path $PSScriptRoot in.json) -Raw | ConvertFrom-Json -AsHashtable
$n = 0
$answers = foreach ($line in $in.lines) {
  $n++
  $home2 = New-Item -ItemType Directory (Join-Path $PSScriptRoot "s$n")
  foreach ($f in $in.files.Keys) { $path = Join-Path $home2 $f; New-Item -ItemType Directory -Force (Split-Path $path) | Out-Null; [IO.File]::WriteAllText($path, $in.files[$f]) }
  $ps = [powershell]::Create()
  [void]$ps.AddScript('$PSStyle.OutputRendering = "PlainText"; Set-Location $args[0]; [cultureinfo]::CurrentCulture = "en-US"').AddArgument([string]$home2)
  [void]$ps.Invoke(); $ps.Commands.Clear(); $ps.Streams.ClearStreams()
  $errors = @()
  $out = ''
  try { [void]$ps.AddScript($line).AddCommand('Out-String').AddParameter('Width', 118); $out = -join $ps.Invoke() } catch { $errors += [string]$_.Exception.InnerException.Message }
  $errors += @($ps.Streams.Error | ForEach-Object { [string]$_.Exception.Message })
  [ordered]@{ line = $line; out = $out.Replace([string]$home2, '~'); errors = @($errors | ForEach-Object { $_.Replace([string]$home2, '~') }) }
  $ps.Dispose()
}
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'out.json'), ([ordered]@{ version = [string]$PSVersionTable.PSVersion; answers = @($answers) } | ConvertTo-Json -Depth 5))
`);
const run = spawnSync(pwsh, ['-NoProfile', '-NoLogo', '-NonInteractive', '-File', join(work, 'ask.ps1')], { encoding: 'utf8', timeout: 110_000, env: { ...process.env, POWERSHELL_TELEMETRY_OPTOUT: '1', POWERSHELL_UPDATECHECK: 'Off', LC_ALL: 'en_US.UTF-8', TERM: 'dumb' } });
if (run.status !== 0) { console.error(run.stdout, run.stderr); process.exit(1); }
const answers = JSON.parse(readFileSync(join(work, 'out.json'), 'utf8')) as { version: string; answers: unknown[] };
writeFileSync(join(dir, 'powershell-answers.json'), `${JSON.stringify(answers, null, 1)}\n`);
console.log(`${answers.answers.length} answers from PowerShell ${answers.version}`);
