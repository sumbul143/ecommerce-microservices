package com.hoangtien2k3.productservice.service.impl;

import com.hoangtien2k3.productservice.dto.SupplierDto;
import com.hoangtien2k3.productservice.entity.Supplier;
import com.hoangtien2k3.productservice.exception.wrapper.SupplierNotFoundException;
import com.hoangtien2k3.productservice.helper.SupplierMappingHelper;
import com.hoangtien2k3.productservice.repository.SupplierRepository;
import com.hoangtien2k3.productservice.service.SupplierService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

import java.util.List;

@Slf4j
@RequiredArgsConstructor
@Service
public class SupplierServiceImpl implements SupplierService {

    private final SupplierRepository supplierRepository;

    @Override
    public Flux<List<SupplierDto>> findAll() {
        log.info("SupplierDto List, service, fetch all suppliers");
        return Flux.defer(() -> {
                    List<SupplierDto> supplierDtos = supplierRepository.findAll()
                            .stream()
                            .map(SupplierMappingHelper::map)
                            .distinct()
                            .toList();
                    return Flux.just(supplierDtos);
                })
                .onErrorResume(throwable -> {
                    log.error("Error while fetching suppliers: " + throwable.getMessage());
                    return Flux.empty();
                });
    }

    @Override
    public SupplierDto findById(Integer supplierId) {
        log.info("SupplierDto, service; fetch supplier by id");
        return supplierRepository.findById(supplierId)
                .map(SupplierMappingHelper::map)
                .orElseThrow(() -> new SupplierNotFoundException(String.format("Supplier with id[%d] not found", supplierId)));
    }

    @Override
    public SupplierDto save(SupplierDto supplierDto) {
        log.info("SupplierDto, service; save supplier");
        try {
            if (supplierDto.getIsActive() == null) {
                supplierDto.setIsActive(true);
            }
            return SupplierMappingHelper.map(supplierRepository.save(SupplierMappingHelper.map(supplierDto)));
        } catch (DataIntegrityViolationException e) {
            log.error("Error saving supplier: Data integrity violation", e);
            throw new SupplierNotFoundException("Error saving supplier: Data integrity violation", e);
        } catch (Exception e) {
            log.error("Error saving supplier", e);
            throw new SupplierNotFoundException("Error saving supplier", e);
        }
    }

    @Override
    public SupplierDto update(SupplierDto supplierDto) {
        log.info("SupplierDto, service; update supplier");

        Supplier existingSupplier = supplierRepository.findById(supplierDto.getSupplierId())
                .orElseThrow(() -> new SupplierNotFoundException("Supplier not found with id: " + supplierDto.getSupplierId()));

        BeanUtils.copyProperties(supplierDto, existingSupplier, "supplierId");

        Supplier updatedSupplier = supplierRepository.save(existingSupplier);
        return SupplierMappingHelper.map(updatedSupplier);
    }

    @Override
    public SupplierDto update(Integer supplierId, SupplierDto supplierDto) {
        log.info("SupplierDto, service; update supplier with supplierId");

        Supplier existingSupplier = supplierRepository.findById(supplierId)
                .orElseThrow(() -> new SupplierNotFoundException("Supplier not found with id: " + supplierId));

        BeanUtils.copyProperties(supplierDto, existingSupplier, "supplierId");

        Supplier updatedSupplier = supplierRepository.save(existingSupplier);
        return SupplierMappingHelper.map(updatedSupplier);
    }

    @Override
    public void deleteById(Integer supplierId) {
        log.info("Boolean, service; delete supplier by id");
        if (!supplierRepository.existsById(supplierId)) {
            throw new SupplierNotFoundException(String.format("Supplier with id[%d] not found", supplierId));
        }
        supplierRepository.deleteById(supplierId);
    }
}
