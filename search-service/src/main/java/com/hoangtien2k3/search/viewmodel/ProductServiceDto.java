package com.hoangtien2k3.search.viewmodel;

import com.fasterxml.jackson.annotation.JsonProperty;

public record ProductServiceDto(
        Integer productId,
        String productTitle,
        String imageUrl,
        String sku,
        Double priceUnit,
        Integer quantity,
        @JsonProperty("category") CategoryServiceDto category
) {}
