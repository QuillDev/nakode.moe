# Installs the Nako app for Windows, or replaces the one that is there.
#   irm https://nako.bot/install.ps1 | iex
& {
  $ErrorActionPreference = "Stop"
  # Older PowerShell downloads far slower while it draws progress, and may not offer TLS 1.2 by itself.
  $ProgressPreference = "SilentlyContinue"
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $Setup = Join-Path ([IO.Path]::GetTempPath()) "Nako-Setup-$([guid]::NewGuid().ToString('N')).exe"
  try {
    Write-Host "nako: downloading..."
    Invoke-WebRequest "https://github.com/QuillDev/nako/releases/download/blood-windows-nightly/Nako-Setup.exe" -OutFile $Setup -UseBasicParsing
    Write-Host "nako: installing..."
    # -Wait would also wait for Nako itself, which setup opens. Reading the handle keeps the exit code.
    $Run = Start-Process $Setup -PassThru
    $null = $Run.Handle
    $Run.WaitForExit()
    if ($Run.ExitCode -ne 0) { throw "nako: setup stopped with code $($Run.ExitCode)" }
    Write-Host "nako: installed. You can find it in the Start menu."
  } finally { Remove-Item $Setup -Force -ErrorAction SilentlyContinue }
}
