@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js lipseste. Instaleaza Node.js 22.12+ si redeschide START.bat.
  pause
  exit /b 1
)
where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo npm lipseste. Reinstaleaza Node.js cu npm inclus.
  pause
  exit /b 1
)
node -e "const [m,n]=process.versions.node.split('.').map(Number);process.exit(m<22||m===22&&n<12?1:0)"
if errorlevel 1 (
  echo StudyLab are nevoie de Node.js 22.12 sau o versiune mai noua.
  pause
  exit /b 1
)
node -e "fetch('http://127.0.0.1:4173/',{signal:AbortSignal.timeout(600)}).then(r=>r.text()).then(s=>process.exit(s.includes('StudyLab')?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  echo StudyLab este deja pornit la http://127.0.0.1:4173/
  start "" "http://127.0.0.1:4173/"
  exit /b 0
)
if not exist "node_modules\.bin\vite.cmd" goto install
if not exist "node_modules\.studylab-lock" goto install
fc /b "package-lock.json" "node_modules\.studylab-lock" >nul 2>nul
if errorlevel 1 goto install
goto run
:install
echo Instalez dependintele StudyLab. Prima instalare foloseste internetul.
call npm.cmd ci --no-audit --no-fund
if errorlevel 1 (
  echo Instalarea a esuat. Verifica mesajul npm si conexiunea, apoi reincearca.
  pause
  exit /b 1
)
copy /y "package-lock.json" "node_modules\.studylab-lock" >nul
:run
echo StudyLab este disponibil la http://127.0.0.1:4173/
echo Lasa aceasta fereastra deschisa in timpul studiului.
call npm.cmd run dev -- --open
if errorlevel 1 (
  echo Serverul nu a pornit. Daca portul 4173 este ocupat de StudyLab, deschide adresa de mai sus.
  pause
  exit /b 1
)

