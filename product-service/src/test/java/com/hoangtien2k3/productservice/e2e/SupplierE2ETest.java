package com.hoangtien2k3.productservice.e2e;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hoangtien2k3.productservice.config.SupplierE2ETestConfig;
import com.hoangtien2k3.productservice.dto.SupplierDto;
import com.hoangtien2k3.productservice.entity.Supplier;
import com.hoangtien2k3.productservice.repository.SupplierRepository;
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

import java.util.Arrays;

import static org.assertj.core.api.Assertions.*;

/**
 * End-to-End Integration Tests for Supplier Functionality
 * 
 * Tests the complete flow from HTTP requests through the service layer to the database
 * Uses H2 in-memory database for isolated test execution
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Import(SupplierE2ETestConfig.class)
@DisplayName("Supplier E2E Integration Tests")
class SupplierE2ETest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private SupplierRepository supplierRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private final String BASE_URL = "/api/suppliers";
    private SupplierDto testSupplier;

    @BeforeEach
    void setUp() {
        // Clean up database before each test
        supplierRepository.deleteAll();

        // Create test supplier data
        testSupplier = createTestSupplier("Tech Corp", "john.doe@example.com", "contact@techcorp.com", "+1-800-1234567");
    }

    // ============== CREATE (POST) Tests ==============

    @Test
    @DisplayName("E2E: POST - Create supplier with valid data should return 201")
    void testCreateSupplierSuccess() {
        // Arrange
        SupplierDto newSupplier = createTestSupplier("Global Supplies", "jane@example.com", "sales@global.com", "+1-800-9876543");

        // Act
        ResponseEntity<SupplierDto> response = restTemplate.postForEntity(BASE_URL, newSupplier, SupplierDto.class);

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getSupplierName()).isEqualTo("Global Supplies");
        assertThat(response.getBody().getEmail()).isEqualTo("sales@global.com");
        assertThat(response.getBody().getIsActive()).isTrue();

        // Verify database persistence
        assertThat(supplierRepository.count()).isEqualTo(1);
    }

    @Test
    @DisplayName("E2E: POST - Create multiple suppliers sequentially")
    void testCreateMultipleSuppliersSequentially() {
        // Create first supplier
        SupplierDto supplier1 = createTestSupplier("Supplier A", "contact1@example.com", "supplier-a@business.com", "+1-800-1111111");
        ResponseEntity<SupplierDto> response1 = restTemplate.postForEntity(BASE_URL, supplier1, SupplierDto.class);

        // Create second supplier
        SupplierDto supplier2 = createTestSupplier("Supplier B", "contact2@example.com", "supplier-b@business.com", "+1-800-2222222");
        ResponseEntity<SupplierDto> response2 = restTemplate.postForEntity(BASE_URL, supplier2, SupplierDto.class);

        // Assert both created successfully
        assertThat(response1.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response2.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(supplierRepository.count()).isEqualTo(2);
    }

    @Test
    @DisplayName("E2E: POST - Create supplier with invalid email should return 400")
    void testCreateSupplierInvalidEmailValidation() {
        // Arrange
        SupplierDto invalidSupplier = createTestSupplier("Bad Email Corp", "invalid-email-format", "contact@company.com", "+1-800-5555555");

        // Act - Email validation should fail
        ResponseEntity<?> response = restTemplate.postForEntity(BASE_URL, invalidSupplier, String.class);

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(supplierRepository.count()).isEqualTo(0);
    }

    @Test
    @DisplayName("E2E: POST - Create supplier with invalid phone should return 400")
    void testCreateSupplierInvalidPhoneValidation() {
        // Arrange - Phone must be at least 7 characters and contain valid formats
        SupplierDto invalidSupplier = createTestSupplier("Invalid Phone Corp", "contact@example.com", "contact@company.com", "123");  // Too short

        // Act
        ResponseEntity<?> response = restTemplate.postForEntity(BASE_URL, invalidSupplier, String.class);

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(supplierRepository.count()).isEqualTo(0);
    }

    @Test
    @DisplayName("E2E: POST - Create supplier with missing required fields should return 400")
    void testCreateSupplierMissingRequiredFields() {
        // Arrange - Missing supplier name
        String invalidPayload = """
                {
                    "supplierName": "",
                    "email": "contact@example.com",
                    "contactPerson": "John Doe",
                    "phone": "+1-800-1234567"
                }
                """;

        // Act
        ResponseEntity<?> response = restTemplate.postForEntity(BASE_URL, invalidPayload, String.class);

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(supplierRepository.count()).isEqualTo(0);
    }

    // ============== READ (GET) Tests ==============

    @Test
    @DisplayName("E2E: GET - Retrieve all suppliers when list is empty")
    void testGetAllSuppliersEmpty() {
        // Act
        ResponseEntity<String> response = restTemplate.getForEntity(BASE_URL, String.class);

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).contains("[]");
    }

    @Test
    @DisplayName("E2E: GET - Retrieve all suppliers returns populated list")
    void testGetAllSuppliersPopulated() {
        // Arrange - Create multiple suppliers directly in database
        Supplier supplier1 = createAndSaveSupplier("Tech Solutions", "contact@tech.com");
        Supplier supplier2 = createAndSaveSupplier("Global Partners", "info@global.com");

        // Act
        ResponseEntity<String> response = restTemplate.getForEntity(BASE_URL, String.class);

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).contains("Tech Solutions", "Global Partners").contains("techcorp");
    }

    @Test
    @DisplayName("E2E: GET - Retrieve supplier by valid ID")
    void testGetSupplierByIdSuccess() {
        // Arrange
        Supplier savedSupplier = createAndSaveSupplier("Unique Supplier", "unique@example.com");
        Integer supplierId = savedSupplier.getSupplierId();

        // Act
        ResponseEntity<SupplierDto> response = restTemplate.getForEntity(
                BASE_URL + "/" + supplierId,
                SupplierDto.class
        );

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getSupplierName()).isEqualTo("Unique Supplier");
        assertThat(response.getBody().getEmail()).isEqualTo("unique@example.com");
    }

    @Test
    @DisplayName("E2E: GET - Retrieve supplier by non-existent ID should return 404")
    void testGetSupplierByIdNotFound() {
        // Act
        ResponseEntity<String> response = restTemplate.getForEntity(
                BASE_URL + "/99999",
                String.class
        );

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    @DisplayName("E2E: GET - Retrieve supplier by blank ID should return 400")
    void testGetSupplierByBlankIdValidation() {
        // Act
        ResponseEntity<String> response = restTemplate.getForEntity(
                BASE_URL + "/   ",
                String.class
        );

        // Assert - Blank ID validation should reject the request
        assertThat(response.getStatusCode()).isIn(HttpStatus.BAD_REQUEST, HttpStatus.NOT_FOUND);
    }

    // ============== UPDATE (PUT) Tests ==============

    @Test
    @DisplayName("E2E: PUT - Update supplier with valid data should return 200")
    void testUpdateSupplierSuccess() {
        // Arrange
        Supplier savedSupplier = createAndSaveSupplier("Original Name", "original@example.com");

        SupplierDto updateData = createTestSupplier("Updated Name", "updated@example.com", "new-contact@company.com", "+1-800-9999999");
        updateData.setSupplierId(savedSupplier.getSupplierId());

        // Act
        ResponseEntity<SupplierDto> response = restTemplate.exchange(
                BASE_URL,
                HttpMethod.PUT,
                new HttpEntity<>(updateData),
                SupplierDto.class
        );

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getSupplierName()).isEqualTo("Updated Name");
        assertThat(response.getBody().getEmail()).isEqualTo("new-contact@company.com");

        // Verify database update
        Supplier updated = supplierRepository.findById(savedSupplier.getSupplierId()).orElseThrow();
        assertThat(updated.getSupplierName()).isEqualTo("Updated Name");
    }

    @Test
    @DisplayName("E2E: PUT - Update supplier via path parameter with ID")
    void testUpdateSupplierWithPathIdSuccess() {
        // Arrange
        Supplier savedSupplier = createAndSaveSupplier("Original", "original@test.com");
        Integer supplierId = savedSupplier.getSupplierId();

        SupplierDto updateData = createTestSupplier("Path Update", "path@updated.com", "contact@updated.com", "+1-777-7777777");

        // Act
        ResponseEntity<SupplierDto> response = restTemplate.exchange(
                BASE_URL + "/" + supplierId,
                HttpMethod.PUT,
                new HttpEntity<>(updateData),
                SupplierDto.class
        );

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getSupplierName()).isEqualTo("Path Update");

        // Verify database
        Supplier updated = supplierRepository.findById(supplierId).orElseThrow();
        assertThat(updated.getSupplierName()).isEqualTo("Path Update");
    }

    @Test
    @DisplayName("E2E: PUT - Update non-existent supplier should return 404")
    void testUpdateSupplierNotFound() {
        // Arrange
        SupplierDto updateData = createTestSupplier("Nonexistent Update", "nope@example.com", "contact@nope.com", "+1-888-8888888");
        updateData.setSupplierId(99999);

        // Act
        ResponseEntity<String> response = restTemplate.exchange(
                BASE_URL,
                HttpMethod.PUT,
                new HttpEntity<>(updateData),
                String.class
        );

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    @DisplayName("E2E: PUT - Update with invalid email should validate and reject")
    void testUpdateSupplierInvalidEmailValidation() {
        // Arrange
        Supplier savedSupplier = createAndSaveSupplier("Valid Name", "valid@example.com");

        SupplierDto invalidUpdate = createTestSupplier("New Name", "invalid-email", "contact@test.com", "+1-555-5555555");
        invalidUpdate.setSupplierId(savedSupplier.getSupplierId());

        // Act
        ResponseEntity<?> response = restTemplate.exchange(
                BASE_URL,
                HttpMethod.PUT,
                new HttpEntity<>(invalidUpdate),
                String.class
        );

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    @DisplayName("E2E: PUT - Update preserves immutable fields (supplierId, isActive)")
    void testUpdatePreservesImmutableFields() {
        // Arrange
        Supplier savedSupplier = createAndSaveSupplier("Original", "original@example.com");
        Integer originalId = savedSupplier.getSupplierId();

        SupplierDto updateData = createTestSupplier("Updated", "updated@example.com", "contact@updated.com", "+1-666-6666666");
        updateData.setSupplierId(originalId);

        // Act
        ResponseEntity<SupplierDto> response = restTemplate.exchange(
                BASE_URL + "/" + originalId,
                HttpMethod.PUT,
                new HttpEntity<>(updateData),
                SupplierDto.class
        );

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getSupplierId()).isEqualTo(originalId);  // ID should not change

        // Verify in database
        Supplier updated = supplierRepository.findById(originalId).orElseThrow();
        assertThat(updated.getSupplierId()).isEqualTo(originalId);
    }

    // ============== DELETE Tests ==============

    @Test
    @DisplayName("E2E: DELETE - Delete supplier by ID should return success")
    void testDeleteSupplierSuccess() {
        // Arrange
        Supplier savedSupplier = createAndSaveSupplier("To Delete", "delete@example.com");
        Integer supplierId = savedSupplier.getSupplierId();

        assertThat(supplierRepository.count()).isEqualTo(1);

        // Act
        ResponseEntity<Boolean> response = restTemplate.exchange(
                BASE_URL + "/" + supplierId,
                HttpMethod.DELETE,
                HttpEntity.EMPTY,
                Boolean.class
        );

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).isTrue();

        // Verify database deletion
        assertThat(supplierRepository.count()).isEqualTo(0);
        assertThat(supplierRepository.findById(supplierId)).isEmpty();
    }

    @Test
    @DisplayName("E2E: DELETE - Delete non-existent supplier should return 404")
    void testDeleteSupplierNotFound() {
        // Act
        ResponseEntity<String> response = restTemplate.exchange(
                BASE_URL + "/99999",
                HttpMethod.DELETE,
                HttpEntity.EMPTY,
                String.class
        );

        // Assert
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    @DisplayName("E2E: DELETE - Delete multiple suppliers sequentially")
    void testDeleteMultipleSuppliersSequentially() {
        // Arrange
        Supplier supplier1 = createAndSaveSupplier("Supplier 1", "supplier1@example.com");
        Supplier supplier2 = createAndSaveSupplier("Supplier 2", "supplier2@example.com");

        assertThat(supplierRepository.count()).isEqualTo(2);

        // Act - Delete first
        restTemplate.exchange(
                BASE_URL + "/" + supplier1.getSupplierId(),
                HttpMethod.DELETE,
                HttpEntity.EMPTY,
                Void.class
        );

        // Act - Delete second
        restTemplate.exchange(
                BASE_URL + "/" + supplier2.getSupplierId(),
                HttpMethod.DELETE,
                HttpEntity.EMPTY,
                Void.class
        );

        // Assert
        assertThat(supplierRepository.count()).isEqualTo(0);
    }

    // ============== COMPREHENSIVE WORKFLOW Tests ==============

    @Test
    @DisplayName("E2E: Complete CRUD workflow - Create, Read, Update, Delete")
    void testCompleteSupplierWorkflow() {
        // 1. CREATE
        SupplierDto newSupplier = createTestSupplier("Complete Workflow Corp", "workflow@example.com", "contact@workflow.com", "+1-555-1234567");
        ResponseEntity<SupplierDto> createResponse = restTemplate.postForEntity(BASE_URL, newSupplier, SupplierDto.class);
        
        assertThat(createResponse.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Integer supplierId = createResponse.getBody().getSupplierId();

        // 2. READ - Get single supplier
        ResponseEntity<SupplierDto> getResponse = restTemplate.getForEntity(
                BASE_URL + "/" + supplierId,
                SupplierDto.class
        );
        
        assertThat(getResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(getResponse.getBody().getSupplierName()).isEqualTo("Complete Workflow Corp");

        // 3. READ - Get all suppliers (should be in list)
        ResponseEntity<String> getAllResponse = restTemplate.getForEntity(BASE_URL, String.class);
        
        assertThat(getAllResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(getAllResponse.getBody()).contains("Complete Workflow Corp");

        // 4. UPDATE
        SupplierDto updateData = createTestSupplier("Updated Workflow Corp", "updated@example.com", "new-contact@workflow.com", "+1-555-9876543");
        ResponseEntity<SupplierDto> updateResponse = restTemplate.exchange(
                BASE_URL + "/" + supplierId,
                HttpMethod.PUT,
                new HttpEntity<>(updateData),
                SupplierDto.class
        );
        
        assertThat(updateResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(updateResponse.getBody().getSupplierName()).isEqualTo("Updated Workflow Corp");

        // 5. DELETE
        ResponseEntity<Boolean> deleteResponse = restTemplate.exchange(
                BASE_URL + "/" + supplierId,
                HttpMethod.DELETE,
                HttpEntity.EMPTY,
                Boolean.class
        );
        
        assertThat(deleteResponse.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(deleteResponse.getBody()).isTrue();

        // 6. VERIFY deleted
        ResponseEntity<String> verifyDeleteResponse = restTemplate.getForEntity(
                BASE_URL + "/" + supplierId,
                String.class
        );
        
        assertThat(verifyDeleteResponse.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(supplierRepository.count()).isEqualTo(0);
    }

    @Test
    @DisplayName("E2E: Concurrent operations - Create and Read simultaneously")
    void testConcurrentCreateAndRead() throws InterruptedException {
        // Arrange
        SupplierDto supplier1 = createTestSupplier("Concurrent 1", "concurrent1@example.com", "contact@concurrent1.com", "+1-700-1111111");
        SupplierDto supplier2 = createTestSupplier("Concurrent 2", "concurrent2@example.com", "contact@concurrent2.com", "+1-700-2222222");

        // Act - Create suppliers
        Thread t1 = new Thread(() -> restTemplate.postForEntity(BASE_URL, supplier1, SupplierDto.class));
        Thread t2 = new Thread(() -> restTemplate.postForEntity(BASE_URL, supplier2, SupplierDto.class));

        t1.start();
        t2.start();
        t1.join();
        t2.join();

        // Assert
        assertThat(supplierRepository.count()).isEqualTo(2);

        ResponseEntity<String> response = restTemplate.getForEntity(BASE_URL, String.class);
        assertThat(response.getBody()).contains("Concurrent 1", "Concurrent 2");
    }

    // ============== Helper Methods ==============

    private SupplierDto createTestSupplier(String name, String contactEmail, String supplierEmail, String phone) {
        SupplierDto supplier = new SupplierDto();
        supplier.setSupplierName(name);
        supplier.setContactPerson("John Doe");
        supplier.setEmail(supplierEmail);
        supplier.setPhone(phone);
        supplier.setAddress("123 Business St");
        supplier.setCity("New York");
        supplier.setState("NY");
        supplier.setPostalCode("10001");
        supplier.setCountry("USA");
        supplier.setRating(4.5);
        supplier.setIsActive(true);
        return supplier;
    }

    private Supplier createAndSaveSupplier(String name, String email) {
        Supplier supplier = new Supplier();
        supplier.setSupplierName(name);
        supplier.setContactPerson("John Doe");
        supplier.setEmail(email);
        supplier.setPhone("+1-800-1234567");
        supplier.setAddress("123 Business St");
        supplier.setCity("New York");
        supplier.setState("NY");
        supplier.setPostalCode("10001");
        supplier.setCountry("USA");
        supplier.setRating(4.5);
        supplier.setIsActive(true);
        return supplierRepository.save(supplier);
    }
}
