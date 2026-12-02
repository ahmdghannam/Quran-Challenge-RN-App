@echo off
setlocal EnableExtensions EnableDelayedExpansion

cd /d "%~dp0.." || exit /b 1

if not defined JAVA_HOME (
    for /f "tokens=2,*" %%A in ('reg query "HKCU\Environment" /v JAVA_HOME 2^>nul') do (
        if /i "%%A"=="REG_SZ" set "JAVA_HOME=%%B"
        if /i "%%A"=="REG_EXPAND_SZ" set "JAVA_HOME=%%B"
    )
)

if not defined JAVA_HOME (
    for /f "tokens=2,*" %%A in ('reg query "HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\Environment" /v JAVA_HOME 2^>nul') do (
        if /i "%%A"=="REG_SZ" set "JAVA_HOME=%%B"
        if /i "%%A"=="REG_EXPAND_SZ" set "JAVA_HOME=%%B"
    )
)

if not defined JAVA_HOME (
    echo Java not found. Install JDK 21 or set JAVA_HOME to a supported JDK.
    exit /b 1
)

for %%I in ("%JAVA_HOME%") do set "JAVA_HOME=%%~fI"
if not exist "%JAVA_HOME%\bin\java.exe" (
    echo Java executable not found under "%JAVA_HOME%".
    exit /b 1
)
set "PATH=%JAVA_HOME%\bin;%PATH%"

if not defined ANDROID_HOME (
    if defined ANDROID_SDK_ROOT (
        set "ANDROID_HOME=%ANDROID_SDK_ROOT%"
    ) else (
        set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
    )
)

set "ADB=%ANDROID_HOME%\platform-tools\adb.exe"
set "EMULATOR=%ANDROID_HOME%\emulator\emulator.exe"

if not exist "%ADB%" (
    echo Android SDK platform-tools not found at "%ADB%".
    echo Set ANDROID_HOME to your Android SDK folder.
    exit /b 1
)

"%ADB%" devices 2>nul | "%SystemRoot%\System32\findstr.exe" /e /c:"device" /c:"offline" /c:"unauthorized" >nul
if errorlevel 1 (
    if not exist "%EMULATOR%" (
        echo Android Emulator not found at "%EMULATOR%".
        exit /b 1
    )

    set "AVD_NAME="
    for /f "delims=" %%A in ('"%EMULATOR%" -list-avds 2^>nul') do (
        if not defined AVD_NAME set "AVD_NAME=%%A"
    )

    if not defined AVD_NAME (
        echo No Android virtual devices found. Create one in Android Studio Device Manager.
        exit /b 1
    )

    echo Starting Android emulator "!AVD_NAME!"...
    start "" "%EMULATOR%" -avd "!AVD_NAME!"
)

echo Waiting for an Android device to start...
for /l %%I in (1,1,120) do (
    "%ADB%" devices 2>nul | "%SystemRoot%\System32\findstr.exe" /e /c:"device" >nul
    if not errorlevel 1 goto :wait_for_boot
    "%SystemRoot%\System32\ping.exe" -n 3 -w 1000 127.0.0.1 >nul
)

echo No online Android device became available after about 4 minutes.
exit /b 1

:wait_for_boot
echo Waiting for Android to finish booting...
for /l %%I in (1,1,120) do (
    "%ADB%" shell getprop sys.boot_completed 2>nul | "%SystemRoot%\System32\findstr.exe" /x "1" >nul
    if not errorlevel 1 goto :run_android
    "%SystemRoot%\System32\ping.exe" -n 3 -w 1000 127.0.0.1 >nul
)

echo Android device did not finish booting after about 4 minutes.
exit /b 1

:run_android
npm run android
exit /b %errorlevel%
