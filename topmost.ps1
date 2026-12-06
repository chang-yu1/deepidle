# DeepIdle — Windows Always-on-Top Standalone Launcher
# Supports: True OS-level HWND_TOPMOST + Ctrl+Shift+T toggle + Ctrl+Shift+Q clean exit

$ErrorActionPreference = "SilentlyContinue"

Add-Type @"
using System;
using System.Runtime.InteropServices;

public class WinTopMost {
    public static readonly IntPtr HWND_TOPMOST = new IntPtr(-1);
    public static readonly IntPtr HWND_NOTOPMOST = new IntPtr(-2);
    public const uint SWP_NOSIZE = 0x0001;
    public const uint SWP_NOMOVE = 0x0002;
    public const uint SWP_SHOWWINDOW = 0x0040;
    public const uint WM_CLOSE = 0x0010;

    [DllImport("user32.dll")]
    public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

    [DllImport("user32.dll")]
    public static extern short GetAsyncKeyState(int vKey);

    [DllImport("user32.dll")]
    public static extern bool IsWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool PostMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);
}
"@

$indexPath = Join-Path $PSScriptRoot "index.html"
$fileUrl = "file:///" + ($indexPath -replace "\\", "/")

$browserCandidates = @(
    "$env:ProgramFiles(x86)\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
    "$env:ProgramFiles(x86)\Google\Chrome\Application\chrome.exe",
    "$env:LocalAppData\Google\Chrome\Application\chrome.exe"
)

$browser = $browserCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) {
    Write-Host "[DeepIdle] Edge/Chrome not found. Opening index.html with default browser..." -ForegroundColor Yellow
    Start-Process $indexPath
    exit 0
}

$profileDir = Join-Path $env:TEMP "DeepIdleAppProfile"
$argsList = "--app=`"$fileUrl`" --user-data-dir=`"$profileDir`" --start-fullscreen --new-window"

Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "  DeepIdle System-Level Always-on-Top Launcher" -ForegroundColor Cyan
Write-Host "  Ctrl+Shift+T : Toggle Always-on-Top ON/OFF" -ForegroundColor Gray
Write-Host "  Ctrl+Shift+Q : Exit DeepIdle Cleanly" -ForegroundColor Gray
Write-Host "  F11          : Toggle Fullscreen" -ForegroundColor Gray
Write-Host "====================================================" -ForegroundColor Cyan

$proc = Start-Process -FilePath $browser -ArgumentList $argsList -PassThru

# Wait up to 10s for the window handle
$hwnd = [IntPtr]::Zero
for ($i = 0; $i -lt 50; $i++) {
    Start-Sleep -Milliseconds 200
    $proc.Refresh()
    if ($proc.MainWindowHandle -ne [IntPtr]::Zero) {
        $hwnd = $proc.MainWindowHandle
        break
    }
}

if ($hwnd -eq [IntPtr]::Zero) {
    Write-Host "[DeepIdle] Window opened in existing browser instance." -ForegroundColor Yellow
    exit 0
}

$isTopMost = $true
[WinTopMost]::SetWindowPos($hwnd, [WinTopMost]::HWND_TOPMOST, 0, 0, 0, 0, [WinTopMost]::SWP_NOMOVE -bor [WinTopMost]::SWP_NOSIZE -bor [WinTopMost]::SWP_SHOWWINDOW) | Out-Null
Write-Host "[DeepIdle] Always-on-Top ENABLED." -ForegroundColor Green

$VK_CONTROL = 0x11
$VK_SHIFT = 0x10
$VK_T = 0x54
$VK_Q = 0x51

while ([WinTopMost]::IsWindow($hwnd)) {
    Start-Sleep -Milliseconds 120
    $ctrlDown = ([WinTopMost]::GetAsyncKeyState($VK_CONTROL) -band 0x8000) -ne 0
    $shiftDown = ([WinTopMost]::GetAsyncKeyState($VK_SHIFT) -band 0x8000) -ne 0

    if ($ctrlDown -and $shiftDown) {
        if (([WinTopMost]::GetAsyncKeyState($VK_T) -band 0x8000) -ne 0) {
            $isTopMost = -not $isTopMost
            $flag = if ($isTopMost) { [WinTopMost]::HWND_TOPMOST } else { [WinTopMost]::HWND_NOTOPMOST }
            [WinTopMost]::SetWindowPos($hwnd, $flag, 0, 0, 0, 0, [WinTopMost]::SWP_NOMOVE -bor [WinTopMost]::SWP_NOSIZE -bor [WinTopMost]::SWP_SHOWWINDOW) | Out-Null
            Write-Host ("[DeepIdle] Always-on-Top " + ($(if ($isTopMost) { "ENABLED" } else { "DISABLED" }))) -ForegroundColor Cyan
            Start-Sleep -Milliseconds 400
        }
        if (([WinTopMost]::GetAsyncKeyState($VK_Q) -band 0x8000) -ne 0) {
            [WinTopMost]::PostMessage($hwnd, [WinTopMost]::WM_CLOSE, [IntPtr]::Zero, [IntPtr]::Zero) | Out-Null
            Write-Host "[DeepIdle] Exiting..." -ForegroundColor Yellow
            break
        }
    }
}
