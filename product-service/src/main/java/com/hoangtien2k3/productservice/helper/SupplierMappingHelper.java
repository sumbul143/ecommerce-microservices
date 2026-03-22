package com.hoangtien2k3.productservice.helper;

import com.hoangtien2k3.productservice.entity.Supplier;
import com.hoangtien2k3.productservice.dto.SupplierDto;

public interface SupplierMappingHelper {
    static SupplierDto map(final Supplier supplier) {
        return SupplierDto.builder()
                .supplierId(supplier.getSupplierId())
                .supplierName(supplier.getSupplierName())
                .contactPerson(supplier.getContactPerson())
                .email(supplier.getEmail())
                .phone(supplier.getPhone())
                .address(supplier.getAddress())
                .city(supplier.getCity())
                .state(supplier.getState())
                .postalCode(supplier.getPostalCode())
                .country(supplier.getCountry())
                .rating(supplier.getRating())
                .isActive(supplier.getIsActive())
                .build();
    }

    static Supplier map(final SupplierDto supplierDto) {
        return Supplier.builder()
                .supplierId(supplierDto.getSupplierId())
                .supplierName(supplierDto.getSupplierName())
                .contactPerson(supplierDto.getContactPerson())
                .email(supplierDto.getEmail())
                .phone(supplierDto.getPhone())
                .address(supplierDto.getAddress())
                .city(supplierDto.getCity())
                .state(supplierDto.getState())
                .postalCode(supplierDto.getPostalCode())
                .country(supplierDto.getCountry())
                .rating(supplierDto.getRating())
                .isActive(supplierDto.getIsActive())
                .build();
    }

}
