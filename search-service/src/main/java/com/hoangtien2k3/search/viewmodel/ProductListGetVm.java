package com.hoangtien2k3.search.viewmodel;

import java.util.List;

public record ProductListGetVm(
        List<ProductGetVm> products,
        int pageNo,
        int pageSize,
        long totalElements,
        int totalPages,
        boolean isLast
) {
}
