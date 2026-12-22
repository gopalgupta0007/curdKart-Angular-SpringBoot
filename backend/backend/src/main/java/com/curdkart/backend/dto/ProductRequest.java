
package com.curdkart.backend.dto;

import jakarta.validation.constraints.*;

public record ProductRequest(

        @NotBlank(message = "Product name is required")
        @Size(max = 150, message = "Name cannot exceed 150 characters")
        String name,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be greater than zero")
        Double price,

        @Size(max = 1000, message = "Description is too long")
        String description

) {}
