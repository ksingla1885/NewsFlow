package com.example.newspaper.controller;

import com.example.newspaper.entity.Hawker;
import com.example.newspaper.service.HawkerService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/hawkers")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class HawkerController {

    private final HawkerService hawkerService;

    public HawkerController(HawkerService hawkerService) {
        this.hawkerService = hawkerService;
    }

    @GetMapping
    public ResponseEntity<List<Hawker>> getAllHawkers() {
        try {
            List<Hawker> hawkers = hawkerService.findAll();
            return ResponseEntity.ok(hawkers);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Hawker> getHawkerById(@PathVariable Long id) {
        try {
            Optional<Hawker> hawker = hawkerService.findByIdOptional(id);
            return hawker.map(ResponseEntity::ok)
                        .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping
    @CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
    public ResponseEntity<Hawker> createHawker(@RequestBody HawkerRequest request) {
        try {
            Hawker hawker = hawkerService.create(request.getName(), request.getPhone(), request.getArea());
            return ResponseEntity.status(HttpStatus.CREATED).body(hawker);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @PutMapping("/{id}")
    @CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
    public ResponseEntity<Hawker> updateHawker(@PathVariable Long id, @RequestBody HawkerRequest request) {
        try {
            Hawker hawkerDetails = new Hawker(request.getName(), request.getPhone(), request.getArea());
            if (request.getCustomers() != null) {
                hawkerDetails.setCustomers(request.getCustomers());
            }
            if (request.getStatus() != null) {
                hawkerDetails.setStatus(request.getStatus());
            }
            Hawker updatedHawker = hawkerService.update(id, hawkerDetails);
            return ResponseEntity.ok(updatedHawker);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PatchMapping("/{id}/status")
    @CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
    public ResponseEntity<Hawker> updateHawkerStatus(@PathVariable Long id, @RequestBody StatusRequest request) {
        try {
            Hawker updatedHawker = hawkerService.updateStatus(id, request.getStatus());
            return ResponseEntity.ok(updatedHawker);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{id}")
    @CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
    public ResponseEntity<Void> deleteHawker(@PathVariable Long id) {
        try {
            hawkerService.delete(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getHawkerCount() {
        try {
            long count = hawkerService.count();
            return ResponseEntity.ok(count);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Inner class for request body
    public static class HawkerRequest {
        private String name;
        private String phone;
        private String area;
        private Integer customers;
        private String status;

        // Constructors
        public HawkerRequest() {}

        public HawkerRequest(String name, String phone, String area) {
            this.name = name;
            this.phone = phone;
            this.area = area;
        }

        // Getters and Setters
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public String getArea() { return area; }
        public void setArea(String area) { this.area = area; }

        public Integer getCustomers() { return customers; }
        public void setCustomers(Integer customers) { this.customers = customers; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    // Inner class for status update requests
    public static class StatusRequest {
        private String status;

        public StatusRequest() {}

        public StatusRequest(String status) {
            this.status = status;
        }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
