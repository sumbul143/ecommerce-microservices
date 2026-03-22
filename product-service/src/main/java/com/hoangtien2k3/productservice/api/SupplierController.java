package com.hoangtien2k3.productservice.api;

import com.hoangtien2k3.productservice.dto.SupplierDto;
import com.hoangtien2k3.productservice.service.SupplierService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

@Slf4j
@RequiredArgsConstructor
@RestController
@RequestMapping("/api/suppliers")
public class SupplierController {

    @Autowired
    private final SupplierService supplierService;

    // Get a list of all suppliers
    @GetMapping
    public Flux<List<SupplierDto>> findAll() {
        log.info("SupplierDto List, controller; fetch all suppliers");
        return supplierService.findAll();
    }

    // Get detailed information of a specific supplier
    @GetMapping("/{supplierId}")
    public ResponseEntity<SupplierDto> findById(@PathVariable("supplierId")
                                                @NotBlank(message = "Input must not be blank!")
                                                @Valid final String supplierId) {
        log.info("SupplierDto, resource; fetch supplier by id");
        return ResponseEntity.ok(supplierService.findById(Integer.parseInt(supplierId)));
    }

    // Create a new supplier
    @PostMapping
    public ResponseEntity<SupplierDto> save(@RequestBody
                                            @NotNull(message = "Input must not be NULL!")
                                            @Valid final SupplierDto supplierDto) {
        log.info("SupplierDto, resource; save supplier");
        return ResponseEntity.ok(supplierService.save(supplierDto));
    }

    // Update information of a supplier
    @PutMapping
    public ResponseEntity<SupplierDto> update(@RequestBody
                                              @NotNull(message = "Input must not be NULL!")
                                              @Valid final SupplierDto supplierDto) {
        log.info("SupplierDto, resource; update supplier");
        return ResponseEntity.ok(supplierService.update(supplierDto));
    }

    // Update information of a supplier with supplierId
    @PutMapping("/{supplierId}")
    public ResponseEntity<SupplierDto> update(@PathVariable("supplierId")
                                              @NotBlank(message = "Input must not be blank!")
                                              @Valid final String supplierId,
                                              @RequestBody
                                              @NotNull(message = "Input must not be NULL!")
                                              @Valid final SupplierDto supplierDto) {
        log.info("SupplierDto, resource; update supplier with supplierId");
        return ResponseEntity.ok(supplierService.update(Integer.parseInt(supplierId), supplierDto));
    }

    // Delete a supplier
    @DeleteMapping("/{supplierId}")
    public ResponseEntity<Boolean> deleteById(@PathVariable("supplierId") final String supplierId) {
        log.info("Boolean, resource; delete supplier by id");
        supplierService.deleteById(Integer.parseInt(supplierId));
        return ResponseEntity.ok(true);
    }

}
