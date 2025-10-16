package com.example.newspaper.controller;

import com.example.newspaper.entity.Bill;
import com.example.newspaper.service.BillingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/bills")
@CrossOrigin(
    origins = {"http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001"},
    methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS, RequestMethod.PATCH},
    allowedHeaders = "*",
    allowCredentials = "true"
)
public class BillingController {
    
    private final BillingService billingService;
    
    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }
    
    @GetMapping
    public ResponseEntity<List<Bill>> getAllBills() {
        try {
            List<Bill> bills = billingService.findAll();
            return ResponseEntity.ok(bills);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Bill> getBillById(@PathVariable Long id) {
        try {
            Optional<Bill> bill = billingService.findById(id);
            return bill.map(ResponseEntity::ok)
                      .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @PostMapping("/generate/{yearMonth}")
    public ResponseEntity<List<Bill>> generateMonthlyBills(@PathVariable String yearMonth) {
        try {
            YearMonth month = YearMonth.parse(yearMonth);
            List<Bill> generatedBills = billingService.generateMonthlyBills(month);
            return ResponseEntity.status(HttpStatus.CREATED).body(generatedBills);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }
    
    @PostMapping("/{id}/mark-paid")
    public ResponseEntity<Void> markBillPaid(@PathVariable Long id, @RequestBody PaymentRequest request) {
        try {
            billingService.markPaid(id, request.getPaymentMode());
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Bill>> getBillsByCustomer(@PathVariable Long customerId) {
        try {
            List<Bill> bills = billingService.findByCustomer(customerId);
            return ResponseEntity.ok(bills);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/month/{yearMonth}")
    public ResponseEntity<List<Bill>> getBillsByMonth(@PathVariable String yearMonth) {
        try {
            List<Bill> bills = billingService.findByMonth(yearMonth);
            return ResponseEntity.ok(bills);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/unpaid")
    public ResponseEntity<List<Bill>> getUnpaidBills() {
        try {
            List<Bill> bills = billingService.findUnpaid();
            return ResponseEntity.ok(bills);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/overdue")
    public ResponseEntity<List<Bill>> getOverdueBills() {
        try {
            // For now, return unpaid bills - you can add overdue logic later
            List<Bill> bills = billingService.findUnpaid();
            return ResponseEntity.ok(bills);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/count")
    public ResponseEntity<Long> getBillCount() {
        try {
            long count = billingService.count();
            return ResponseEntity.ok(count);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @DeleteMapping("/{id}")
    @CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001"})
    public ResponseEntity<Void> deleteBill(@PathVariable Long id) {
        try {
            billingService.delete(id);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @DeleteMapping("/clear-all")
    @CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001"})
    public ResponseEntity<Void> clearAllBills() {
        try {
            billingService.deleteAll();
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    // Inner class for request body
    public static class PaymentRequest {
        private String paymentMode;
        
        // Constructors
        public PaymentRequest() {}
        
        public PaymentRequest(String paymentMode) {
            this.paymentMode = paymentMode;
        }
        
        // Getters and Setters
        public String getPaymentMode() { return paymentMode; }
        public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
    }
}
