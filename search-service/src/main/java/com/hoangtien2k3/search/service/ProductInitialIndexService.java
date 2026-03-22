package com.hoangtien2k3.search.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hoangtien2k3.search.config.ServiceUrlConfig;
import com.hoangtien2k3.search.document.Product;
import com.hoangtien2k3.search.repository.ProductRepository;
import com.hoangtien2k3.search.viewmodel.ProductServiceDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.time.ZonedDateTime;
import java.util.Collections;
import java.util.List;
import java.util.stream.StreamSupport;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductInitialIndexService {

    private final ProductRepository productRepository;
    private final ServiceUrlConfig serviceUrlConfig;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        log.info("Application ready — starting initial product indexing into Elasticsearch");
        indexAllProducts();
    }

    public void indexAllProducts() {
        try {
            URI url = UriComponentsBuilder.fromHttpUrl(serviceUrlConfig.product())
                    .path("/api/products")
                    .build().toUri();

            String body = restClient.get().uri(url).retrieve().body(String.class);
            if (body == null || body.isBlank()) {
                log.warn("No response from product-service, skipping indexing");
                return;
            }

            List<ProductServiceDto> products = parseProducts(body);
            if (products.isEmpty()) {
                log.warn("No products found in product-service response");
                return;
            }

            List<Product> docs = products.stream()
                    .map(this::toDocument)
                    .toList();

            productRepository.saveAll(docs);
            log.info("Successfully indexed {} products into Elasticsearch", docs.size());

        } catch (Exception e) {
            log.error("Failed to index products from product-service: {}", e.getMessage());
        }
    }

    private List<ProductServiceDto> parseProducts(String json) {
        try {
            JsonNode root = objectMapper.readTree(json);
            // Handle [[{...}]] (Flux<List<Product>>) or [{...}] formats
            JsonNode items = root.isArray() && root.size() > 0 && root.get(0).isArray()
                    ? root.get(0)
                    : root;
            return objectMapper.convertValue(items, new TypeReference<List<ProductServiceDto>>() {});
        } catch (Exception e) {
            log.error("Failed to parse product-service response: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    private Product toDocument(ProductServiceDto dto) {
        return Product.builder()
                .id(dto.productId() != null ? dto.productId().longValue() : null)
                .name(dto.productTitle())
                .imageUrl(dto.imageUrl())
                .sku(dto.sku())
                .price(dto.priceUnit())
                .stock(dto.quantity())
                .category(dto.category() != null ? dto.category().categoryTitle() : null)
                .categoryId(dto.category() != null && dto.category().categoryId() != null
                        ? dto.category().categoryId().longValue() : null)
                .createdOn(ZonedDateTime.now())
                .build();
    }
}
