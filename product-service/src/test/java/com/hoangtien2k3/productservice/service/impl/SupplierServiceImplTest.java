package com.hoangtien2k3.productservice.service.impl;

import com.hoangtien2k3.productservice.dto.SupplierDto;
import com.hoangtien2k3.productservice.entity.Supplier;
import com.hoangtien2k3.productservice.exception.wrapper.SupplierNotFoundException;
import com.hoangtien2k3.productservice.helper.SupplierMappingHelper;
import com.hoangtien2k3.productservice.repository.SupplierRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SupplierServiceImplTest {

    @Mock
    private SupplierRepository supplierRepository;

    @InjectMocks
    private SupplierServiceImpl supplierService;

    private Supplier supplier1;
    private Supplier supplier2;
    private SupplierDto supplierDto1;
    private SupplierDto supplierDto2;

    @BeforeEach
    void setUp() {
        supplier1 = Supplier.builder()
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

        supplier2 = Supplier.builder()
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

        supplierDto1 = SupplierMappingHelper.map(supplier1);
        supplierDto2 = SupplierMappingHelper.map(supplier2);
    }

    // ========== FindAll Tests ==========

    @Test
    void testFindAll_ShouldReturnAllSuppliers() {
        List<Supplier> suppliers = List.of(supplier1, supplier2);
        when(supplierRepository.findAll()).thenReturn(suppliers);

        Flux<List<SupplierDto>> result = supplierService.findAll();
        List<SupplierDto> resultList = result.blockFirst();

        assertNotNull(resultList);
        assertEquals(2, resultList.size());
        verify(supplierRepository, times(1)).findAll();
    }

    @Test
    void testFindAll_ShouldReturnEmptyList() {
        when(supplierRepository.findAll()).thenReturn(List.of());

        Flux<List<SupplierDto>> result = supplierService.findAll();
        List<SupplierDto> resultList = result.blockFirst();

        assertNotNull(resultList);
        assertTrue(resultList.isEmpty());
        verify(supplierRepository, times(1)).findAll();
    }

    @Test
    void testFindAll_WhenExceptionThrown_ShouldReturnEmpty() {
        when(supplierRepository.findAll()).thenThrow(new RuntimeException("Database error"));

        Flux<List<SupplierDto>> result = supplierService.findAll();
        List<SupplierDto> resultList = result.blockFirst();

        assertNull(resultList);
        verify(supplierRepository, times(1)).findAll();
    }

    // ========== FindById Tests ==========

    @Test
    void testFindById_WithValidId_ShouldReturnSupplier() {
        when(supplierRepository.findById(1)).thenReturn(Optional.of(supplier1));

        SupplierDto result = supplierService.findById(1);

        assertNotNull(result);
        assertEquals(1, result.getSupplierId());
        assertEquals("Tech Supplies Inc", result.getSupplierName());
        assertEquals("supplier@techsupplies.com", result.getEmail());

        verify(supplierRepository, times(1)).findById(1);
    }

    @Test
    void testFindById_WithInvalidId_ShouldThrowException() {
        when(supplierRepository.findById(999)).thenReturn(Optional.empty());

        SupplierNotFoundException exception = assertThrows(
                SupplierNotFoundException.class,
                () -> supplierService.findById(999)
        );

        assertTrue(exception.getMessage().contains("999"));
        verify(supplierRepository, times(1)).findById(999);
    }

    // ========== Save Tests ==========

    @Test
    void testSave_WithValidData_ShouldReturnSavedSupplier() {
        SupplierDto newSupplierDto = SupplierDto.builder()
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
                .build();

        Supplier newSupplier = SupplierMappingHelper.map(newSupplierDto);
        newSupplier.setSupplierId(3);
        newSupplier.setIsActive(true);

        when(supplierRepository.save(any(Supplier.class))).thenReturn(newSupplier);

        SupplierDto result = supplierService.save(newSupplierDto);

        assertNotNull(result);
        assertEquals(3, result.getSupplierId());
        assertEquals("New Supplier Corp", result.getSupplierName());
        assertEquals(true, result.getIsActive());

        verify(supplierRepository, times(1)).save(any(Supplier.class));
    }

    @Test
    void testSave_WithNullIsActive_ShouldSetToTrue() {
        SupplierDto newSupplierDto = SupplierDto.builder()
                .supplierName("New Supplier")
                .email("new@supplier.com")
                .phone("+1-555-555-5555")
                .isActive(null)
                .build();

        Supplier savedSupplier = Supplier.builder()
                .supplierId(4)
                .supplierName("New Supplier")
                .email("new@supplier.com")
                .phone("+1-555-555-5555")
                .isActive(true)
                .build();

        when(supplierRepository.save(any(Supplier.class))).thenReturn(savedSupplier);

        SupplierDto result = supplierService.save(newSupplierDto);

        assertEquals(true, result.getIsActive());
        verify(supplierRepository, times(1)).save(any(Supplier.class));
    }

    // ========== Update Tests ==========

    @Test
    void testUpdate_WithValidData_ShouldReturnUpdatedSupplier() {
        SupplierDto updateDto = SupplierDto.builder()
                .supplierId(1)
                .supplierName("Updated Supplier")
                .contactPerson("Updated Person")
                .email("updated@supplier.com")
                .phone("+1-555-999-9999")
                .isActive(false)
                .build();

        when(supplierRepository.findById(1)).thenReturn(Optional.of(supplier1));
        
        Supplier updatedSupplier = Supplier.builder()
                .supplierId(1)
                .supplierName("Updated Supplier")
                .contactPerson("Updated Person")
                .email("updated@supplier.com")
                .phone("+1-555-999-9999")
                .isActive(false)
                .build();

        when(supplierRepository.save(any(Supplier.class))).thenReturn(updatedSupplier);

        SupplierDto result = supplierService.update(updateDto);

        assertNotNull(result);
        assertEquals("Updated Supplier", result.getSupplierName());
        assertEquals(false, result.getIsActive());

        verify(supplierRepository, times(1)).findById(1);
        verify(supplierRepository, times(1)).save(any(Supplier.class));
    }

    @Test
    void testUpdate_WithInvalidId_ShouldThrowException() {
        SupplierDto updateDto = SupplierDto.builder()
                .supplierId(999)
                .supplierName("Updated Supplier")
                .build();

        when(supplierRepository.findById(999)).thenReturn(Optional.empty());

        SupplierNotFoundException exception = assertThrows(
                SupplierNotFoundException.class,
                () -> supplierService.update(updateDto)
        );

        assertTrue(exception.getMessage().contains("999"));
        verify(supplierRepository, times(1)).findById(999);
    }

    @Test
    void testUpdateWithId_WithValidId_ShouldReturnUpdatedSupplier() {
        SupplierDto updateDto = SupplierDto.builder()
                .supplierName("Updated V2 Supplier")
                .contactPerson("Updated V2 Person")
                .email("updatedv2@supplier.com")
                .phone("+1-555-888-8888")
                .isActive(true)
                .build();

        when(supplierRepository.findById(1)).thenReturn(Optional.of(supplier1));

        Supplier updatedSupplier = Supplier.builder()
                .supplierId(1)
                .supplierName("Updated V2 Supplier")
                .contactPerson("Updated V2 Person")
                .email("updatedv2@supplier.com")
                .phone("+1-555-888-8888")
                .isActive(true)
                .build();

        when(supplierRepository.save(any(Supplier.class))).thenReturn(updatedSupplier);

        SupplierDto result = supplierService.update(1, updateDto);

        assertNotNull(result);
        assertEquals(1, result.getSupplierId());
        assertEquals("Updated V2 Supplier", result.getSupplierName());

        verify(supplierRepository, times(1)).findById(1);
        verify(supplierRepository, times(1)).save(any(Supplier.class));
    }

    @Test
    void testUpdateWithId_WithInvalidId_ShouldThrowException() {
        SupplierDto updateDto = SupplierDto.builder()
                .supplierName("Updated Supplier")
                .build();

        when(supplierRepository.findById(999)).thenReturn(Optional.empty());

        SupplierNotFoundException exception = assertThrows(
                SupplierNotFoundException.class,
                () -> supplierService.update(999, updateDto)
        );

        assertTrue(exception.getMessage().contains("999"));
        verify(supplierRepository, times(1)).findById(999);
    }

    // ========== Delete Tests ==========

    @Test
    void testDeleteById_WithValidId_ShouldDeleteSupplier() {
        when(supplierRepository.existsById(1)).thenReturn(true);

        supplierService.deleteById(1);

        verify(supplierRepository, times(1)).existsById(1);
        verify(supplierRepository, times(1)).deleteById(1);
    }

    @Test
    void testDeleteById_WithInvalidId_ShouldThrowException() {
        when(supplierRepository.existsById(999)).thenReturn(false);

        SupplierNotFoundException exception = assertThrows(
                SupplierNotFoundException.class,
                () -> supplierService.deleteById(999)
        );

        assertTrue(exception.getMessage().contains("999"));
        verify(supplierRepository, times(1)).existsById(999);
        verify(supplierRepository, times(0)).deleteById(999);
    }

}
