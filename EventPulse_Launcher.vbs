
Option Explicit

Dim shell, fso, root, backendPath, frontendPath
Dim backendCommand, frontendCommand

Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

' Find the project folder automatically
root = fso.GetParentFolderName(WScript.ScriptFullName)

backendPath = root & "\backend"
frontendPath = root & "\frontend"

' Check that the required folders exist
If Not fso.FolderExists(backendPath) Or Not fso.FolderExists(frontendPath) Then
    MsgBox "Could not find backend or frontend folder." & vbCrLf & _
           "Place this launcher in the main EventPulse project folder.", _
           vbCritical, "EventPulse AI"
    WScript.Quit
End If

' Start backend silently and save any errors to a log
backendCommand = "cmd.exe /c cd /d """ & backendPath & _
    """ && python -m uvicorn main:app --host 127.0.0.1 --port 8000 > """ & _
    root & "\backend_startup.log"" 2>&1"

shell.Run backendCommand, 0, False

' Start frontend silently and save any errors to a log
frontendCommand = "cmd.exe /c cd /d """ & frontendPath & _
    """ && python -m http.server 5500 > """ & _
    root & "\frontend_startup.log"" 2>&1"

shell.Run frontendCommand, 0, False

' Give both services time to start
WScript.Sleep 6000

' Open the dashboard
shell.Run "http://127.0.0.1:5500", 1, False
