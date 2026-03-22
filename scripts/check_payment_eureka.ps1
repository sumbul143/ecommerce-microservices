$resp = Invoke-WebRequest -Uri 'http://localhost:8761/eureka/apps/PAYMENT-SERVICE' -UseBasicParsing -Headers @{Accept='application/json'}
$json = $resp.Content | ConvertFrom-Json
$inst = $json.application.instance[0]
Write-Host "Status: $($inst.status)"
Write-Host "IP: $($inst.ipAddr)"
Write-Host "Port: $($inst.port.'$')"
Write-Host "HostName: $($inst.hostName)"
Write-Host "HomePageUrl: $($inst.homePageUrl)"
