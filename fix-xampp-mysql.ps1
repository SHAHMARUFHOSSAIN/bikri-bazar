$ErrorActionPreference = "Continue"

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Bikri Bazar - Safe XAMPP MySQL Repair & Setup" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectDir

# 1. Locate XAMPP MySQL folder
$candidates = @("C:\xampp\mysql", "D:\xampp\mysql", "E:\xampp\mysql")
$mysqlRoot = $candidates | Where-Object { Test-Path (Join-Path $_ "bin\mysqld.exe") } | Select-Object -First 1

if (-not $mysqlRoot) {
  $custom = Read-Host "XAMPP MySQL folder not found in C/D/E:\xampp\mysql. Enter full path (e.g. F:\xampp\mysql)"
  if ($custom -and (Test-Path (Join-Path $custom "bin\mysqld.exe"))) {
    $mysqlRoot = $custom.TrimEnd("\")
  } else {
    Write-Host "ERROR: mysqld.exe not found. Please install or locate XAMPP first." -ForegroundColor Red
    exit 1
  }
}

$mysqldExe = Join-Path $mysqlRoot "bin\mysqld.exe"
$mysqlExe  = Join-Path $mysqlRoot "bin\mysql.exe"
$myIni     = Join-Path $mysqlRoot "bin\my.ini"
$dataDir   = Join-Path $mysqlRoot "data"
$backupDir = Join-Path $mysqlRoot "backup"
$errLog    = Join-Path $dataDir "mysql_error.log"

Write-Host "[1/5] Found XAMPP MySQL at: $mysqlRoot" -ForegroundColor Green

# 2. Stop lingering mysqld.exe processes and verify port 3306
Get-Process -Name "mysqld" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

$netstatExe = Join-Path $env:SystemRoot "System32\netstat.exe"
$portCheck = $null
try {
  $portCheck = Get-NetTCPConnection -LocalPort 3306 -State Listen -ErrorAction SilentlyContinue
} catch {}
if (-not $portCheck -and (Test-Path $netstatExe)) {
  $portCheck = & $netstatExe -ano | Select-String ":3306\s+.*LISTENING"
}
if ($portCheck) {
  Write-Host "WARNING: Port 3306 is still occupied by another process:" -ForegroundColor Yellow
  Write-Host ($portCheck | Out-String)
  Write-Host "Please stop that process/service in Services or Task Manager, then run this script again." -ForegroundColor Red
  exit 1
}

function Test-StartMysqld {
  $argsList = @("--defaults-file=`"$myIni`"", "--standalone")
  $proc = Start-Process -FilePath $mysqldExe -ArgumentList $argsList -WindowStyle Hidden -PassThru
  Start-Sleep -Seconds 4
  if (-not $proc.HasExited) {
    return $true
  }
  return $false
}

# 3. Try starting MySQL directly first
Write-Host "[2/5] Testing MySQL startup..." -ForegroundColor Yellow
$running = Test-StartMysqld

if (-not $running) {
  Write-Host "MySQL crashed on startup. Last lines of mysql_error.log:" -ForegroundColor Yellow
  if (Test-Path $errLog) {
    Get-Content $errLog -Tail 20 | ForEach-Object { Write-Host "  $_" -ForegroundColor DarkGray }
  }

  if (-not (Test-Path $backupDir)) {
    Write-Host "ERROR: XAMPP backup directory missing at $backupDir" -ForegroundColor Red
    exit 1
  }

  $ts = Get-Date -Format "yyyyMMdd_HHmmss"
  $safeBackup = Join-Path $mysqlRoot "data_backup_$ts"
  Write-Host "[3/5] Backing up current MySQL data to: $safeBackup" -ForegroundColor Cyan
  Copy-Item -Path $dataDir -Destination $safeBackup -Recurse -Force

  Write-Host "Restoring clean XAMPP system tables and existing databases..." -ForegroundColor Yellow
  Get-ChildItem -Path $dataDir -Force | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
  Copy-Item -Path (Join-Path $backupDir "*") -Destination $dataDir -Recurse -Force

  $systemDirs = @("mysql", "performance_schema", "phpmyadmin", "sys", "test")
  Get-ChildItem -Path $safeBackup -Directory | Where-Object { $_.Name -notin $systemDirs } | ForEach-Object {
    Copy-Item -Path $_.FullName -Destination (Join-Path $dataDir $_.Name) -Recurse -Force
  }
  $oldIbdata = Join-Path $safeBackup "ibdata1"
  if (Test-Path $oldIbdata) {
    Copy-Item -Path $oldIbdata -Destination (Join-Path $dataDir "ibdata1") -Force
  }

  $running = Test-StartMysqld

  if (-not $running) {
    Write-Host "Old ibdata1 caused crash; switching to fresh clean InnoDB data (your backup remains safe at $safeBackup)..." -ForegroundColor Yellow
    Get-Process -Name "mysqld" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
    Get-ChildItem -Path $dataDir -Force | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    Copy-Item -Path (Join-Path $backupDir "*") -Destination $dataDir -Recurse -Force
    $running = Test-StartMysqld
  }
}

if (-not $running) {
  Write-Host "ERROR: MySQL still failed to start. Check $errLog for details." -ForegroundColor Red
  if (Test-Path $errLog) {
    Get-Content $errLog -Tail 25 | ForEach-Object { Write-Host "  $_" -ForegroundColor Red }
  }
  exit 1
}

Write-Host "[4/5] MySQL is RUNNING on localhost:3306!" -ForegroundColor Green

# 4. Create bikri_bazar DB + Push Prisma Schema + Seed
& $mysqlExe -u root -e "CREATE DATABASE IF NOT EXISTS bikri_bazar;"
if ($LASTEXITCODE -ne 0) {
  Write-Host "ERROR: Failed to create database bikri_bazar via mysql.exe." -ForegroundColor Red
  exit 1
}
Write-Host "[5/5] Syncing Prisma schema & seeding database..." -ForegroundColor Cyan
npx prisma generate
npx prisma db push
if ($LASTEXITCODE -ne 0) {
  Write-Host "ERROR: prisma db push failed." -ForegroundColor Red
  exit 1
}
npx prisma db seed
if ($LASTEXITCODE -ne 0) {
  Write-Host "ERROR: prisma db seed failed." -ForegroundColor Red
  exit 1
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Green
Write-Host "  SUCCESS! MySQL + bikri_bazar DB are 100% READY!" -ForegroundColor Green
Write-Host "  Next: run 'npm run dev' and open:" -ForegroundColor White
Write-Host "    Storefront: http://localhost:3000" -ForegroundColor Cyan
Write-Host "    Admin:      http://localhost:3000/admin" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Green
