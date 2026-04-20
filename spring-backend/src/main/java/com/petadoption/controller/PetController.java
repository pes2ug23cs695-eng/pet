package com.petadoption.controller;

import com.petadoption.dto.ApiResponse;
import com.petadoption.dto.PetDTO;
import com.petadoption.model.Pet;
import com.petadoption.service.PetService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping
public class PetController {

    private final PetService petService;

    public PetController(PetService petService) {
        this.petService = petService;
    }

    @GetMapping("/pets")
    public ResponseEntity<ApiResponse<List<PetDTO>>> getAll() {
        List<PetDTO> pets = petService.getAllAvailable().stream().map(this::toDTO).toList();
        return ResponseEntity.ok(ApiResponse.ok(pets));
    }

    @GetMapping("/pets/{id}")
    public ResponseEntity<ApiResponse<PetDTO>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(toDTO(petService.getById(id))));
    }

    @GetMapping("/pets/search")
    public ResponseEntity<ApiResponse<List<PetDTO>>> search(@RequestParam String q) {
        List<PetDTO> pets = petService.search(q).stream().map(this::toDTO).toList();
        return ResponseEntity.ok(ApiResponse.ok(pets));
    }

    @GetMapping("/pets/filter")
    public ResponseEntity<ApiResponse<List<PetDTO>>> filter(@RequestParam(required = false) String species,
                                                             @RequestParam(required = false) String status) {
        List<PetDTO> pets = petService.filter(species, status).stream().map(this::toDTO).toList();
        return ResponseEntity.ok(ApiResponse.ok(pets));
    }

    @PostMapping("/staff/pets")
    public ResponseEntity<ApiResponse<PetDTO>> add(@Valid @RequestBody PetDTO dto) {
        return ResponseEntity.ok(ApiResponse.ok("Pet created", toDTO(petService.add(dto))));
    }

    @PutMapping("/staff/pets/{id}")
    public ResponseEntity<ApiResponse<PetDTO>> update(@PathVariable Long id, @Valid @RequestBody PetDTO dto) {
        return ResponseEntity.ok(ApiResponse.ok("Pet updated", toDTO(petService.update(id, dto))));
    }

    @DeleteMapping("/staff/pets/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        petService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Pet deleted", null));
    }

    private PetDTO toDTO(Pet pet) {
        PetDTO dto = new PetDTO();
        dto.setId(pet.getId());
        dto.setName(pet.getName());
        dto.setSpecies(pet.getSpecies());
        dto.setBreed(pet.getBreed());
        dto.setAge(pet.getAge());
        dto.setGender(pet.getGender());
        dto.setStatus(pet.getStatus() != null ? pet.getStatus().name() : null);
        dto.setHealthStatus(pet.getHealthStatus());
        dto.setDescription(pet.getDescription());
        dto.setImageUrl(pet.getImageUrl());
        dto.setKennelId(pet.getKennel() != null ? pet.getKennel().getId() : null);
        return dto;
    }
}
