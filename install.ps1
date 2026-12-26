# Installs or updates the Nako app for Windows. The real script lives in the repo.
#   irm https://nako.bot/install.ps1 | iex
& {
  $ErrorActionPreference = "Stop"
  # Older PowerShell downloads far slower while it draws progress, and may not offer TLS 1.2 by itself.
  $ProgressPreference = "SilentlyContinue"
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $Script = (Invoke-WebRequest "https://raw.githubusercontent.com/QuillDev/nako/develop/blood/windows/install.ps1" -UseBasicParsing).Content
  & ([scriptblock]::Create($Script))
}
