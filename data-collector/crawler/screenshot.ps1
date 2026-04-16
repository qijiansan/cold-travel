# 截取屏幕并保存
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$width = 1920
$height = 1080
$bitmap = New-Object System.Drawing.Bitmap($width, $height)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.CopyFromScreen(0, 0, 0, 0, $bitmap.Size)
$bitmap.Save("$PWD\ctrip_login.png")
$graphics.Dispose()
$bitmap.Dispose()

Write-Host "截图已保存: $PWD\ctrip_login.png"
Get-Item "$PWD\ctrip_login.png"