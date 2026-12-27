/** Short names, and the commands they stand for. */
export const aliases: Record<string, string> = {
  ls: 'Get-ChildItem', dir: 'Get-ChildItem', gci: 'Get-ChildItem', cd: 'Set-Location', chdir: 'Set-Location', sl: 'Set-Location', pwd: 'Get-Location', gl: 'Get-Location', cat: 'Get-Content', type: 'Get-Content', gc: 'Get-Content', gi: 'Get-Item', gp: 'Get-ItemProperty', sp: 'Set-ItemProperty',
  cp: 'Copy-Item', copy: 'Copy-Item', mv: 'Move-Item', move: 'Move-Item', rm: 'Remove-Item', del: 'Remove-Item', rmdir: 'Remove-Item', ri: 'Remove-Item', md: 'New-Item', ni: 'New-Item', ren: 'Rename-Item',
  ps: 'Get-Process', gps: 'Get-Process', kill: 'Stop-Process', spps: 'Stop-Process', gsv: 'Get-Service', sasv: 'Start-Service', spsv: 'Stop-Service', gcim: 'Get-CimInstance',
  '?': 'Where-Object', where: 'Where-Object', '%': 'ForEach-Object', foreach: 'ForEach-Object', select: 'Select-Object', sort: 'Sort-Object', group: 'Group-Object', measure: 'Measure-Object', gm: 'Get-Member', ft: 'Format-Table', fl: 'Format-List', compare: 'Compare-Object', diff: 'Compare-Object', tee: 'Tee-Object',
  echo: 'Write-Output', write: 'Write-Output', cls: 'Clear-Host', clear: 'Clear-Host', man: 'Get-Help', gcm: 'Get-Command', gal: 'Get-Alias', h: 'Get-History', history: 'Get-History', sls: 'Select-String', epcsv: 'Export-Csv', ipcsv: 'Import-Csv', sleep: 'Start-Sleep', iwr: 'Invoke-WebRequest', irm: 'Invoke-RestMethod', iex: 'Invoke-Expression', curl: 'Invoke-WebRequest', wget: 'Invoke-WebRequest',
};
