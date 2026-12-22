
package com.curdkart.backend.dto;

public record ProductResponse(
        Long id,
        String name,
        Double price,
        String description
) {}
