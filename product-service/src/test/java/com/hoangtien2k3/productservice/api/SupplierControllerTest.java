package com.hoangtien2k3.productservice.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hoangtien2k3.productservice.dto.SupplierDto;
import com.hoangtien2k3.productservice.exception.wrapper.SupplierNotFoundException;
import com.hoangtien2k3.productservice.service.SupplierService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.junit.jupiter.SpringExtension;
import org.springframework.test.web.servlet.MockMvc;
import reactor.core.publisher.Flux;

import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(SpringExtension.class)
@WebMvcTest(value = SupplierController.class)
@AutoConfigureMockMvc(addFilters = false)
class SupplierControllerTest {

    @MockBean
    private SupplierService supplierService;

    @Autowired
    private MockMvc mockMvc;

   private ObjectMapper objectMapper = new ObjectMapper();

    private SupplierDto supplierDto;
    private SupplierDto supplierDto2;

    @BeforeEach
    void setUp() {
        supplierDto = SupplierDto.builder()
                .supplierId(1)
                .supplierName("Tech Supplies Inc")
                .contactPerson("John Doe")
                .email("supplier@techsupplies.com")
                .phone("+1-555-123-4567")
                .address("123 Tech Street")
                .city("San Francisco")
                .state("CA")
                .postalCode("94105")
                .country("USA")
                .rating(4.5)
                .isActive(true)
                .build();

        supplierDto2 = SupplierDto.builder()
                .supplierId(2)
                .supplierName("Global Parts Ltd")
                .contactPerson("Jane Smith")
                .email("sales@globalparts.com")
                .phone("+1-555-987-6543")
                .address("456 Global Avenue")
                .city("New York")
                .state("NY")
                .postalCode("10001")
                .country("USA")
                .rating(4.8)
                .isActive(true)
                .build();
    }

    // ========== FindAll Tests ==========

    @Test
    void testFindAll_ShouldReturnListOfSuppliers() throws Exception {
        List<SupplierDto> suppliers = List.of(supplierDto, supplierDto2);
        when(supplierService.findAll()).thenReturn(Flux.just(suppliers));

        mockMvc.perform(get("/api/suppliers")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON));

