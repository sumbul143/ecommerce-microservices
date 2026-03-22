try {
    $r = Invoke-WebRequest -Uri 'http://localhost:8080/api/payments' -Method GET -UseBasicParsing
    Write-Host "Status: $($r.StatusCode)"
    Write-Host "Body: $($r.Content.Substring(0, [Math]::Min(200, $r.Content.Length)))"
} catch {
    $code = $_.Exception.Response.StatusCode.value__
    Write-Host "Status: $code"
    try {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $body = $reader.ReadToEnd()
        Write-Host "Body: $body"
    } catch {
        Write-Host "Error: $($_.Exception.Message)"
    }
}
