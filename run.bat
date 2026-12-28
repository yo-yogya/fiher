@echo off
cd /d "%~dp0"
python -m pip install --quiet mss numpy opencv-python
python fisher.py
pause
