package com.hoangtien2k3.productservice.service;

import com.hoangtien2k3.productservice.dto.SupplierDto;
import reactor.core.publisher.Flux;

import java.util.List;

public interface SupplierService {
    Flux<List<SupplierDto>> findAll();

    SupplierDto findById(final Integer supplierId);

    SupplierDto save(final SupplierDto supplierDto);

    SupplierDto update(final SupplierDto supplierDto);

    SupplierDto update(final Integer supplierId, final SupplierDto supplierDto);

    void deleteById(final Integer supplierId);
}
