@echo off
wt ^
  new-tab -p "Command Prompt" ^
          --title "SellBazar-Frontend" ^
          --suppressApplicationTitle ^
          -d ".\frontend" ^
          cmd /k "code . & npm run dev" ; ^
  new-tab -p "Command Prompt" ^
          --title "SellBazar-Backend" ^
          --suppressApplicationTitle ^
          -d ".\backend" ^
          cmd /k "code . & npm run dev"
