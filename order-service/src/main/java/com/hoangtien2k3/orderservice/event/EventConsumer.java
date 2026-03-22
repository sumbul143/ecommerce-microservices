package com.hoangtien2k3.orderservice.event;

import com.google.gson.Gson;
import com.hoangtien2k3.orderservice.constant.KafkaConstant;
import com.hoangtien2k3.orderservice.dto.SagaPaymentResultDto;
import com.hoangtien2k3.orderservice.service.OrderService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import reactor.kafka.receiver.KafkaReceiver;
import reactor.kafka.receiver.ReceiverOptions;

import java.util.Collections;

@Service
@Slf4j
public class EventConsumer {

    private final Gson gson = new Gson();

    @Autowired
    private OrderService orderService;

    public EventConsumer(ReceiverOptions<String, String> receiverOptions) {
        subscribeToTopic(receiverOptions, KafkaConstant.PAYMENT_COMPLETED_TOPIC);
        subscribeToTopic(receiverOptions, KafkaConstant.PAYMENT_FAILED_TOPIC);
    }

    private void subscribeToTopic(ReceiverOptions<String, String> receiverOptions, String topic) {
        KafkaReceiver.create(receiverOptions.subscription(Collections.singleton(topic)))
                .receive()
                .subscribe(record -> {
                    log.info("Order-service received event from topic={}: {}", topic, record.value());
                    try {
                        SagaPaymentResultDto result = gson.fromJson(record.value(), SagaPaymentResultDto.class);
                        if (result.isSuccess()) {
                            orderService.confirmOrder(result.getOrderId()).subscribe(
                                    v -> log.info("Order {} confirmed via Saga", result.getOrderId()),
                                    e -> log.error("Error confirming order {}: {}", result.getOrderId(), e.getMessage())
                            );
                        } else {
                            orderService.cancelOrder(result.getOrderId()).subscribe(
                                    v -> log.info("Order {} cancelled via Saga: {}", result.getOrderId(), result.getReason()),
                                    e -> log.error("Error cancelling order {}: {}", result.getOrderId(), e.getMessage())
                            );
                        }
                    } catch (Exception e) {
                        log.error("Failed to process payment result event: {}", e.getMessage());
                    }
                    record.receiverOffset().acknowledge();
                });
        log.info("Order-service subscribed to Kafka topic: {}", topic);
    }

}
