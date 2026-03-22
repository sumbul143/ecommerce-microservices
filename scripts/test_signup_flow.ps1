function Invoke-Api {
    param([string]$url, [string]$body)
    $bodyBytes = [System.Text.Encoding]::UTF8.GetBytes($body)
    $req = [System.Net.HttpWebRequest]::Create($url)
    $req.Method = "POST"
    $req.ContentType = "application/json"
    $req.ContentLength = $bodyBytes.Length
    $req.Timeout = 30000
    $stream = $req.GetRequestStream()
    $stream.Write($bodyBytes, 0, $bodyBytes.Length)
    $stream.Close()
    try {
        $resp = $req.GetResponse()
        $reader = New-Object System.IO.StreamReader($resp.GetResponseStream())
        $content = $reader.ReadToEnd()
        $reader.Close()
        $resp.Close()
        return @{ Status = [int]$resp.StatusCode; Body = $content }
    } catch [System.Net.WebException] {
        $errResp = $_.Exception.Response
        if ($errResp) {
            $reader = New-Object System.IO.StreamReader($errResp.GetResponseStream())
            $content = $reader.ReadToEnd()
            $reader.Close()
            return @{ Status = [int]$errResp.StatusCode; Body = $content }
        }
        return @{ Status = 0; Body = $_.Exception.Message }
    }
}

$ts = Get-Date -Format "HHmmss"
$baseUrl = "http://localhost:8088/api/auth"
$gwUrl = "http://localhost:8080/api/auth"

Write-Host "============================================"
Write-Host " SIGNUP/LOGIN E2E TEST"
Write-Host "============================================"
Write-Host ""

# Test 1: Signup via user-service directly
Write-Host "--- TEST 1: Signup via user-service (port 8088) ---"
$signupBody = @{
    fullname = "Test UserFlow"
    username = "testflow$ts"
    email    = "testflow$ts@example.com"
    password = "TestPass123"
    gender   = "M"
    phone    = "0912340001"
    roles    = @("USER")
} | ConvertTo-Json -Compress
Write-Host "  Payload: $signupBody"
$r = Invoke-Api "$baseUrl/signup" $signupBody
Write-Host "  Status:  $($r.Status)"
Write-Host "  Body:    $($r.Body)"
if ($r.Status -eq 200 -and $r.Body -match "successfully") { Write-Host "  RESULT:  PASS" -ForegroundColor Green } else { Write-Host "  RESULT:  FAIL" -ForegroundColor Red }
Write-Host ""

# Test 2: Login via user-service with email
Write-Host "--- TEST 2: Login via user-service with EMAIL ---"
$loginBody = @{ username = "testflow$ts@example.com"; password = "TestPass123" } | ConvertTo-Json -Compress
Write-Host "  Payload: $loginBody"
$r = Invoke-Api "$baseUrl/signin" $loginBody
Write-Host "  Status:  $($r.Status)"
$bodyTrunc = if ($r.Body.Length -gt 200) { $r.Body.Substring(0,200) + "..." } else { $r.Body }
Write-Host "  Body:    $bodyTrunc"
$parsed = $r.Body | ConvertFrom-Json -ErrorAction SilentlyContinue
if ($r.Status -eq 200 -and $parsed.access_token) { Write-Host "  RESULT:  PASS (got access_token)" -ForegroundColor Green } else { Write-Host "  RESULT:  FAIL" -ForegroundColor Red }
Write-Host ""

# Test 3: Login via user-service with username
Write-Host "--- TEST 3: Login via user-service with USERNAME ---"
$loginBody2 = @{ username = "testflow$ts"; password = "TestPass123" } | ConvertTo-Json -Compress
Write-Host "  Payload: $loginBody2"
$r = Invoke-Api "$baseUrl/signin" $loginBody2
Write-Host "  Status:  $($r.Status)"
$bodyTrunc = if ($r.Body.Length -gt 200) { $r.Body.Substring(0,200) + "..." } else { $r.Body }
Write-Host "  Body:    $bodyTrunc"
$parsed = $r.Body | ConvertFrom-Json -ErrorAction SilentlyContinue
if ($r.Status -eq 200 -and $parsed.access_token) { Write-Host "  RESULT:  PASS (got access_token)" -ForegroundColor Green } else { Write-Host "  RESULT:  FAIL" -ForegroundColor Red }
Write-Host ""

