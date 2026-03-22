$resp = Invoke-WebRequest -Uri 'http://localhost:8761/eureka/apps' -UseBasicParsing -Headers @{Accept='application/json'}
$json = $resp.Content | ConvertFrom-Json
foreach($app in $json.applications.application) {
    $status = $app.instance[0].status
    Write-Host "$($app.name) - $status"
}
