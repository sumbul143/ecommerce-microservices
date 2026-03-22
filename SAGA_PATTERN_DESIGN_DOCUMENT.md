# Saga Pattern Design Document

## E-Commerce Microservices — Order-Payment Saga

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Architecture Overview](#2-architecture-overview)
3. [Saga Type: Choreography-Based](#3-saga-type-choreography-based)
4. [Participating Services](#4-participating-services)
5. [Kafka Topic Design](#5-kafka-topic-design)
6. [Event Flow — Sequence Diagrams](#6-event-flow--sequence-diagrams)
7. [State Machines](#7-state-machines)
8. [Implementation Details](#8-implementation-details)
9. [Compensating Transactions](#9-compensating-transactions)
10. [DTO Contracts](#10-dto-contracts)
11. [Kafka Configuration](#11-kafka-configuration)
12. [Error Handling & Resilience](#12-error-handling--resilience)
13. [File Reference Map](#13-file-reference-map)
14. [Limitations & Improvement Recommendations](#14-limitations--improvement-recommendations)

---

## 1. Executive Summary

This project implements a **Choreography-based Saga Pattern** using **Apache Kafka** and **Project Reactor (reactive Kafka)** to manage the distributed transaction between the **Order Service** and **Payment Service**. When a customer places an order, the system coordinates payment processing asynchronously through Kafka events and handles failures via compensating transactions (order cancellation).

### Key Characteristics

| Aspect                  | Implementation                                      |
|-------------------------|-----------------------------------------------------|
| **Saga Style**          | Choreography (event-driven, no central orchestrator) |
| **Message Broker**      | Apache Kafka                                        |
| **Reactive Framework**  | Project Reactor + Reactor Kafka                     |
| **Serialization**       | JSON (Gson)                                         |
| **Services Involved**   | Order Service, Payment Service, Notification Service |
| **Kafka Topics**        | 3 (paymentRequest, paymentCompleted, paymentFailed) |
| **Compensating Action** | Order cancellation (PENDING → CANCELLED)            |

---

## 2. Architecture Overview

```mermaid
graph TB
    subgraph "Order Service"
        A[OrderServiceImpl.save] -->|Publishes| B[paymentRequest Topic]
        G[EventConsumer] -->|Subscribes| E[paymentCompleted Topic]
        G -->|Subscribes| F[paymentFailed Topic]
        G -->|Success| H[confirmOrder]
        G -->|Failure| I[cancelOrder]
    end

    subgraph "Kafka Broker"
        B[paymentRequest]
        E[paymentCompleted]
        F[paymentFailed]
    end

    subgraph "Payment Service"
        C[EventConsumer] -->|Subscribes| B
        C --> D[PaymentServiceImpl.processFromSaga]
        D -->|Success| E
        D -->|Error| F
    end

    subgraph "Notification Service"
        J[EventConsumer] -->|Subscribes| E
        J --> K[EmailService.sendSimpleMail]
    end

    style B fill:#4a90d9,color:#fff
    style E fill:#2ecc71,color:#fff
    style F fill:#e74c3c,color:#fff
```

**Data flow**: Each service owns its local database and communicates only through Kafka events. No direct synchronous calls exist between order and payment services in the Saga flow.

---

## 3. Saga Type: Choreography-Based

In a **choreography-based saga**, there is no central orchestrator. Each service:
1. Listens to events relevant to its domain
2. Performs its local transaction
3. Publishes the result as a new event

**Why choreography was chosen for this project:**
- **Simplicity**: Only 2 primary services in the transaction (Order + Payment)
- **Loose coupling**: Services don't need to know about each other's internals
- **Reactive fit**: Pairs naturally with the Project Reactor + Kafka Receiver pattern
- **No single point of failure**: No central coordinator that can become a bottleneck

---

## 4. Participating Services

### 4.1 Order Service (Saga Initiator)

| Responsibility | Details |
|---|---|
| **Role** | Initiates the saga by publishing a payment request |
| **Port** | 8082 |
| **Database** | MySQL (`order_db`) |
| **Publishes** | `paymentRequest` topic |
| **Consumes** | `paymentCompleted`, `paymentFailed` topics |
| **Consumer Group** | `order-groupId` |
| **Compensating Action** | `cancelOrder()` — sets OrderStatus to CANCELLED |

### 4.2 Payment Service (Saga Participant)

| Responsibility | Details |
|---|---|
| **Role** | Processes payment and publishes the result |
| **Port** | 8083 |
| **Database** | MySQL (`payment_db`) |
| **Publishes** | `paymentCompleted` or `paymentFailed` topics |
| **Consumes** | `paymentRequest` topic |
| **Consumer Group** | `payment-groupId` |
| **Local Transaction** | Creates a `Payment` entity with status COMPLETED |

### 4.3 Notification Service (Saga Observer)

| Responsibility | Details |
|---|---|
| **Role** | Observes payment success events and sends email notifications |
| **Port** | 8093 |
| **Consumes** | `paymentCompleted` (via `STATUS_PAYMENT_SUCCESSFUL` constant) |
| **Action** | Sends confirmation email + persists payment record locally |

---

## 5. Kafka Topic Design

| Topic | Producer | Consumer(s) | Payload | Purpose |
|---|---|---|---|---|
| `paymentRequest` | Order Service | Payment Service | `SagaPaymentRequestDto` | Initiate payment processing |
| `paymentCompleted` | Payment Service | Order Service, Notification Service | `SagaPaymentResultDto` | Signal payment success |
| `paymentFailed` | Payment Service | Order Service | `SagaPaymentResultDto` | Signal payment failure |

### Topic Flow

```
Order Created → [paymentRequest] → Payment Processing
                                         │
                              ┌──────────┴──────────┐
                              ▼                      ▼
                     [paymentCompleted]       [paymentFailed]
                        │        │                   │
                        ▼        ▼                   ▼
                 Order         Notification    Order
                 Confirmed     Email Sent      Cancelled
```

---

## 6. Event Flow — Sequence Diagrams

### 6.1 Happy Path (Payment Succeeds)

```mermaid
sequenceDiagram
    participant Client
    participant OrderService
    participant Kafka
    participant PaymentService
    participant NotificationService

    Client->>OrderService: POST /api/orders
    OrderService->>OrderService: Save Order (status=PENDING)
    OrderService->>Kafka: Publish → paymentRequest
    Note right of OrderService: SagaPaymentRequestDto {orderId, cartId, userId, amount, orderDesc}

    Kafka->>PaymentService: Consume ← paymentRequest
    PaymentService->>PaymentService: Create Payment record (status=COMPLETED, isPayed=true)
    PaymentService->>Kafka: Publish → paymentCompleted
    Note right of PaymentService: SagaPaymentResultDto {orderId, success=true, reason}

    par Parallel Event Processing
        Kafka->>OrderService: Consume ← paymentCompleted
        OrderService->>OrderService: confirmOrder() → status=CONFIRMED
    and
        Kafka->>NotificationService: Consume ← paymentCompleted
        NotificationService->>NotificationService: Send confirmation email
    end
```

### 6.2 Failure Path (Payment Fails — Compensating Transaction)

```mermaid
sequenceDiagram
    participant Client
    participant OrderService
    participant Kafka
    participant PaymentService

    Client->>OrderService: POST /api/orders
    OrderService->>OrderService: Save Order (status=PENDING)
    OrderService->>Kafka: Publish → paymentRequest

    Kafka->>PaymentService: Consume ← paymentRequest
    PaymentService->>PaymentService: ❌ Payment processing fails (exception)
    PaymentService->>Kafka: Publish → paymentFailed
    Note right of PaymentService: SagaPaymentResultDto {orderId, success=false, reason="error message"}

    Kafka->>OrderService: Consume ← paymentFailed
    OrderService->>OrderService: cancelOrder() → status=CANCELLED
    Note right of OrderService: Compensating Transaction Complete
```

---

## 7. State Machines

### 7.1 Order State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING: Order Created (save)
    PENDING --> CONFIRMED: paymentCompleted event received
    PENDING --> CANCELLED: paymentFailed event received
    CONFIRMED --> [*]
    CANCELLED --> [*]
```

| State | Trigger | Source File |
|---|---|---|
| `PENDING` | `OrderServiceImpl.save()` sets initial status | `OrderServiceImpl.java:122` |
| `CONFIRMED` | `OrderServiceImpl.confirmOrder()` on success event | `OrderServiceImpl.java:148` |
| `CANCELLED` | `OrderServiceImpl.cancelOrder()` on failure event | `OrderServiceImpl.java:156` |

### 7.2 Payment State Machine

```mermaid
stateDiagram-v2
    [*] --> COMPLETED: processFromSaga() success
    [*] --> FAILED: processFromSaga() error
    COMPLETED --> [*]
    FAILED --> [*]
```

The Payment entity tracks status via `PaymentStatus` enum (`NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`). In the Saga flow, `processFromSaga()` directly creates payment with `COMPLETED` status on success.

---

## 8. Implementation Details

### 8.1 Order Service — Saga Initiation

**File**: `order-service/src/main/java/com/hoangtien2k3/orderservice/service/impl/OrderServiceImpl.java`

```java
@Override
public Mono<OrderDto> save(final OrderDto orderDto) {
    // 1. Force status to PENDING for new orders
    orderDto.setOrderStatus(OrderStatus.PENDING);

    return Mono.fromSupplier(() ->
            OrderMappingHelper.map(orderRepository.save(OrderMappingHelper.map(orderDto))))
        .flatMap(savedOrderDto -> {
            // 2. Build the Saga payment request
            SagaPaymentRequestDto request = SagaPaymentRequestDto.builder()
                    .orderId(savedOrderDto.getOrderId())
                    .cartId(savedOrderDto.getCartDto() != null
                            ? savedOrderDto.getCartDto().getCartId() : null)
                    .userId(savedOrderDto.getCartDto() != null
                            ? String.valueOf(savedOrderDto.getCartDto().getUserId()) : null)
                    .amount(savedOrderDto.getOrderFee())
                    .orderDesc(savedOrderDto.getOrderDesc())
                    .build();

            // 3. Publish to Kafka and return the saved order
            return eventProducer
                    .send(KafkaConstant.PAYMENT_REQUEST_TOPIC, gson.toJson(request))
                    .thenReturn(savedOrderDto);
        });
}
```

### 8.2 Payment Service — Saga Processing

**File**: `payment-service/src/main/java/com/hoangtien2k3/paymentservice/service/impl/PaymentServiceImpl.java`

```java
@Override
public Mono<Void> processFromSaga(SagaPaymentRequestDto request) {
    return Mono.fromCallable(() -> {
                // 1. Create and persist Payment record
                PaymentDto paymentDto = PaymentDto.builder()
                        .isPayed(true)
                        .paymentStatus(PaymentStatus.COMPLETED)
                        .orderId(request.getOrderId())
                        .userId(request.getUserId() != null
                                ? Long.parseLong(request.getUserId()) : null)
                        .amount(request.getAmount())
                        .currency("INR")
                        .build();
                return PaymentMappingHelper.map(
                        paymentRepository.save(PaymentMappingHelper.map(paymentDto)));
            })
            .subscribeOn(Schedulers.boundedElastic())
            .flatMap(savedPayment -> {
                // 2. SUCCESS → publish paymentCompleted
                SagaPaymentResultDto result = SagaPaymentResultDto.builder()
                        .orderId(request.getOrderId())
                        .success(true)
                        .reason("Payment completed successfully")
                        .build();
                return eventProducer
                        .send(KafkaConstant.PAYMENT_COMPLETED_TOPIC, gson.toJson(result))
                        .then();
            })
            .onErrorResume(error -> {
                // 3. FAILURE → publish paymentFailed (triggers compensating tx)
                SagaPaymentResultDto result = SagaPaymentResultDto.builder()
                        .orderId(request.getOrderId())
                        .success(false)
                        .reason(error.getMessage())
                        .build();
                return eventProducer
                        .send(KafkaConstant.PAYMENT_FAILED_TOPIC, gson.toJson(result))
                        .then();
            });
}
```

### 8.3 Order Service — Event Consumer (Saga Reply Handler)

**File**: `order-service/src/main/java/com/hoangtien2k3/orderservice/event/EventConsumer.java`

```java
public EventConsumer(ReceiverOptions<String, String> receiverOptions) {
    // Subscribe to both reply topics
    subscribeToTopic(receiverOptions, KafkaConstant.PAYMENT_COMPLETED_TOPIC);
    subscribeToTopic(receiverOptions, KafkaConstant.PAYMENT_FAILED_TOPIC);
}

private void subscribeToTopic(ReceiverOptions<String, String> receiverOptions, String topic) {
    KafkaReceiver.create(receiverOptions.subscription(Collections.singleton(topic)))
            .receive()
            .subscribe(record -> {
                SagaPaymentResultDto result = gson.fromJson(record.value(), SagaPaymentResultDto.class);
                if (result.isSuccess()) {
                    orderService.confirmOrder(result.getOrderId()).subscribe();
                } else {
                    orderService.cancelOrder(result.getOrderId()).subscribe();
                }
                record.receiverOffset().acknowledge();
            });
}
```

### 8.4 Compensating Transactions

**File**: `order-service/src/main/java/com/hoangtien2k3/orderservice/service/impl/OrderServiceImpl.java`

```java
@Override
public Mono<Void> confirmOrder(Integer orderId) {
    return Mono.fromRunnable(() -> orderRepository.findById(orderId).ifPresent(order -> {
        order.setOrderStatus(OrderStatus.CONFIRMED);
        orderRepository.save(order);
    }));
}

@Override
public Mono<Void> cancelOrder(Integer orderId) {
    return Mono.fromRunnable(() -> orderRepository.findById(orderId).ifPresent(order -> {
        order.setOrderStatus(OrderStatus.CANCELLED);
        orderRepository.save(order);
    }));
}
```

---

## 9. Compensating Transactions

The compensating transaction is the mechanism to **undo** or **neutralize** a previously committed local transaction when a downstream step fails.

### Saga Steps & Compensations

| Step | Service | Action | Compensating Action (on failure) |
|---|---|---|---|
| 1 | Order Service | Create order (PENDING) | Cancel order (CANCELLED) |
| 2 | Payment Service | Process payment | Publish `paymentFailed` event |
| 3 | Order Service | Confirm order (CONFIRMED) | — (terminal state) |

### Compensation Flow

```
Step 1: Order Created (PENDING)
    │
    ├── Step 2 SUCCESS → Step 3: Order Confirmed (CONFIRMED) ✅
    │
    └── Step 2 FAILURE → Compensate Step 1: Order Cancelled (CANCELLED) ↩️
```

**Key principle**: The payment service never leaves an inconsistent state—if the payment DB write fails, it catches the error in `onErrorResume()` and publishes `paymentFailed`, which triggers the order cancellation compensation.

---

## 10. DTO Contracts

### SagaPaymentRequestDto

Published by **Order Service** → Consumed by **Payment Service**

```java
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SagaPaymentRequestDto {
    private Integer orderId;    // Reference to the order being paid
    private Integer cartId;     // Shopping cart reference
    private String userId;      // User placing the order
    private Double amount;      // Payment amount (orderFee)
    private String orderDesc;   // Order description
}
```

### SagaPaymentResultDto

Published by **Payment Service** → Consumed by **Order Service**

```java
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SagaPaymentResultDto {
    private Integer orderId;    // Reference back to the original order
    private boolean success;    // true = completed, false = failed
    private String reason;      // Description of result/error
}
```

> **Note**: Both DTOs are duplicated in `order-service` and `payment-service` packages. They are not in the shared `common-lib` module.

---

## 11. Kafka Configuration

### Reactive Kafka Setup

Both services use **Reactor Kafka** (`reactor-kafka`) for non-blocking event production and consumption.

**Producer Configuration** (identical in both services):
```java
Map<String, Object> props = new HashMap<>();
props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
props.put(ProducerConfig.ACKS_CONFIG, "all");               // Strongest durability
props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
```

**Consumer Configuration**:
```java
Map<String, Object> propsReceiver = new HashMap<>();
propsReceiver.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
propsReceiver.put(ConsumerConfig.GROUP_ID_CONFIG, consumerGroupId);  // Unique per service
propsReceiver.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
propsReceiver.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
```

### Application Properties

| Service | Property | Value |
|---|---|---|
| Order Service | `kafka.bootstrap.servers` | `${KAFKA_SERVERS:localhost:9092}` |
| Order Service | `order.kafka.consumer-group-id` | `order-groupId` |
| Payment Service | `kafka.bootstrap.servers` | `${KAFKA_SERVERS:localhost:9092}` |
| Payment Service | `payment.kafka.consumer-group-id` | `payment-groupId` |

---

## 12. Error Handling & Resilience

### Current Implementation

| Concern | Approach |
|---|---|
| **Payment failure** | `onErrorResume()` catches any exception, publishes `paymentFailed` event |
| **Event deserialization error** | Try-catch in EventConsumer, logs error, acknowledges offset |
| **Kafka publish failure** | `doOnError()` logs the failure |
| **Offset management** | Manual acknowledgment (`record.receiverOffset().acknowledge()`) |
| **Consumer groups** | Separate group IDs ensure independent consumption |
| **Producer durability** | `acks=all` ensures messages are replicated before acknowledgment |

### What Happens in Edge Cases

| Scenario | Current Behavior |
|---|---|
| Kafka broker down | Order is saved (PENDING) but payment request not published. Order stays PENDING indefinitely. |
| Payment service crashes mid-processing | Kafka offset not acknowledged → message redelivered on restart. |
| Duplicate event delivery | No idempotency guard → could result in duplicate payments. |
| Order service misses reply event | Order stays in PENDING state indefinitely. |

---

## 13. File Reference Map

### Order Service
| File | Purpose |
|---|---|
| `order-service/src/.../entity/Order.java` | Order entity with `OrderStatus` field |
| `order-service/src/.../helper/OrderStatus.java` | Enum: PENDING, CONFIRMED, CANCELLED |
| `order-service/src/.../service/impl/OrderServiceImpl.java` | Saga initiation + compensation handlers |
| `order-service/src/.../event/EventConsumer.java` | Kafka consumer for payment result events |
| `order-service/src/.../event/EventProducer.java` | Kafka producer wrapper |
| `order-service/src/.../dto/SagaPaymentRequestDto.java` | Outgoing payment request DTO |
| `order-service/src/.../dto/SagaPaymentResultDto.java` | Incoming payment result DTO |
| `order-service/src/.../constant/KafkaConstant.java` | Topic name constants |
| `order-service/src/.../config/kafka/CommonConfiguration.java` | Kafka sender/receiver beans |
| `order-service/src/.../config/kafka/ReactiveKafkaAppProperties.java` | Kafka connection properties |

### Payment Service
| File | Purpose |
|---|---|
| `payment-service/src/.../entity/Payment.java` | Payment entity with amount, status, orderId |
| `payment-service/src/.../helper/PaymentStatus.java` | Enum: NOT_STARTED, IN_PROGRESS, COMPLETED |
| `payment-service/src/.../service/impl/PaymentServiceImpl.java` | `processFromSaga()` — payment processing + result publishing |
| `payment-service/src/.../event/EventConsumer.java` | Kafka consumer for payment request events |
| `payment-service/src/.../event/EventProducer.java` | Kafka producer wrapper |
| `payment-service/src/.../dto/SagaPaymentRequestDto.java` | Incoming payment request DTO |
| `payment-service/src/.../dto/SagaPaymentResultDto.java` | Outgoing payment result DTO |
| `payment-service/src/.../constant/KafkaConstant.java` | Topic name + status constants |

### Notification Service
| File | Purpose |
|---|---|
| `notification-service/src/.../event/EventConsumer.java` | Listens for payment success, sends email |
| `notification-service/src/.../constant/KafkaConstant.java` | Topic name constants |

---

## 14. Limitations & Improvement Recommendations

### Current Limitations

| # | Limitation | Impact |
|---|---|---|
| 1 | **No idempotency** | Duplicate Kafka deliveries can create duplicate payments |
| 2 | **No saga timeout** | Orders stuck in PENDING if payment service never responds |
| 3 | **Duplicated DTOs** | `SagaPaymentRequestDto` and `SagaPaymentResultDto` exist in both services instead of `common-lib` |
| 4 | **No dead letter queue** | Failed messages have no retry/DLQ mechanism |
| 5 | **Limited participants** | Only Order ↔ Payment; Inventory is not part of the Saga |
| 6 | **No saga state tracking** | No dedicated saga log or state table to track saga progress |
| 7 | **Blocking JPA in reactive chain** | `orderRepository.save()` is blocking JPA inside `Mono.fromSupplier()` |

### Recommended Improvements

#### 1. Idempotency Keys
Add a unique `sagaId` / `requestId` to `SagaPaymentRequestDto` and check for duplicates before processing:
```java
if (paymentRepository.existsByOrderIdAndSagaId(request.getOrderId(), request.getSagaId())) {
    log.warn("Duplicate saga request ignored");
    return Mono.empty();
}
```

#### 2. Saga Timeout with Scheduled Compensation
Add a scheduled job to cancel orders stuck in PENDING beyond a threshold:
```java
@Scheduled(fixedRate = 60000)
public void cancelStaleOrders() {
    LocalDateTime threshold = LocalDateTime.now().minusMinutes(5);
    orderRepository.findByOrderStatusAndOrderDateBefore(OrderStatus.PENDING, threshold)
        .forEach(order -> cancelOrder(order.getOrderId()));
}
```

#### 3. Move DTOs to `common-lib`
Consolidate `SagaPaymentRequestDto` and `SagaPaymentResultDto` into the shared `common-lib` module.

#### 4. Add Dead Letter Queue (DLQ)
Configure Kafka DLQ topics for messages that fail processing after N retries:
```yaml
# Topic: paymentRequest.DLT (Dead Letter Topic)
```

#### 5. Extend Saga to Include Inventory
Add inventory reservation as a saga step:
```
Order (PENDING) → Inventory (RESERVED) → Payment (COMPLETED) → Order (CONFIRMED)
                                       ↓ failure
                   Inventory (RELEASED) ← Payment (FAILED) → Order (CANCELLED)
```

#### 6. Add Saga State Table
Create a `saga_state` table to track the progress of each saga instance:
```sql
CREATE TABLE saga_state (
    saga_id VARCHAR(36) PRIMARY KEY,
    order_id INT NOT NULL,
    current_step VARCHAR(50),
    status VARCHAR(20),      -- STARTED, COMPLETED, COMPENSATING, FAILED
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

---

## Appendix: Technology Stack

| Component | Technology |
|---|---|
| **Framework** | Spring Boot 3.3.5 / Spring WebFlux |
| **Language** | Java 17 |
| **Reactive Kafka** | `io.projectreactor.kafka:reactor-kafka` |
| **Serialization** | Gson (JSON) |
| **Database** | MySQL (Order, Payment), PostgreSQL (others) |
| **Service Discovery** | Eureka (Spring Cloud Netflix) |
| **API Gateway** | Spring Cloud Gateway |
| **Build** | Maven |

---

*Document generated from codebase analysis of the ecommerce-microservices project.*
