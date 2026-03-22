package com.hoangtien2k3.paymentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SagaPaymentRequestDto {
    private Integer orderId;
    private Integer cartId;
    private String userId;
    private Double amount;
    private String orderDesc;
}
