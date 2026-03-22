package com.hoangtien2k3.productservice.exception.wrapper;

import java.io.Serial;

public class SupplierNotFoundException extends RuntimeException {
    @Serial
    private static final long serialVersionUID = 1L;

    public SupplierNotFoundException() {
        super();
    }

    public SupplierNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }

    public SupplierNotFoundException(String message) {
        super(message);
    }

    public SupplierNotFoundException(Throwable cause) {
        super(cause);
    }
}
