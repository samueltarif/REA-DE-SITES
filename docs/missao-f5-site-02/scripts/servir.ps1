# Gera a versao de producao e serve em http://127.0.0.1:3150 (encerra somente o servidor aberto por este script).
$pidFile = "$env:TEMP\rea3150.pid"; Set-Location (Join-Path $PSScriptRoot "..\..\..\premium-react-engine")
if (Test-Path $pidFile) { try { Stop-Process -Id (Get-Content $pidFile) -Force -ErrorAction Stop } catch {} ; Start-Sleep 1 }
npm run build 2>&1 | Select-String "/industrial|Error|error|Compiled"
$p = Start-Process node -ArgumentList "node_modules/next/dist/bin/next start -p 3150 -H 127.0.0.1" -WorkingDirectory (Get-Location).Path -PassThru -WindowStyle Hidden
$p.Id | Out-File $pidFile -Encoding ascii; Start-Sleep 5
