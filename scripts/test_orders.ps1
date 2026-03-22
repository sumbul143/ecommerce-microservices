# End-to-end order test
$ErrorActionPreference = "Continue"

# Step 1: Login (use existing user)
Write-Host "=== LOGIN ==="
try {
    $login = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/signin" -Method POST -ContentType "application/json" -Body '{"username":"paytest9@test.com","password":"Test1234aa"}'
    $token = $login.access_token
    Write-Host "LOGIN: OK - Token prefix: $($token.Substring(0,30))..."
} catch {
    Write-Host "LOGIN ERROR: $($_.Exception.Response.StatusCode.value__)"
    exit 1
}

$headers = @{ Authorization = "Bearer $token"; "Content-Type" = "application/json" }

# Step 2: Create a cart
Write-Host ""
Write-Host "=== CREATE CART ==="
$cartBody = @{ userId = 1 } | ConvertTo-Json
try {
    $cartResp = Invoke-RestMethod -Uri "http://localhost:8080/api/carts" -Method POST -ContentType "application/json" -Body $cartBody -Headers $headers
    Write-Host "CART: OK - cartId=$($cartResp.cartId)"
    $cartId = $cartResp.cartId
} catch {
    $status = $_.Exception.Response.StatusCode.value__
    Write-Host "CART ERROR: $status"
    try {
        $reader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
        Write-Host "BODY: $($reader.ReadToEnd())"
    } catch { Write-Host "Could not read body" }
    $cartId = 1
}

# Step 3: Create an order
Write-Host ""
Write-Host "=== CREATE ORDER ==="
$now = Get-Date
$orderDate = $now.ToString("dd-MM-yyyy__HH:mm:ss:") + $now.ToString("ffffff")
$orderBody = @{
    orderDate = $orderDate
    orderDesc = "Test Product Order"
    orderFee = 29.99
    productId = 1
    cart = @{ cartId = $cartId; userId = 1 }
} | ConvertTo-Json
Write-Host "Order body: $orderBody"
try {
    $orderResp = Invoke-RestMethod -Uri "http://localhost:8080/api/orders" -Method POST -ContentType "application/json" -Body $orderBody -Headers $headers
    Write-Host "ORDER: OK - orderId=$($orderResp.orderId)"
} catch {
    $status = $_.Exception.Response.StatusCode.value__
    Write-Host "ORDER ERROR: $status"
    try {
        $reader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
        Write-Host "BODY: $($reader.ReadToEnd())"
    } catch { Write-Host "Could not read body" }
}

# Step 4: Fetch all orders
Write-Host ""
Write-Host "=== FETCH ORDERS ==="
try {
    $ordersResp = Invoke-RestMethod -Uri "http://localhost:8080/api/orders" -Method GET -Headers $headers
    Write-Host "ORDERS: Found $($ordersResp.Count) orders"
    $ordersResp | ForEach-Object { Write-Host "  - Order #$($_.orderId): $($_.orderDesc) - Fee: $($_.orderFee)" }
} catch {
    $status = $_.Exception.Response.StatusCode.value__
    Write-Host "FETCH ORDERS ERROR: $status"
    try {
        $reader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
        Write-Host "BODY: $($reader.ReadToEnd())"
    } catch { Write-Host "Could not read body" }
}
