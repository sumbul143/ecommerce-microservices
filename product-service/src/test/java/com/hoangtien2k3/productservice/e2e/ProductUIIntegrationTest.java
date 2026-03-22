package com.hoangtien2k3.productservice.e2e;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hoangtien2k3.productservice.config.SupplierE2ETestConfig;
import com.hoangtien2k3.productservice.dto.ProductDto;
import com.hoangtien2k3.productservice.dto.CategoryDto;
import com.hoangtien2k3.productservice.entity.Product;
import com.hoangtien2k3.productservice.repository.ProductRepository;
import com.hoangtien2k3.productservice.repository.CategoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.*;

/**
 * Integration Test for Product API (what the frontend actually calls)
 * 
 * The frontend's SupplierPage actually manages PRODUCTS via /api/products,
 * not suppliers via /api/suppliers. This test verifies the product API works.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Import(SupplierE2ETestConfig.class)
@DisplayName("Product API Integration Tests (Frontend UI Integration)")
class ProductUIIntegrationTest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    private final String BASE_URL = "/api/products";

    @BeforeEach
    void setUp() {
        productRepository.deleteAll();
        categoryRepository.deleteAll();
    }

    @Test
    @DisplayName("Integration: Frontend calls GET /api/products - Should return product list")
    void testFrontendGetAllProducts() {
        // Arrange - Create test product in database
        Product product = new Product();
        product.setProductTitle("Laptop");
        product.setSku("LAPTOP-001");
        product.setPriceUnit(999.99);
        product.setQuantity(10);
        product.setImageUrl("https://example.com/laptop.jpg");
        productRepository.save(product);

        // Act - Frontend makes request
        ResponseEntity<String> response = restTemplate.getForEntity(BASE_URL, String.class);

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).contains("Laptop", "LAPTOP-001");
        System.out.println("✅ Frontend can fetch products from /api/products");
    }

    @Test
    @DisplayName("Integration: Frontend creates product via POST /api/products")
    void testFrontendCreateProduct() {
        // Arrange - Frontend sends product data
        String productPayload = """
                {
                    "productTitle": "Mouse",
                    "sku": "MOUSE-001",
                    "priceUnit": 29.99,
                    "quantity": 100,
                    "imageUrl": "https://example.com/mouse.jpg"
                }
                """;

        // Act - Submit form
        ResponseEntity<String> response = restTemplate.postForEntity(
                BASE_URL,
                productPayload,
                String.class
        );

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(productRepository.count()).isEqualTo(1);
        System.out.println("✅ Frontend can create products via /api/products");
    }

    @Test
    @DisplayName("Integration: Frontend updates product via PUT /api/products/{id}")
    void testFrontendUpdateProduct() {
        // Arrange - Create existing product
        Product existing = new Product();
        existing.setProductTitle("Old Name");
        existing.setSku("SKU-001");
        existing.setPriceUnit(50.0);
        existing.setQuantity(5);
        Product saved = productRepository.save(existing);
        Integer productId = saved.getProductId();

        String updatePayload = """
                {
                    "productTitle": "Updated Name",
                    "sku": "SKU-001",
                    "priceUnit": 75.0,
                    "quantity": 10,
                    "imageUrl": "https://example.com/updated.jpg"
                }
                """;

        // Act - Frontend submits update
        ResponseEntity<String> response = restTemplate.exchange(
                BASE_URL + "/" + productId,
                HttpMethod.PUT,
                new HttpEntity<>(updatePayload),
                String.class
        );

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        Product updated = productRepository.findById(productId).orElseThrow();
        assertThat(updated.getProductTitle()).isEqualTo("Updated Name");
        assertThat(updated.getPriceUnit()).isEqualTo(75.0);
        System.out.println("✅ Frontend can update products via /api/products/{id}");
    }

    @Test
    @DisplayName("Integration: Frontend deletes product via DELETE /api/products/{id}")
    void testFrontendDeleteProduct() {
        // Arrange
        Product product = new Product();
        product.setProductTitle("Delete Me");
        product.setSku("DEL-001");
        product.setPriceUnit(10.0);
        product.setQuantity(1);
        Product saved = productRepository.save(product);
        Integer productId = saved.getProductId();

        assertThat(productRepository.count()).isEqualTo(1);

        // Act - Frontend sends delete request
        ResponseEntity<Boolean> response = restTemplate.exchange(
                BASE_URL + "/" + productId,
                HttpMethod.DELETE,
                HttpEntity.EMPTY,
                Boolean.class
        );

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isTrue();
        assertThat(productRepository.count()).isEqualTo(0);
        System.out.println("✅ Frontend can delete products via /api/products/{id}");
    }

    @Test
    @DisplayName("Integration: Complete workflow - Frontend creates → reads → updates → deletes")
    void testCompleteUIWorkflow() {
        // Step 1: USER CREATES PRODUCT via UI form
        String createPayload = """
                {
                    "productTitle": "Wireless Keyboard",
                    "sku": "KB-001",
                    "priceUnit": 75.00,
                    "quantity": 50,
                    "imageUrl": "https://example.com/keyboard.jpg"
                }
                """;

        ResponseEntity<String> createResponse = restTemplate.postForEntity(
                BASE_URL,
                createPayload,
                String.class
        );
        assertThat(createResponse.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        System.out.println("✅ Step 1: Product created via UI form");

        // Step 2: USER VIEWS ALL PRODUCTS in table
        ResponseEntity<String> listResponse = restTemplate.getForEntity(BASE_URL, String.class);
        assertThat(listResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(listResponse.getBody()).contains("Wireless Keyboard");
        System.out.println("✅ Step 2: Products displayed in UI table");

        // Step 3: USER CLICKS EDIT and UPDATES product
        Product product = productRepository.findAll().get(0);
        String updatePayload = """
                {
                    "productTitle": "Premium Wireless Keyboard",
                    "sku": "KB-001",
                    "priceUnit": 99.00,
                    "quantity": 30,
                    "imageUrl": "https://example.com/keyboard-premium.jpg"
                }
                """;

        ResponseEntity<String> updateResponse = restTemplate.exchange(
                BASE_URL + "/" + product.getProductId(),
                HttpMethod.PUT,
                new HttpEntity<>(updatePayload),
                String.class
        );
        assertThat(updateResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        System.out.println("✅ Step 3: Product updated via UI edit form");

        // Step 4: USER CLICKS DELETE with confirmation
        ResponseEntity<Boolean> deleteResponse = restTemplate.exchange(
                BASE_URL + "/" + product.getProductId(),
                HttpMethod.DELETE,
                HttpEntity.EMPTY,
                Boolean.class
        );
        assertThat(deleteResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        System.out.println("✅ Step 4: Product deleted via UI delete confirmation");

        // Final verification
        assertThat(productRepository.count()).isEqualTo(0);
        System.out.println("\n✅✅ COMPLETE UI-TO-BACKEND FLOW VERIFIED ✅✅");
    }
}
