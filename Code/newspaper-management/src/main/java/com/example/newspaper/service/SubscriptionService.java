package com.example.newspaper.service;

import com.example.newspaper.entity.Customer;
import com.example.newspaper.entity.Newspaper;
import com.example.newspaper.entity.Subscription;
import com.example.newspaper.repository.SubscriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class SubscriptionService {
    private final SubscriptionRepository repo;
    private final CustomerService customerService;
    private final NewspaperService newspaperService;

    public SubscriptionService(SubscriptionRepository repo, CustomerService customerService, NewspaperService newspaperService) {
        this.repo = repo;
        this.customerService = customerService;
        this.newspaperService = newspaperService;
    }

    public Subscription subscribe(Long customerId, Long newspaperId, String startDateStr, String endDateStr) {
        Customer c = customerService.findById(customerId)
            .orElseThrow(() -> new RuntimeException("Customer not found with id: " + customerId));
        Newspaper n = newspaperService.findByIdOptional(newspaperId)
            .orElseThrow(() -> new RuntimeException("Newspaper not found with id: " + newspaperId));

        LocalDate start = LocalDate.parse(startDateStr);
        LocalDate end = endDateStr == null || endDateStr.isEmpty() ? null : LocalDate.parse(endDateStr);
        Subscription s = new Subscription(c, n, start, end);
        return repo.save(s);
    }
    
    public Subscription save(Subscription subscription) {
        return repo.save(subscription);
    }
    
    public List<Subscription> findAll() { 
        return repo.findAll(); 
    }
    
    public Optional<Subscription> findById(Long id) {
        return repo.findById(id);
    }
    
    public Subscription update(Long id, Subscription subscriptionDetails) {
        Subscription subscription = repo.findById(id)
            .orElseThrow(() -> new RuntimeException("Subscription not found with id: " + id));
        
        subscription.setCustomer(subscriptionDetails.getCustomer());
        subscription.setNewspaper(subscriptionDetails.getNewspaper());
        subscription.setStartDate(subscriptionDetails.getStartDate());
        subscription.setEndDate(subscriptionDetails.getEndDate());
        
        return repo.save(subscription);
    }
    
    public void delete(Long id) {
        if (!repo.existsById(id)) {
            throw new RuntimeException("Subscription not found with id: " + id);
        }
        repo.deleteById(id);
    }

    public List<Subscription> findByCustomer(Long customerId) {
        return repo.findByCustomer_Id(customerId);
    }
    
    public long count() {
        return repo.count();
    }
    
    public boolean existsById(Long id) {
        return repo.existsById(id);
    }
}
