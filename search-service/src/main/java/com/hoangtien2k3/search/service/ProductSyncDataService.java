package com.hoangtien2k3.search.service;

import com.hoangtien2k3.search.constants.MessageCode;
import com.hoangtien2k3.search.document.Product;
import com.hoangtien2k3.search.exception.NotFoundException;
import com.hoangtien2k3.search.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * Handles individual product sync events from Kafka (Debezium CDC).
 * For bulk initial indexing, see {@link ProductInitialIndexService}.
 */
@Service
@RequiredArgsConstructor
public class ProductSyncDataService {
    private final ProductRepository productRepository;
    private final ProductInitialIndexService productInitialIndexService;

    public void createProduct(Long id) {
        // Re-index all products when a new product is created via Kafka event
        productInitialIndexService.indexAllProducts();
    }

    public void updateProduct(Long id) {
        // Re-index all products on update (simple approach for now)
        productInitialIndexService.indexAllProducts();
    }

    public void deleteProduct(Long id) {
        final boolean isProductExisted = productRepository.existsById(id);
        if (!isProductExisted) {
            throw new NotFoundException(MessageCode.PRODUCT_NOT_FOUND, id);
        }
        productRepository.deleteById(id);
    }
}
