package com.hoangtien2k3.orderservice.config.kafka;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class ReactiveKafkaAppProperties {

    @Value("${kafka.bootstrap.servers}")
    public String bootstrapServers;

    @Value("${order.kafka.consumer-group-id}")
    public String consumerGroupId;

}
