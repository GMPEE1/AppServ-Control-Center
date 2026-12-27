$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$command = "Set-Location -LiteralPath '$projectRoot'; npm run dev"
Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoExit', '-ExecutionPolicy', 'Bypass', '-Command', $command) -Verb RunAs -WorkingDirectory $projectRoot
