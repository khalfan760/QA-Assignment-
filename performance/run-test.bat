@echo off
REM ---------------------------------------------------------------
REM Runs the Restful-Booker performance test in non-GUI mode and
REM creates the HTML dashboard report.
REM
REM Usage:   run-test.bat                       (settings from config\test.properties)
REM          run-test.bat -Jthreads=5 -Jduration=60   (override any setting)
REM
REM JMeter is found via JMETER_HOME, or via "jmeter" on the PATH.
REM ---------------------------------------------------------------
setlocal
cd /d "%~dp0"

if defined JMETER_HOME (
  set "JMETER=%JMETER_HOME%\bin\jmeter.bat"
) else (
  set "JMETER=jmeter"
)
where "%JMETER%" >nul 2>nul || if not exist "%JMETER%" (
  echo JMeter not found. Set JMETER_HOME to your JMeter folder, or add its bin folder to PATH.
  exit /b 1
)

for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd_HHmmss"') do set "TS=%%i"
set "OUT=results\%TS%"
mkdir "%OUT%"

echo Running test... results will be in %OUT%
call "%JMETER%" -n ^
  -t test-plans\restful-booker.jmx ^
  -q config\test.properties ^
  -l "%OUT%\results.jtl" ^
  -j "%OUT%\jmeter.log" ^
  -e -o "%OUT%\html-report" %*

if exist "%OUT%\html-report\index.html" (
  echo.
  echo Done. Open the report: %OUT%\html-report\index.html
  start "" "%OUT%\html-report\index.html"
) else (
  echo Report was not created. Check %OUT%\jmeter.log
  exit /b 1
)
endlocal
