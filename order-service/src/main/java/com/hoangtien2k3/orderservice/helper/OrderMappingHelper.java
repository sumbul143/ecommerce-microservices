package com.hoangtien2k3.orderservice.helper;

import com.hoangtien2k3.orderservice.dto.order.CartDto;
import com.hoangtien2k3.orderservice.dto.order.OrderDto;
import com.hoangtien2k3.orderservice.dto.product.ProductDto;
import com.hoangtien2k3.orderservice.entity.Cart;
import com.hoangtien2k3.orderservice.entity.Order;

public interface OrderMappingHelper {
    static OrderDto map(Order order) {
        if (order == null) return null;
        OrderDto.OrderDtoBuilder builder = OrderDto.builder()
                .orderId(order.getOrderId())
                .orderDate(order.getOrderDate())
                .orderDesc(order.getOrderDesc())
                .orderFee(order.getOrderFee())
                .productId(order.getProductId())
                .orderStatus(order.getOrderStatus());
        if (order.getCart() != null) {
            builder.cartDto(CartDto.builder()
                    .cartId(order.getCart().getCartId())
                    .userId(order.getCart().getUserId())
                    .build());
        }
        return builder.build();
    }

    static Order map(final OrderDto orderDto) {
        if (orderDto == null) return null;
        Order.OrderBuilder builder = Order.builder()
                .orderId(orderDto.getOrderId())
                .orderDate(orderDto.getOrderDate())
                .orderDesc(orderDto.getOrderDesc())
                .orderFee(orderDto.getOrderFee())
                .productId(orderDto.getProductId())
                .orderStatus(orderDto.getOrderStatus());
        if (orderDto.getCartDto() != null) {
            builder.cart(Cart.builder()
                    .cartId(orderDto.getCartDto().getCartId())
                    .userId(orderDto.getCartDto().getUserId())
                    .build());
        }
        return builder.build();
    }
}
