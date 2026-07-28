# Iniciar el Backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Iniciando Backend...'; cd backend; npm run dev"

# Iniciar el Frontend (forzando puerto 5500 para coincidir con la configuración de CORS del backend)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Iniciando Frontend...'; cd frontend; npm run dev -- --port 5500"
