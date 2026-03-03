[Setup]
AppName=Sistema de Controle de Restaurante
AppVersion=1.0.0
AppPublisher=Kaya Sistemas
AppPublisherURL=https://github.com/kaya-dev
DefaultDirName={autopf}\SistemaRestaurante
DefaultGroupName=Sistema de Restaurante
OutputBaseFilename=Setup-SistemaRestaurante
OutputDir=..
Compression=lzma
SolidCompression=yes
PrivilegesRequired=admin
ArchitecturesAllowed=x64
ArchitecturesInstallIn64BitMode=x64

[Languages]
Name: "brazilianportuguese"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"

[Files]
; Backend
Source: "restaurante-backend.exe"; DestDir: "{app}"; Flags: ignoreversion

; Frontend do Gerente
Source: "site\*"; DestDir: "{app}\site"; Flags: ignoreversion recursesubdirs

; App do Garçom
Source: "app\*"; DestDir: "{app}\app"; Flags: ignoreversion recursesubdirs

; Scripts de configuração
Source: "criar_banco.sql"; DestDir: "{app}"; Flags: ignoreversion
Source: "setup_final.bat"; DestDir: "{app}"; Flags: ignoreversion
Source: "Iniciar Sistema.bat"; DestDir: "{app}"; Flags: ignoreversion

; PostgreSQL
Source: "postgresql-installer.exe"; DestDir: "{tmp}"; Flags: deleteafterinstall

[Icons]
Name: "{group}\Sistema de Restaurante"; Filename: "{app}\Iniciar Sistema.bat"; IconFilename: "{app}\site\favicon.ico"
Name: "{commondesktop}\Sistema de Restaurante"; Filename: "{app}\Iniciar Sistema.bat"; IconFilename: "{app}\site\favicon.ico"

[Run]
Filename: "{tmp}\postgresql-installer.exe"; Parameters: "--mode unattended --unattendedmodeui minimal --superpassword ""postgres_password_123"" --servicename ""PostgreSQL"" --serviceaccount ""NT AUTHORITY\NetworkService"" --servicepassword """" --serverport 5432"; StatusMsg: "Instalando PostgreSQL..."; Flags: runhidden

Filename: "{app}\setup_final.bat"; Description: "Configurar banco de dados"; StatusMsg: "Configurando banco de dados..."; Flags: postinstall runhidden

Filename: "{app}\Iniciar Sistema.bat"; Description: "Iniciar sistema"; Flags: postinstall nowait skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}"

[Code]
function InitializeSetup(): Boolean;
begin
  // Verificar se é Windows 10 ou superior
  if not (GetWindowsVersion >= $0A000000) then begin
    MsgBox('Este programa requer Windows 10 ou superior.', mbError, MB_OK);
    Result := False;
  end else
    Result := True;
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then begin
    // Configurações pós-instalação podem ser feitas aqui
    MsgBox('Instalação concluída com sucesso!' + #13#10 + #13#10 +
           'Para iniciar o sistema:' + #13#10 +
           '1. Clique no ícone "Sistema de Restaurante" na área de trabalho' + #13#10 + #13#10 +
           'O sistema irá:' + #13#10 +
           '- Iniciar o servidor back-end (porta 3001)' + #13#10 +
           '- Abrir o painel do gerente (porta 3000)' + #13#10 +
           '- Abrir o app do garçom (porta 5173)' + #13#10 + #13#10 +
           'Usuário padrão: admin' + #13#10 +
           'Senha padrão: admin123', mbInformation, MB_OK);
  end;
end;
