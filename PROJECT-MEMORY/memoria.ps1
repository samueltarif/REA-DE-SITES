# Atalho PowerShell da memoria permanente. Uso: .\memoria.ps1 status
$py = if ($env:REA_PYTHON) { $env:REA_PYTHON } elseif (Test-Path 'C:\Python314\python.exe') { 'C:\Python314\python.exe' } else { 'python' }
& $py -X utf8 (Join-Path $PSScriptRoot 'scripts\memoria.py') @args
exit $LASTEXITCODE
