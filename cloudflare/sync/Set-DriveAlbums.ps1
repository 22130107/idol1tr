# Run in PowerShell 7. Read links interactively to keep them out of shell history.
param([switch]$Apply)
$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
  if ([Console]::IsInputRedirected) {
    $homeLink = [Console]::ReadLine()
    $wishesLink = [Console]::ReadLine()
  } else {
    $homeLink = Read-Host 'Drive folder for /landing' -MaskInput
    $wishesLink = Read-Host 'Drive folder for /landing/wishes' -MaskInput
  }
  $links = @($homeLink.Trim(), $wishesLink.Trim()) | ConvertTo-Json -Compress
  $check = @'
import { folderId, publicFile, publicPage } from './public-drive.mjs'
import { readFileSync } from 'node:fs'
try {
  const ids = JSON.parse(readFileSync(0, 'utf8')).map(folderId)
  if (ids[0] === ids[1]) throw new Error()
  const settings = {}
  for (const [i, name] of ['HOME', 'WISHES'].entries()) {
    const {files} = await publicPage(ids[i])
    if (!files.length) throw new Error()
    const res = await publicFile(files[0].id, 'HEAD')
    if (!res.headers.get('content-type')?.startsWith('image/')) throw new Error()
    settings['GOOGLE_DRIVE_' + name + '_FOLDER_ID'] = ids[i]
    console.error(name, files.length, 'public images')
  }
  console.log(JSON.stringify(settings))
} catch {
  console.error('Check two distinct public Google Drive folders with downloadable images.')
  process.exitCode = 1
}
'@
  $settings = $links | node --input-type=module --eval $check
  if ($LASTEXITCODE -ne 0 -or !$settings) { throw 'No configuration changes made.' }
  if ($Apply) {
    $settings | npx.cmd --yes wrangler@4.176.0 secret bulk --config wrangler.jsonc
    if ($LASTEXITCODE -ne 0) { throw 'Cloudflare update failed.' }
    Write-Output 'Updated both Cloudflare secrets. The next scheduled run will read the new folders.'
  } else {
    Write-Output 'Checks passed. No settings changed. Run with -Apply to switch.'
  }
} finally {
  Pop-Location
}