        verify(supplierService, times(1)).findAll();
    }

    @Test
    void testFindAll_ShouldReturnEmptyList() throws Exception {
        when(supplierService.findAll()).thenReturn(Flux.just(List.of()));

        mockMvc.perform(get("/api/suppliers")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());

        verify(supplierService, times(1)).findAll();
    }

    // ========== FindById Tests ==========

    @Test
    void testFindById_WithValidId_ShouldReturnSupplier() throws Exception {
        when(supplierService.findById(1)).thenReturn(supplierDto);

        mockMvc.perform(get("/api/suppliers/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.supplierId").value(1))
                .andExpect(jsonPath("$.supplierName").value("Tech Supplies Inc"))
                .andExpect(jsonPath("$.email").value("supplier@techsupplies.com"));

        verify(supplierService, times(1)).findById(1);
    }

    @Test
    void testFindById_WithInvalidId_ShouldThrowException() throws Exception {
        when(supplierService.findById(999)).thenThrow(new SupplierNotFoundException("Supplier with id[999] not found"));

        mockMvc.perform(get("/api/suppliers/999")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());

        verify(supplierService, times(1)).findById(999);
    }

    @Test
    void testFindById_WithBlankId_ShouldReturnBadRequest() throws Exception {
        mockMvc.perform(get("/api/suppliers/")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    // ========== Save (Create) Tests ==========

    @Test
    void testSave_WithValidData_ShouldReturnCreatedSupplier() throws Exception {
        SupplierDto newSupplier = SupplierDto.builder()
                .supplierName("New Supplier Corp")
                .contactPerson("Bob Wilson")
                .email("bob@newsupplier.com")
                .phone("+1-555-456-7890")
                .address("789 New Street")
                .city("Boston")
                .state("MA")
                .postalCode("02101")
                .country("USA")
                .rating(4.0)
                .isActive(true)
                .build();

        SupplierDto createdSupplier = SupplierDto.builder()
                .supplierId(3)
                .supplierName("New Supplier Corp")
                .contactPerson("Bob Wilson")
                .email("bob@newsupplier.com")
                .phone("+1-555-456-7890")
                .address("789 New Street")
                .city("Boston")
                .state("MA")
                .postalCode("02101")
                .country("USA")
                .rating(4.0)
                .isActive(true)
                .build();

        when(supplierService.save(any(SupplierDto.class))).thenReturn(createdSupplier);

        mockMvc.perform(post("/api/suppliers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(newSupplier)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.supplierId").value(3))
                .andExpect(jsonPath("$.supplierName").value("New Supplier Corp"));

        verify(supplierService, times(1)).save(any(SupplierDto.class));
    }

    @Test
    void testSave_WithNullData_ShouldReturnBadRequest() throws Exception {
        mockMvc.perform(post("/api/suppliers")
                .contentType(MediaType.APPLICATION_JSON)
                .content("null"))
                .andExpect(status().isBadRequest());

        verify(supplierService, times(0)).save(any());
    }

    @Test
    void testSave_WithMissingSupplierName_ShouldReturnBadRequest() throws Exception {
        String invalidSupplier = "{ \"email\": \"test@test.com\", \"phone\": \"+1-555-123-4567\" }";

        mockMvc.perform(post("/api/suppliers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(invalidSupplier))
                .andExpect(status().isBadRequest());

        verify(supplierService, times(0)).save(any());
    }

    @Test
    void testSave_WithInvalidEmail_ShouldReturnBadRequest() throws Exception {
        SupplierDto invalidSupplier = SupplierDto.builder()
                .supplierName("Test Supplier")
                .email("invalid-email")
                .phone("+1-555-123-4567")
                .build();

        mockMvc.perform(post("/api/suppliers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidSupplier)))
                .andExpect(status().isBadRequest());

        verify(supplierService, times(0)).save(any());
    }

    @Test
    void testSave_WithInvalidPhone_ShouldReturnBadRequest() throws Exception {
        SupplierDto invalidSupplier = SupplierDto.builder()
                .supplierName("Test Supplier")
                .email("test@test.com")
                .phone("123")
                .build();

        mockMvc.perform(post("/api/suppliers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidSupplier)))
                .andExpect(status().isBadRequest());

        verify(supplierService, times(0)).save(any());
    }

    // ========== Update Tests ==========

    @Test
    void testUpdate_WithValidData_ShouldReturnUpdatedSupplier() throws Exception {
        SupplierDto updateData = SupplierDto.builder()
                .supplierId(1)
                .supplierName("Updated Tech Supplies")
                .contactPerson("John Doe Updated")
                .email("updated@techsupplies.com")
                .phone("+1-555-111-2222")
                .address("123 Updated Tech Street")
                .city("San Francisco")
                .state("CA")
                .postalCode("94105")
                .country("USA")
                .rating(4.7)
                .isActive(true)
                .build();

        when(supplierService.update(any(SupplierDto.class))).thenReturn(updateData);

        mockMvc.perform(put("/api/suppliers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateData)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.supplierName").value("Updated Tech Supplies"));

        verify(supplierService, times(1)).update(any(SupplierDto.class));
    }

    @Test
    void testUpdate_WithNullData_ShouldReturnBadRequest() throws Exception {
        mockMvc.perform(put("/api/suppliers")
                .contentType(MediaType.APPLICATION_JSON)
                .content("null"))
                .andExpect(status().isBadRequest());

        verify(supplierService, times(0)).update(any(SupplierDto.class));
    }

    @Test
    void testUpdateWithId_WithValidId_ShouldReturnUpdatedSupplier() throws Exception {
        SupplierDto updateData = SupplierDto.builder()
                .supplierName("Updated Tech Supplies V2")
                .contactPerson("John Doe V2")
                .email("updated2@techsupplies.com")
                .phone("+1-555-222-3333")
                .address("123 Updated Tech Street V2")
                .city("San Francisco")
                .state("CA")
                .postalCode("94105")
                .country("USA")
                .rating(4.8)
                .isActive(true)
                .build();

        SupplierDto updatedSupplier = SupplierDto.builder()
                .supplierId(1)
                .supplierName("Updated Tech Supplies V2")
                .contactPerson("John Doe V2")
                .email("updated2@techsupplies.com")
                .phone("+1-555-222-3333")
                .address("123 Updated Tech Street V2")
                .city("San Francisco")
                .state("CA")
                .postalCode("94105")
                .country("USA")
                .rating(4.8)
                .isActive(true)
                .build();

        when(supplierService.update(eq(1), any(SupplierDto.class))).thenReturn(updatedSupplier);

        mockMvc.perform(put("/api/suppliers/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateData)))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.supplierId").value(1))
                .andExpect(jsonPath("$.supplierName").value("Updated Tech Supplies V2"));

        verify(supplierService, times(1)).update(eq(1), any(SupplierDto.class));
    }

    @Test
    void testUpdateWithId_WithInvalidId_ShouldThrowException() throws Exception {
        when(supplierService.update(eq(999), any(SupplierDto.class)))
                .thenThrow(new SupplierNotFoundException("Supplier not found with id: 999"));

        mockMvc.perform(put("/api/suppliers/999")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(supplierDto)))
                .andExpect(status().isBadRequest());

        verify(supplierService, times(1)).update(eq(999), any(SupplierDto.class));
    }

    // ========== Delete Tests ==========

    @Test
    void testDeleteById_WithValidId_ShouldReturnTrue() throws Exception {
        doNothing().when(supplierService).deleteById(1);

        mockMvc.perform(delete("/api/suppliers/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$").value(true));

        verify(supplierService, times(1)).deleteById(1);
    }

    @Test
    void testDeleteById_WithInvalidId_ShouldThrowException() throws Exception {
        doThrow(new SupplierNotFoundException("Supplier with id[999] not found"))
                .when(supplierService).deleteById(999);

        mockMvc.perform(delete("/api/suppliers/999")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());

        verify(supplierService, times(1)).deleteById(999);
    }

}
