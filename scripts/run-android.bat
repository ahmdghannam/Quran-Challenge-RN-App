@echo off
setlocal EnableExtensions EnableDelayedExpansion

cd /d "%~dp0.." || exit /b 1

if defined JAVA_HOME call :select_java "%JAVA_HOME%"
if defined JAVA_HOME goto :java_ready

set "JAVA_CANDIDATE="
for /f "tokens=2,*" %%A in ('reg query "HKCU\Environment" /v JAVA_HOME 2^>nul') do (
    if /i "%%A"=="REG_SZ" set "JAVA_CANDIDATE=%%B"
    if /i "%%A"=="REG_EXPAND_SZ" set "JAVA_CANDIDATE=%%B"
)
if defined JAVA_CANDIDATE call :select_java "%JAVA_CANDIDATE%"
if defined JAVA_HOME goto :java_ready

set "JAVA_CANDIDATE="
for /f "tokens=2,*" %%A in ('reg query "HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\Environment" /v JAVA_HOME 2^>nul') do (
    if /i "%%A"=="REG_SZ" set "JAVA_CANDIDATE=%%B"
    if /i "%%A"=="REG_EXPAND_SZ" set "JAVA_CANDIDATE=%%B"
)
if defined JAVA_CANDIDATE call :select_java "%JAVA_CANDIDATE%"
if defined JAVA_HOME goto :java_ready

for /d %%D in ("%USERPROFILE%\.gradle\jdks\eclipse_adoptium-17-*") do (
    call :select_java "%%~fD"
    if defined JAVA_HOME goto :java_ready
)
for /d %%D in ("%ProgramFiles%\Microsoft\jdk-17.*" "%ProgramFiles%\Microsoft\jdk-21.*" "%ProgramFiles%\Eclipse Adoptium\jdk-17.*" "%ProgramFiles%\Eclipse Adoptium\jdk-21.*") do (
    call :select_java "%%~fD"
    if defined JAVA_HOME goto :java_ready
)
call :select_java "%ProgramFiles%\Android\Android Studio\jbr"
if defined JAVA_HOME goto :java_ready

echo Compatible Java not found. Install JDK 17 or 21, or set JAVA_HOME to one.
exit /b 1

:java_ready
for %%I in ("%JAVA_HOME%") do set "JAVA_HOME=%%~fI"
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
npm run android -- %*
exit /b %errorlevel%

:select_java
set "JAVA_HOME="
set "JAVA_CANDIDATE=%~1"
if not exist "%JAVA_CANDIDATE%\bin\java.exe" exit /b 1
"%JAVA_CANDIDATE%\bin\java.exe" -version 2>&1 | "%SystemRoot%\System32\findstr.exe" /r /c:"version.*17\." /c:"version.*21\." >nul
if errorlevel 1 exit /b 1
set "JAVA_HOME=%JAVA_CANDIDATE%"
exit /b 0
