# Optional authoring tool. Runtime does not require Windows or a speech service.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$audioRoot = Join-Path $PSScriptRoot '..\public\audio\en-IN'
$manifest = Get-Content -LiteralPath (Join-Path $audioRoot 'manifest.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$voice = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
  $voice.SelectVoice('Microsoft Zira Desktop')
  $voice.Rate = -1
  foreach ($item in $manifest) {
    $voice.SetOutputToWaveFile((Join-Path $audioRoot ($item.id + '.wav')))
    $voice.Speak($item.text)
    $voice.SetOutputToNull()
  }
} finally { $voice.Dispose() }
