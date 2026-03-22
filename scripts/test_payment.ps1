# Test payment API end-to-end
# 1. Login to get a token
# 2. Create a payment with the new payload format
# 3. Verify it succeeds

$baseUrl = "http://localhost:8088"
$gatewayUrl = "http://localhost:8080"

Write-Host "============================================"
Write-Host " PAYMENT API TEST"
Write-Host "============================================"
Write-Host ""

# Step 1: Signup + Login to get a token
$timestamp = Get-Date -Format "MMddHHmmss"
$rand = Get-Random -Minimum 10000 -Maximum 99999
$username = "paytest_${timestamp}_${rand}"
$email = "${username}@test.com"
$phone = "09${rand}${timestamp}".Substring(0, 10)

Write-Host "--- STEP 1: Create user and login ---"
$signupBody = @{
    fullname = "Payment Test"
    username = $username
    email = $email
    password = "TestPass123"
    gender = "M"
    phone = $phone
    roles = @("USER")
} | ConvertTo-Json

try {
    $signupResp = Invoke-WebRequest -Uri "$baseUrl/api/auth/signup" `
        -Method POST -ContentType "application/json" -Body $signupBody -UseBasicParsing
    Write-Host "  Signup: OK"
} catch {
    Write-Host "  Signup failed: $($_.Exception.Response.StatusCode.value__)"
    $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
    Write-Host "  Body: $($reader.ReadToEnd())"
}

$loginBody = @{
    username = $email
    password = "TestPass123"
} | ConvertTo-Json

$token = $null
try {
    $loginResp = Invoke-WebRequest -Uri "$baseUrl/api/auth/signin" `
        -Method POST -ContentType "application/json" -Body $loginBody -UseBasicParsing
    $loginData = $loginResp.Content | ConvertFrom-Json
    $token = $loginData.access_token
    $userId = $loginData.user_info.id
    Write-Host "  Login: OK (userId=$userId)"
    Write-Host "  Token: $($token.Substring(0, 30))..."
} catch {
    Write-Host "  Login failed"
    exit 1
}

# Step 2: Create payment via gateway (like the frontend does)
Write-Host ""
Write-Host "--- STEP 2: Create payment via gateway ---"
$paymentBody = @{
    orderId = 12345
    userId = $userId
    amount = 99.99
    currency = "USD"
    isPayed = $true
    paymentStatus = "COMPLETED"
} | ConvertTo-Json

Write-Host "  Payload: $paymentBody"

$headers = @{
    Authorization = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    $payResp = Invoke-WebRequest -Uri "$gatewayUrl/api/payments" `
        -Method POST -Headers $headers -Body $paymentBody -UseBasicParsing
    Write-Host "  Status: $($payResp.StatusCode)"
    Write-Host "  Body: $($payResp.Content)"
    Write-Host "  RESULT: PASS"
} catch {
    $code = $_.Exception.Response.StatusCode.value__
    Write-Host "  Status: $code"
    try {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $errBody = $reader.ReadToEnd()
        Write-Host "  Body: $errBody"
    } catch {}
    Write-Host "  RESULT: FAIL"
}

Write-Host ""
Write-Host "============================================"
Write-Host " TEST COMPLETE"
Write-Host "============================================"
