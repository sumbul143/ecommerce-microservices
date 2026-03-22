package com.hoangtien2k3.search.viewmodel;

import com.hoangtien2k3.search.document.Product;

public record ProductGetVm(
        Long id,
        String name,
        String imageUrl,
        String sku,
        Double price,
        Integer stock,
        String category,
        Long categoryId) {

    public static ProductGetVm fromModel(Product product) {
        return new ProductGetVm(
                product.getId(),
                product.getName(),
                product.getImageUrl(),
                product.getSku(),
                product.getPrice(),
                product.getStock(),
                product.getCategory(),
                product.getCategoryId()
        );
    }
}
