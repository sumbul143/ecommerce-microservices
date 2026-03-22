# Test the login redirect scenario
# 1. Create a fresh user
# 2. Login and get token
# 3. Call products endpoint with that token (the redirect trigger)
# 4. Verify products endpoint returns 200 not 401

$baseUrl = "http://localhost:8088"
$gatewayUrl = "http://localhost:8080"
$timestamp = Get-Date -Format "MMddHHmmss"
$rand = Get-Random -Minimum 10000 -Maximum 99999

$username = "redirect_test_${timestamp}_${rand}"
$email = "${username}@test.com"
$phone = "09${rand}${timestamp}".Substring(0, 10)

Write-Host "============================================"
Write-Host " LOGIN REDIRECT TEST"
Write-Host "============================================"
Write-Host ""

# Step 1: Signup
Write-Host "--- STEP 1: Create user ---"
$signupBody = @{
    fullname = "Redirect Test"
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
    Write-Host "  Signup Status: $($signupResp.StatusCode)"
    Write-Host "  Signup Body:   $($signupResp.Content)"
} catch {
    Write-Host "  Signup Status: $($_.Exception.Response.StatusCode.value__)"
    $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
    $errBody = $reader.ReadToEnd()
    Write-Host "  Signup Body:   $errBody"
    Write-Host "  SIGNUP FAILED - aborting"
    exit 1
}

# Step 2: Login
Write-Host ""
Write-Host "--- STEP 2: Login ---"
$loginBody = @{
    username = $email
    password = "TestPass123"
} | ConvertTo-Json

try {
    $loginResp = Invoke-WebRequest -Uri "$baseUrl/api/auth/signin" `
        -Method POST -ContentType "application/json" -Body $loginBody -UseBasicParsing
    Write-Host "  Login Status: $($loginResp.StatusCode)"
    $loginData = $loginResp.Content | ConvertFrom-Json
    $token = $loginData.access_token
    if ($token) {
        Write-Host "  Token:  $($token.Substring(0, [Math]::Min(40, $token.Length)))..."
    } else {
        Write-Host "  NO TOKEN RECEIVED"
        Write-Host "  Body: $($loginResp.Content)"
        exit 1
    }
} catch {
    Write-Host "  Login FAILED: $($_.Exception.Message)"
    exit 1
}

# Step 3: Call products endpoint WITH token via gateway (simulates frontend)
Write-Host ""
Write-Host "--- STEP 3: Fetch products via gateway WITH token ---"
try {
    $headers = @{ Authorization = "Bearer $token" }
    $prodResp = Invoke-WebRequest -Uri "$gatewayUrl/api/products" `
        -Method GET -Headers $headers -UseBasicParsing
    Write-Host "  Products Status: $($prodResp.StatusCode)"
    Write-Host "  RESULT: PASS - No 401 redirect would happen!"
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    Write-Host "  Products Status: $statusCode"
    if ($statusCode -eq 401) {
        Write-Host "  RESULT: FAIL - 401 returned! This causes the login redirect loop!"
    } else {
        Write-Host "  RESULT: FAIL - Unexpected error"
    }
    $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
    $errBody = $reader.ReadToEnd()
    Write-Host "  Body: $errBody"
}

# Step 4: Also test products WITHOUT token
Write-Host ""
Write-Host "--- STEP 4: Fetch products via gateway WITHOUT token ---"
try {
    $prodResp2 = Invoke-WebRequest -Uri "$gatewayUrl/api/products" `
        -Method GET -UseBasicParsing
    Write-Host "  Products Status: $($prodResp2.StatusCode)"
    Write-Host "  RESULT: PASS"
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    Write-Host "  Products Status: $statusCode"
    Write-Host "  RESULT: FAIL"
}

Write-Host ""
Write-Host "============================================"
Write-Host " ALL STEPS COMPLETE"
Write-Host "============================================"
