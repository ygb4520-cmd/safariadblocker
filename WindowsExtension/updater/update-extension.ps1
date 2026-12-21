# Downloads the latest GitHub release and copies it over this extension folder
# if it is newer. The extension then reloads itself (see background.js).
#   powershell -ExecutionPolicy Bypass -File update-extension.ps1

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"   # makes downloads much faster in Windows PowerShell
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

$Url = "https://github.com/ygb4520-cmd/safariadblocker/releases/latest/download/AdTrackerBlocker-Windows.zip"
$UpdaterDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ExtensionDir = Split-Path -Parent $UpdaterDir
$LogDir = Join-Path $UpdaterDir "logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$LogFile = Join-Path $LogDir "extension-update.log"
function Write-Log($msg) { "$(Get-Date -Format 's')  $msg" | Tee-Object -FilePath $LogFile -Append }

function Get-ExtVersion($dir) {
    [version](Get-Content (Join-Path $dir "manifest.json") -Raw | ConvertFrom-Json).version
}

$Temp = Join-Path $env:TEMP ("adblock-update-" + [guid]::NewGuid())
try {
    New-Item -ItemType Directory -Path $Temp | Out-Null
    $Zip = Join-Path $Temp "release.zip"
    $New = Join-Path $Temp "new"
    Invoke-WebRequest -Uri $Url -OutFile $Zip -UseBasicParsing
    Expand-Archive -Path $Zip -DestinationPath $New

    $have = Get-ExtVersion $ExtensionDir
    $latest = Get-ExtVersion $New
    if ($latest -le $have) { Write-Log "Up to date ($have)."; return }

    # manifest.json and rules\meta.json go last: they are what trigger a reload.
    $files = Get-ChildItem $New -Recurse -File |
        Sort-Object { $_.Name -in "manifest.json", "meta.json" }
    foreach ($file in $files) {
        $target = Join-Path $ExtensionDir $file.FullName.Substring((Get-Item $New).FullName.Length + 1)
        New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
        Copy-Item $file.FullName $target -Force
    }
    Write-Log "Updated $have -> $latest."

    # The release ships its own rules, so refresh them again if that task exists.
    if (Get-ScheduledTask -TaskName "AdTrackerBlockerRulesUpdate" -ErrorAction SilentlyContinue) {
        Start-ScheduledTask -TaskName "AdTrackerBlockerRulesUpdate"
    }
} catch {
    Write-Log "ERROR: $_"
    exit 1
} finally {
    Remove-Item $Temp -Recurse -Force -ErrorAction SilentlyContinue
}
