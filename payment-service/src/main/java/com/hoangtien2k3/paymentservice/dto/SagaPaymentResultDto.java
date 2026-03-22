package com.hoangtien2k3.paymentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SagaPaymentResultDto {
    private Integer orderId;
    private boolean success;
    private String reason;
}
