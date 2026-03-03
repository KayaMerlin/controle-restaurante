[Setup]
AppName=Sistema de Restaurante
AppVersion=1.0
DefaultDirName={autopf}\SistemaRestaurante
OutputBaseFilename=Setup-Restaurante
Compression=lzma

[Files]
Source: "restaurante-backend.exe"; DestDir: "{app}"
Source: "site\*"; DestDir: "{app}\site"; Flags: recursesubdirs
Source: "app\*"; DestDir: "{app}\app"; Flags: recursesubdirs
Source: "criar_banco.sql"; DestDir: "{app}"
Source: "setup_final.bat"; DestDir: "{app}"
Source: "Iniciar Sistema.bat"; DestDir: "{app}"

[Icons]
Name: "{commondesktop}\Sistema Restaurante"; Filename: "{app}\Iniciar Sistema.bat"

[Run]
Filename: "{app}\setup_final.bat"; Flags: postinstall
