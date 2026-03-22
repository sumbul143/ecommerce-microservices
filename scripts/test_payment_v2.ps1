# End-to-end payment test v2
$ErrorActionPreference = "Continue"

# Step 1: Signup
$signupBody = @{
    fullname = "Pay Test"
    username = "paytest9user"
    email = "paytest9@test.com"
    password = "Test1234aa"
    gender = "Male"
    phone = "0123456789"
    roles = @("USER")
} | ConvertTo-Json
Write-Host "Signup body: $signupBody"
try {
    $signup = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/signup" -Method POST -ContentType "application/json" -Body $signupBody
    Write-Host "SIGNUP: $signup"
} catch {
    $status = $_.Exception.Response.StatusCode.value__
    Write-Host "SIGNUP ERROR: $status"
    try {
        $reader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
        Write-Host "SIGNUP BODY: $($reader.ReadToEnd())"
    } catch { Write-Host "Could not read signup body" }
}

Start-Sleep -Seconds 2

# Step 2: Login
Write-Host ""
Write-Host "Attempting login..."
try {
    $login = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/signin" -Method POST -ContentType "application/json" -Body '{"username":"paytest9@test.com","password":"Test1234aa"}'
    $token = $login.access_token
    if (-not $token) { $token = $login.token }
    Write-Host "LOGIN: OK - Token prefix: $($token.Substring(0,30))..."
} catch {
    $status = $_.Exception.Response.StatusCode.value__
    Write-Host "LOGIN ERROR: $status"
    try {
        $reader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
        Write-Host "LOGIN BODY: $($reader.ReadToEnd())"
    } catch { Write-Host "Could not read login body" }
    exit 1
}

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