# Test 4: Signup with duplicate username (should fail)
Write-Host "--- TEST 4: Signup with DUPLICATE username (should fail) ---"
$r = Invoke-Api "$baseUrl/signup" $signupBody
Write-Host "  Status:  $($r.Status)"
Write-Host "  Body:    $($r.Body)"
if ($r.Status -eq 400) { Write-Host "  RESULT:  PASS (got 400)" -ForegroundColor Green } else { Write-Host "  RESULT:  FAIL (expected 400, got $($r.Status))" -ForegroundColor Red }
Write-Host ""

# Test 5: Signup with +84 phone format (international)
Write-Host "--- TEST 5: Signup with +84 phone format ---"
$ts2 = [int]$ts + 1
$intlBody = @{
    fullname = "Intl Phone"
    username = "intlphone$ts2"
    email    = "intlphone$ts2@example.com"
    password = "TestPass123"
    gender   = "F"
    phone    = "+84912345679"
    roles    = @("USER")
} | ConvertTo-Json -Compress
Write-Host "  Payload: $intlBody"
$r = Invoke-Api "$baseUrl/signup" $intlBody
Write-Host "  Status:  $($r.Status)"
Write-Host "  Body:    $($r.Body)"
if ($r.Status -eq 200 -and $r.Body -match "successfully") { Write-Host "  RESULT:  PASS" -ForegroundColor Green } else { Write-Host "  RESULT:  FAIL" -ForegroundColor Red }
Write-Host ""

# Test 6: Signup via API Gateway
Write-Host "--- TEST 6: Signup via API GATEWAY (port 8080) ---"
$ts3 = [int]$ts + 2
$gwBody = @{
    fullname = "Gateway User"
    username = "gwuser$ts3"
    email    = "gwuser$ts3@example.com"
    password = "TestPass123"
    gender   = "M"
    phone    = "0987654321"
    roles    = @("USER")
} | ConvertTo-Json -Compress
Write-Host "  Payload: $gwBody"
$r = Invoke-Api "$gwUrl/signup" $gwBody
Write-Host "  Status:  $($r.Status)"
Write-Host "  Body:    $($r.Body)"
if ($r.Status -eq 200 -and $r.Body -match "successfully") { Write-Host "  RESULT:  PASS" -ForegroundColor Green } else { Write-Host "  RESULT:  FAIL (API gateway may need eureka registration)" -ForegroundColor Yellow }
Write-Host ""

# Test 7: Login via API Gateway
Write-Host "--- TEST 7: Login via API GATEWAY (port 8080) ---"
$gwLoginBody = @{ username = "gwuser$ts3@example.com"; password = "TestPass123" } | ConvertTo-Json -Compress
Write-Host "  Payload: $gwLoginBody"
$r = Invoke-Api "$gwUrl/signin" $gwLoginBody
Write-Host "  Status:  $($r.Status)"
$bodyTrunc = if ($r.Body.Length -gt 200) { $r.Body.Substring(0,200) + "..." } else { $r.Body }
Write-Host "  Body:    $bodyTrunc"
$parsed = $r.Body | ConvertFrom-Json -ErrorAction SilentlyContinue
if ($r.Status -eq 200 -and $parsed.access_token) { Write-Host "  RESULT:  PASS" -ForegroundColor Green } else { Write-Host "  RESULT:  FAIL" -ForegroundColor Yellow }
Write-Host ""

Write-Host "============================================"
Write-Host " ALL TESTS COMPLETE"
Write-Host "============================================"
