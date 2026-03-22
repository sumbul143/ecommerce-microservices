package com.hoangtien2k3.productservice.repository;

import com.hoangtien2k3.productservice.entity.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SupplierRepository extends JpaRepository<Supplier, Integer> {
}
