package br.com.aperture.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public record UpdateInterestsRequest(

        @NotNull
        List<String> categories

) {
}