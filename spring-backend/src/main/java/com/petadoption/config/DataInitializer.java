package com.petadoption.config;

import com.petadoption.model.Administrator;
import com.petadoption.model.Adopter;
import com.petadoption.model.Kennel;
import com.petadoption.model.Pet;
import com.petadoption.model.PetStatus;
import com.petadoption.model.ShelterStaff;
import com.petadoption.model.Veterinarian;
import com.petadoption.model.Volunteer;
import com.petadoption.repository.KennelRepository;
import com.petadoption.repository.PetRepository;
import com.petadoption.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PetRepository petRepository;
    private final KennelRepository kennelRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           PetRepository petRepository,
                           KennelRepository kennelRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.petRepository = petRepository;
        this.kennelRepository = kennelRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0 || petRepository.count() > 0) {
            return;
        }

        String encodedPassword = passwordEncoder.encode("Test@1234");

        Administrator admin = new Administrator();
        admin.setName("System Admin");
        admin.setEmail("admin@petadoption.com");
        admin.setPhone("9999000001");
        admin.setPasswordHash(encodedPassword);
        admin.setRole("admin");
        admin.setApproved(true);
        userRepository.save(admin);

        ShelterStaff staff = new ShelterStaff();
        staff.setName("Shelter Staff");
        staff.setEmail("staff@petadoption.com");
        staff.setPhone("9999000002");
        staff.setPasswordHash(encodedPassword);
        staff.setRole("staff");
        staff.setEmployeeId("EMP1001");
        staff.setApproved(true);
        userRepository.save(staff);

        Adopter adopter = new Adopter();
        adopter.setName("Sample Adopter");
        adopter.setEmail("adopter@petadoption.com");
        adopter.setPhone("9999000003");
        adopter.setPasswordHash(encodedPassword);
        adopter.setRole("adopter");
        adopter.setApproved(true);
        adopter.setAddress("City Center");
        adopter.setHomeType("Apartment");
        userRepository.save(adopter);

        Volunteer volunteer = new Volunteer();
        volunteer.setName("Sample Volunteer");
        volunteer.setEmail("volunteer@petadoption.com");
        volunteer.setPhone("9999000004");
        volunteer.setPasswordHash(encodedPassword);
        volunteer.setRole("volunteer");
        volunteer.setApproved(false);
        volunteer.setSkills("Pet Care, Cleaning");
        userRepository.save(volunteer);

        Veterinarian vet = new Veterinarian();
        vet.setName("Sample Vet");
        vet.setEmail("vet@petadoption.com");
        vet.setPhone("9999000005");
        vet.setPasswordHash(encodedPassword);
        vet.setRole("vet");
        vet.setApproved(false);
        vet.setLicenseNo("VET-4455");
        vet.setSpecialization("Small Animals");
        userRepository.save(vet);

        Kennel k1 = new Kennel();
        k1.setKennelNumber("K-101");
        k1.setCapacity(1);
        k1.setIsOccupied(false);
        kennelRepository.save(k1);

        Kennel k2 = new Kennel();
        k2.setKennelNumber("K-102");
        k2.setCapacity(1);
        k2.setIsOccupied(false);
        kennelRepository.save(k2);

        Pet p1 = new Pet();
        p1.setName("Bruno");
        p1.setSpecies("Dog");
        p1.setBreed("Labrador");
        p1.setAge(3);
        p1.setGender("Male");
        p1.setStatus(PetStatus.AVAILABLE);
        p1.setHealthStatus("Good");
        p1.setDescription("Friendly and energetic");
        p1.setImageUrl("https://example.com/bruno.jpg");
        p1.setKennel(k1);
        petRepository.save(p1);

        Pet p2 = new Pet();
        p2.setName("Misty");
        p2.setSpecies("Cat");
        p2.setBreed("Persian");
        p2.setAge(2);
        p2.setGender("Female");
        p2.setStatus(PetStatus.AVAILABLE);
        p2.setHealthStatus("Good");
        p2.setDescription("Calm and affectionate");
        p2.setImageUrl("https://example.com/misty.jpg");
        p2.setKennel(k2);
        petRepository.save(p2);

        k1.setCurrentPet(p1);
        k1.setIsOccupied(true);
        kennelRepository.save(k1);

        k2.setCurrentPet(p2);
        k2.setIsOccupied(true);
        kennelRepository.save(k2);

        log.info("Seed data initialized. Default password for all sample users: Test@1234");
    }
}
