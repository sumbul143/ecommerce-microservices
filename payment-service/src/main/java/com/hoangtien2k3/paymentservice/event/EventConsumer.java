package com.hoangtien2k3.paymentservice.event;

import com.google.gson.Gson;
import com.hoangtien2k3.paymentservice.constant.KafkaConstant;
import com.hoangtien2k3.paymentservice.dto.SagaPaymentRequestDto;
import com.hoangtien2k3.paymentservice.service.PaymentService;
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
    private PaymentService paymentService;

    @Autowired
    private EventProducer eventProducer;

    public EventConsumer(ReceiverOptions<String, String> receiverOptions) {
        KafkaReceiver.create(receiverOptions.subscription(Collections.singleton(KafkaConstant.PAYMENT_REQUEST_TOPIC)))
                .receive()
                .subscribe(record -> {
                    log.info("Payment-service received paymentRequest: {}", record.value());
                    try {
                        SagaPaymentRequestDto request = gson.fromJson(record.value(), SagaPaymentRequestDto.class);
                        paymentService.processFromSaga(request).subscribe(
                                result -> log.info("Saga payment processed for orderId={}", request.getOrderId()),
                                error -> log.error("Saga payment error for orderId={}: {}", request.getOrderId(), error.getMessage())
                        );
                    } catch (Exception e) {
                        log.error("Failed to process paymentRequest event: {}", e.getMessage());
                    }
                    record.receiverOffset().acknowledge();
                });
        log.info("Payment-service subscribed to Kafka topic: {}", KafkaConstant.PAYMENT_REQUEST_TOPIC);
    }

}
