# End-to-end payment test
$ErrorActionPreference = "Stop"

# Step 1: Signup (ignore if already exists)
try {
    $signupBody = @{
        fullname = "Pay Test"
        username = "paytest5user"
        email = "paytest5@test.com"
        password = "Test1234!"
        gender = "Male"
        phone = "1234567890"
        roles = @("USER")
    } | ConvertTo-Json
    $signup = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/signup" -Method POST -ContentType "application/json" -Body $signupBody
    Write-Host "SIGNUP: OK"
} catch {
    Write-Host "SIGNUP: Already exists or error (continuing)"
}

# Step 2: Login
$login = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/signin" -Method POST -ContentType "application/json" -Body '{"username":"paytest5@test.com","password":"Test1234!"}'
$token = $login.access_token
if (-not $token) { $token = $login.token }
Write-Host "LOGIN: OK - Token prefix: $($token.Substring(0,30))..."

# Step 3: Create payment
$payBody = @{
    orderId = 12345
    userId = 1
    amount = 99.99
    currency = "USD"
    isPayed = $true
    paymentStatus = "COMPLETED"
} | ConvertTo-Json

$headers = @{ Authorization = "Bearer $token"; "Content-Type" = "application/json" }
try {
    $resp = Invoke-WebRequest -Uri "http://localhost:8080/api/payments" -Method POST -ContentType "application/json" -Body $payBody -Headers $headers
    Write-Host "PAYMENT: $($resp.StatusCode)"
    Write-Host "RESPONSE: $($resp.Content)"
} catch {
    $status = $_.Exception.Response.StatusCode.value__
    Write-Host "PAYMENT ERROR: $status"
    try {
        $reader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
        Write-Host "BODY: $($reader.ReadToEnd())"
    } catch {
        Write-Host "Could not read error body: $_"
    }
}
