package com.hoangtien2k3.productservice.config;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;

/**
 * Test configuration for E2E tests
 * Excludes problematic controllers that require beans not available in test context
 */
@TestConfiguration
@ComponentScan(
    basePackages = "com.hoangtien2k3.productservice",
    excludeFilters = @ComponentScan.Filter(
        type = FilterType.REGEX,
        pattern = ".*CategoryController.*"
    )
)
public class SupplierE2ETestConfig {
}
