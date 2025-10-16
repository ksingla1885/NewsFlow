package com.example.newspaper.controller;

import com.example.newspaper.entity.Customer;
import com.example.newspaper.entity.Newspaper;
import com.example.newspaper.entity.Subscription;
import com.example.newspaper.service.CustomerService;
import com.example.newspaper.service.NewspaperService;
import com.example.newspaper.service.SubscriptionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/subscriptions")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class SubscriptionController {
    
    private final SubscriptionService subscriptionService;
    private final CustomerService customerService;
    private final NewspaperService newspaperService;
    
    public SubscriptionController(SubscriptionService subscriptionService, 
                                CustomerService customerService, 
                                NewspaperService newspaperService) {
        this.subscriptionService = subscriptionService;
        this.customerService = customerService;
        this.newspaperService = newspaperService;
    }
    
    @GetMapping
    public ResponseEntity<List<Subscription>> getAllSubscriptions() {
        try {
            List<Subscription> subscriptions = subscriptionService.findAll();
            return ResponseEntity.ok(subscriptions);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Subscription> getSubscriptionById(@PathVariable Long id) {
        try {
            Optional<Subscription> subscription = subscriptionService.findById(id);
            return subscription.map(ResponseEntity::ok)
                             .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @PostMapping
    public ResponseEntity<Subscription> createSubscription(@RequestBody SubscriptionRequest request) {
        try {
            Customer customer = customerService.findById(request.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));
            Newspaper newspaper = newspaperService.findByIdOptional(request.getNewspaperId())
                .orElseThrow(() -> new RuntimeException("Newspaper not found"));
            
            LocalDate startDate = LocalDate.parse(request.getStartDate());
            LocalDate endDate = request.getEndDate() == null || request.getEndDate().isEmpty() 
                ? null : LocalDate.parse(request.getEndDate());
            
            Subscription subscription = new Subscription(customer, newspaper, startDate, endDate);
            Subscription savedSubscription = subscriptionService.save(subscription);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedSubscription);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @PostMapping("/subscribe")
    public ResponseEntity<Subscription> subscribe(@RequestBody SubscribeRequest request) {
        try {
            Subscription subscription = subscriptionService.subscribe(
                request.getCustomerId(), 
                request.getNewspaperId(), 
                request.getStartDate(), 
                request.getEndDate()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(subscription);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Subscription> updateSubscription(@PathVariable Long id, @RequestBody SubscriptionRequest request) {
        try {
            Customer customer = customerService.findById(request.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));
            Newspaper newspaper = newspaperService.findByIdOptional(request.getNewspaperId())
                .orElseThrow(() -> new RuntimeException("Newspaper not found"));
            
            LocalDate startDate = LocalDate.parse(request.getStartDate());
            LocalDate endDate = request.getEndDate() == null || request.getEndDate().isEmpty() 
                ? null : LocalDate.parse(request.getEndDate());
            
            Subscription subscriptionDetails = new Subscription(customer, newspaper, startDate, endDate);
            Subscription updatedSubscription = subscriptionService.update(id, subscriptionDetails);
            return ResponseEntity.ok(updatedSubscription);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSubscription(@PathVariable Long id) {
        try {
            subscriptionService.delete(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Subscription>> getSubscriptionsByCustomer(@PathVariable Long customerId) {
        try {
            List<Subscription> subscriptions = subscriptionService.findByCustomer(customerId);
            return ResponseEntity.ok(subscriptions);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/count")
    public ResponseEntity<Long> getSubscriptionCount() {
        try {
            long count = subscriptionService.count();
            return ResponseEntity.ok(count);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    // Inner classes for request bodies
    public static class SubscriptionRequest {
        private Long customerId;
        private Long newspaperId;
        private String startDate;
        private String endDate;
        
        // Constructors
        public SubscriptionRequest() {}
        
        // Getters and Setters
        public Long getCustomerId() { return customerId; }
        public void setCustomerId(Long customerId) { this.customerId = customerId; }
        
        public Long getNewspaperId() { return newspaperId; }
        public void setNewspaperId(Long newspaperId) { this.newspaperId = newspaperId; }
        
        public String getStartDate() { return startDate; }
        public void setStartDate(String startDate) { this.startDate = startDate; }
        
        public String getEndDate() { return endDate; }
        public void setEndDate(String endDate) { this.endDate = endDate; }
    }
    
    public static class SubscribeRequest {
        private Long customerId;
        private Long newspaperId;
        private String startDate;
        private String endDate;
        
        // Constructors
        public SubscribeRequest() {}
        
        // Getters and Setters
        public Long getCustomerId() { return customerId; }
        public void setCustomerId(Long customerId) { this.customerId = customerId; }
        
        public Long getNewspaperId() { return newspaperId; }
        public void setNewspaperId(Long newspaperId) { this.newspaperId = newspaperId; }
        
        public String getStartDate() { return startDate; }
        public void setStartDate(String startDate) { this.startDate = startDate; }
        
        public String getEndDate() { return endDate; }
        public void setEndDate(String endDate) { this.endDate = endDate; }
    }
}
