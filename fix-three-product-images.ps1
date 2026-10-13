# Fix the three failed Subix product-image downloads.
# Run from the ecommerce-store project root.
$ErrorActionPreference = 'Stop'

$imagesDir = Join-Path (Get-Location) 'public/images'
New-Item -ItemType Directory -Force -Path $imagesDir | Out-Null

# Square crops keep these source images consistent in pixel dimensions (700 x 700).
$images = @(
    @{ File = 'power-bank.jpg'; Url = 'https://images.unsplash.com/photo-1639574657398-a2c1ab5b2e7b?fit=crop&crop=entropy&w=700&h=700&q=85&fm=jpg' },
    @{ File = 'electric-kettle.jpg'; Url = 'https://images.unsplash.com/photo-1597439651585-2f5b7e314e8f?fit=crop&crop=entropy&w=700&h=700&q=85&fm=jpg' },
    @{ File = 'leather-belt.jpg'; Url = 'https://images.unsplash.com/photo-1664286074176-5206ee5dc878?fit=crop&crop=entropy&w=700&h=700&q=85&fm=jpg' }
)

foreach ($image in $images) {
    $destination = Join-Path $imagesDir $image.File
    try {
        Invoke-WebRequest -Uri $image.Url -OutFile $destination -TimeoutSec 45 -Headers @{ 'User-Agent' = 'Mozilla/5.0' }
        $file = Get-Item $destination
        if ($file.Length -lt 1000) {
            Remove-Item $destination -Force -ErrorAction SilentlyContinue
            throw 'Response was too small to be a valid product image.'
        }
        Write-Host "OK      $($image.File) ($([math]::Round($file.Length / 1KB)) KB)" -ForegroundColor Green
    }
    catch {
        Remove-Item $destination -Force -ErrorAction SilentlyContinue
        Write-Host "FAILED  $($image.File): $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`nVerify the three files:" -ForegroundColor Cyan
Get-ChildItem $imagesDir -File | Where-Object Name -in @('power-bank.jpg','electric-kettle.jpg','leather-belt.jpg') | Select-Object Name, Length
Write-Host "`nImages folder: $imagesDir"
