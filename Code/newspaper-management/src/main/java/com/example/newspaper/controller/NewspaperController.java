package com.example.newspaper.controller;

import com.example.newspaper.entity.Newspaper;
import com.example.newspaper.service.NewspaperService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/newspapers")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class NewspaperController {
    
    private final NewspaperService newspaperService;
    
    public NewspaperController(NewspaperService newspaperService) {
        this.newspaperService = newspaperService;
    }
    
    @GetMapping
    public ResponseEntity<List<Newspaper>> getAllNewspapers() {
        try {
            List<Newspaper> newspapers = newspaperService.findAll();
            return ResponseEntity.ok(newspapers);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Newspaper> getNewspaperById(@PathVariable Long id) {
        try {
            Optional<Newspaper> newspaper = newspaperService.findByIdOptional(id);
            return newspaper.map(ResponseEntity::ok)
                           .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @PostMapping
    public ResponseEntity<Newspaper> createNewspaper(@RequestBody NewspaperRequest request) {
        try {
            Newspaper newspaper = newspaperService.create(request.getName(), request.getPricePerDay());
            return ResponseEntity.status(HttpStatus.CREATED).body(newspaper);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Newspaper> updateNewspaper(@PathVariable Long id, @RequestBody NewspaperRequest request) {
        try {
            Newspaper newspaperDetails = new Newspaper(request.getName(), request.getPricePerDay());
            Newspaper updatedNewspaper = newspaperService.update(id, newspaperDetails);
            return ResponseEntity.ok(updatedNewspaper);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNewspaper(@PathVariable Long id) {
        try {
            newspaperService.delete(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/count")
    public ResponseEntity<Long> getNewspaperCount() {
        try {
            long count = newspaperService.count();
            return ResponseEntity.ok(count);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    // Inner class for request body
    public static class NewspaperRequest {
        private String name;
        private BigDecimal pricePerDay;
        
        // Constructors
        public NewspaperRequest() {}
        
        public NewspaperRequest(String name, BigDecimal pricePerDay) {
            this.name = name;
            this.pricePerDay = pricePerDay;
        }
        
        // Getters and Setters
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        
        public BigDecimal getPricePerDay() { return pricePerDay; }
        public void setPricePerDay(BigDecimal pricePerDay) { this.pricePerDay = pricePerDay; }
    }
}
