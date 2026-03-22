package com.hoangtien2k3.productservice.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.*;

import java.io.Serial;
import java.io.Serializable;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Data
@Builder
public class SupplierDto implements Serializable {
    @Serial
    private static final long serialVersionUID = 1L;

    private Integer supplierId;

    @NotBlank(message = "Supplier name must not be blank")
    private String supplierName;

    private String contactPerson;

    @Email(message = "Email should be valid")
    private String email;

    @Pattern(regexp = "^[0-9\\-\\+\\s\\(\\)]{7,}$", message = "Phone number should be valid")
    private String phone;

    private String address;

    private String city;

    private String state;

    private String postalCode;

    private String country;

    private Double rating;

    private Boolean isActive;

}
