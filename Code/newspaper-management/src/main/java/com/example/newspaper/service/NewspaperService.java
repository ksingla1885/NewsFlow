package com.example.newspaper.service;

import com.example.newspaper.entity.Newspaper;
import com.example.newspaper.entity.Subscription;
import com.example.newspaper.repository.NewspaperRepository;
import com.example.newspaper.repository.SubscriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class NewspaperService {
    private final NewspaperRepository repo;
    private final SubscriptionRepository subscriptionRepo;
    
    public NewspaperService(NewspaperRepository repo, SubscriptionRepository subscriptionRepo) { 
        this.repo = repo; 
        this.subscriptionRepo = subscriptionRepo;
    }
    
    public Newspaper create(String name, BigDecimal pricePerDay) {
        return repo.save(new Newspaper(name, pricePerDay));
    }
    
    public Newspaper save(Newspaper newspaper) {
        return repo.save(newspaper);
    }
    
    public List<Newspaper> findAll() { 
        List<Newspaper> newspapers = repo.findAll();
        // Update each newspaper with real subscriber count and daily revenue
        for (Newspaper newspaper : newspapers) {
            updateNewspaperStats(newspaper);
        }
        return newspapers;
    }
    
    public Optional<Newspaper> findByIdOptional(Long id) {
        return repo.findById(id);
    }
    
    public Newspaper findById(Long id) { 
        return repo.findById(id).orElse(null); 
    }
    
    public Newspaper update(Long id, Newspaper newspaperDetails) {
        Newspaper newspaper = repo.findById(id)
            .orElseThrow(() -> new RuntimeException("Newspaper not found with id: " + id));
        
        newspaper.setName(newspaperDetails.getName());
        newspaper.setPricePerDay(newspaperDetails.getPricePerDay());
        
        return repo.save(newspaper);
    }
    
    public void delete(Long id) {
        if (!repo.existsById(id)) {
            throw new RuntimeException("Newspaper not found with id: " + id);
        }
        repo.deleteById(id);
    }
    
    public long count() {
        return repo.count();
    }
    
    public boolean existsById(Long id) {
        return repo.existsById(id);
    }
    
    private void updateNewspaperStats(Newspaper newspaper) {
        LocalDate today = LocalDate.now();
        
        // Count active subscribers (subscriptions that are currently active)
        List<Subscription> activeSubscriptions = subscriptionRepo.findActiveSubscriptionsByNewspaper(newspaper, today);
        
        int subscriberCount = activeSubscriptions.size();
        BigDecimal dailyRevenue = newspaper.getPricePerDay().multiply(BigDecimal.valueOf(subscriberCount));
        
        newspaper.setSubscribers(subscriberCount);
        newspaper.setDailyRevenue(dailyRevenue);
    }
    
    public void updateSubscriberCount(Long newspaperId) {
        Newspaper newspaper = repo.findById(newspaperId).orElse(null);
        if (newspaper != null) {
            updateNewspaperStats(newspaper);
            repo.save(newspaper);
        }
    }
}
