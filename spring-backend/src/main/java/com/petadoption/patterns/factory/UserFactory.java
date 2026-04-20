package com.petadoption.patterns.factory;

import com.petadoption.model.Administrator;
import com.petadoption.model.Adopter;
import com.petadoption.model.ShelterStaff;
import com.petadoption.model.User;
import com.petadoption.model.Veterinarian;
import com.petadoption.model.Volunteer;
import org.springframework.stereotype.Component;

@Component
public class UserFactory {

    public static User createUser(String role) {
        String normalized = role == null ? "" : role.toLowerCase();

        return switch (normalized) {
            case "adopter" -> {
                Adopter a = new Adopter();
                a.setRole("adopter");
                a.setApproved(true);
                yield a;
            }
            case "staff" -> {
                ShelterStaff s = new ShelterStaff();
                s.setRole("staff");
                s.setEmployeeId("EMP" + System.currentTimeMillis());
                s.setApproved(true);
                yield s;
            }
            case "volunteer" -> {
                Volunteer v = new Volunteer();
                v.setRole("volunteer");
                v.setApproved(false);
                yield v;
            }
            case "admin" -> {
                Administrator ad = new Administrator();
                ad.setRole("admin");
                ad.setApproved(true);
                yield ad;
            }
            case "vet" -> {
                Veterinarian vet = new Veterinarian();
                vet.setRole("vet");
                vet.setApproved(false);
                yield vet;
            }
            default -> throw new IllegalArgumentException("Unknown role: " + role);
        };
    }
}
