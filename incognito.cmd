@echo off
rem Ligne 1 : n affiche pas les commandes, seulement leur resultat
rem Ligne suivante : lance scripts/incognito.sh avec Git Bash et lui passe les mots tapes (%%*)
"%ProgramFiles%\Git\bin\sh.exe" "%~dp0scripts\incognito.sh" %*
