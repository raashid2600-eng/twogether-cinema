param(
    [string]$InputFile = ""
)

$ErrorActionPreference = 'Stop'
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$Ffmpeg = Join-Path $RootDir "bin\ffmpeg.exe"

if (-not (Test-Path $Ffmpeg)) {
    $cmd = Get-Command ffmpeg -ErrorAction SilentlyContinue
    if ($cmd) { $Ffmpeg = $cmd.Source }
}
$LocalFfmpeg = Join-Path $env:LOCALAPPDATA "TwoGether\ffmpeg\ffmpeg.exe"
if (-not (Test-Path $Ffmpeg) -and (Test-Path $LocalFfmpeg)) {
    $Ffmpeg = $LocalFfmpeg
}

if (-not $Ffmpeg -or -not (Test-Path $Ffmpeg)) {
    Write-Host ""
    Write-Host "  First-time setup: downloading ffmpeg (~110 MB)..." -ForegroundColor Cyan
    $destDir = Split-Path -Parent $LocalFfmpeg
    New-Item -ItemType Directory -Force -Path $destDir | Out-Null
    $zip = Join-Path $env:TEMP "twogether-ffmpeg.zip"
    Invoke-WebRequest -Uri "https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip" -OutFile $zip -UseBasicParsing
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [System.IO.Compression.ZipFile]::OpenRead($zip)
    foreach ($entry in $archive.Entries) {
        if ($entry.Name -eq "ffmpeg.exe") {
            [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $LocalFfmpeg, $true)
            break
        }
    }
    $archive.Dispose()
    Remove-Item $zip -Force -ErrorAction SilentlyContinue
    $Ffmpeg = $LocalFfmpeg
}

if (-not $InputFile -or -not (Test-Path $InputFile)) {
    Add-Type -AssemblyName System.Windows.Forms
    $dlg = New-Object System.Windows.Forms.OpenFileDialog
    $dlg.Title = "Select a movie to convert to browser-ready MP4"
    $dlg.Filter = "Video files (*.mkv;*.mp4;*.avi;*.mov;*.webm;*.m4v)|*.mkv;*.mp4;*.avi;*.mov;*.webm;*.m4v|All files (*.*)|*.*"
    if ($dlg.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
        exit 0
    }
    $InputFile = $dlg.FileName
}

$src = Get-Item $InputFile
$outPath = Join-Path $src.DirectoryName ($src.BaseName + ".browser.mp4")

Write-Host ""
Write-Host "  Converting: $($src.Name)" -ForegroundColor Cyan
Write-Host "  Output:     $outPath" -ForegroundColor Green
Write-Host ""

$encArgs = @("-c:v", "libx264", "-preset", "veryfast", "-crf", "22")
foreach ($pair in @(
    @("h264_nvenc", @("-c:v", "h264_nvenc", "-preset", "p4", "-cq", "24")),
    @("h264_qsv", @("-c:v", "h264_qsv", "-preset", "veryfast", "-global_quality", "24")),
    @("h264_amf", @("-c:v", "h264_amf", "-quality", "speed", "-rc", "cqp", "-qp_i", "23", "-qp_p", "23"))
)) {
    $enc = $pair[0]
    & $Ffmpeg -hide_banner -loglevel error -f lavfi -i "color=c=black:s=64x64:d=0.1" -pix_fmt yuv420p -c:v $enc -f null - 2>$null
    if ($LASTEXITCODE -eq 0) {
        $encArgs = $pair[1]
        Write-Host "  Using GPU hardware encoder: $enc" -ForegroundColor Yellow
        break
    }
}

$ffArgs = @(
    "-y", "-hide_banner", "-stats", "-loglevel", "warning",
    "-probesize", "5000000", "-analyzeduration", "5000000",
    "-i", $src.FullName,
    "-map", "0:v:0", "-map", "0:a:0?",
    "-vf", "format=yuv420p"
) + $encArgs + @(
    "-maxrate", "3200k", "-bufsize", "6400k",
    "-c:a", "aac", "-b:a", "160k", "-ac", "2",
    "-movflags", "+faststart",
    $outPath
)

& $Ffmpeg @ffArgs

if ($LASTEXITCODE -eq 0 -and (Test-Path $outPath)) {
    Write-Host ""
    Write-Host "  DONE! Saved universal browser MP4:" -ForegroundColor Green
    Write-Host "  $outPath" -ForegroundColor White
    Write-Host "  (Load this file in Local File Sync on TwoGether!)" -ForegroundColor Gray
} else {
    Write-Host "  Conversion failed with exit code $LASTEXITCODE." -ForegroundColor Red
}
