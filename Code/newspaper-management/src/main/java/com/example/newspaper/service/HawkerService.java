package com.example.newspaper.service;

import com.example.newspaper.entity.Hawker;
import com.example.newspaper.repository.CustomerRepository;
import com.example.newspaper.repository.HawkerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class HawkerService {
    private final HawkerRepository repo;
    private final CustomerRepository customerRepo;
    
    public HawkerService(HawkerRepository repo, CustomerRepository customerRepo) { 
        this.repo = repo; 
        this.customerRepo = customerRepo;
    }
    
    public Hawker create(String name, String phone, String area) {
        return repo.save(new Hawker(name, phone, area));
    }
    
    public Hawker save(Hawker hawker) {
        return repo.save(hawker);
    }
    
    public List<Hawker> findAll() { 
        List<Hawker> hawkers = repo.findAll();
        // Update each hawker with real customer count
        for (Hawker hawker : hawkers) {
            updateHawkerCustomerCount(hawker);
        }
        return hawkers;
    }
    public Optional<Hawker> findByIdOptional(Long id) {
        return repo.findById(id);
    }
    
    public Hawker findById(Long id) {
        return repo.findById(id).orElse(null);
    }
    
    public Hawker update(Long id, Hawker hawkerDetails) {
        Hawker hawker = repo.findById(id)
            .orElseThrow(() -> new RuntimeException("Hawker not found with id: " + id));
        
        hawker.setName(hawkerDetails.getName());
        hawker.setPhone(hawkerDetails.getPhone());
        hawker.setArea(hawkerDetails.getArea());
        if (hawkerDetails.getCustomers() != null) {
            hawker.setCustomers(hawkerDetails.getCustomers());
        }
        if (hawkerDetails.getStatus() != null) {
            hawker.setStatus(hawkerDetails.getStatus());
        }
        
        return repo.save(hawker);
    }

    public Hawker updateStatus(Long id, String status) {
        Hawker hawker = repo.findById(id)
            .orElseThrow(() -> new RuntimeException("Hawker not found with id: " + id));

        String currentStatus = hawker.getStatus();
        hawker.setStatus(status);

        // If status is changing to Suspended or Leave, unassign all customers
        if (("Suspended".equals(status) || "Leave".equals(status)) &&
            !"Suspended".equals(currentStatus) && !"Leave".equals(currentStatus)) {
            customerRepo.updateHawkerIdToNull(id);
        }

        return repo.save(hawker);
    }
    
    public void delete(Long id) {
        if (!repo.existsById(id)) {
            throw new RuntimeException("Hawker not found with id: " + id);
        }

        // First, unassign all customers from this hawker
        customerRepo.updateHawkerIdToNull(id);

        repo.deleteById(id);
    }
    
    public long count() { 
        return repo.count(); 
    }
    
    public boolean existsById(Long id) {
        return repo.existsById(id);
    }
    
    private void updateHawkerCustomerCount(Hawker hawker) {
        // Count actual customers assigned to this hawker
        long customerCount = customerRepo.countByHawker_Id(hawker.getId());
        hawker.setCustomers((int) customerCount);
    }
    
    public void updateCustomerCount(Long hawkerId) {
        Hawker hawker = repo.findById(hawkerId).orElse(null);
        if (hawker != null) {
            updateHawkerCustomerCount(hawker);
            repo.save(hawker);
        }
    }
    
    public void decrementCustomerCount(Long hawkerId) {
        Hawker hawker = repo.findById(hawkerId).orElse(null);
        if (hawker != null) {
            updateHawkerCustomerCount(hawker);
            repo.save(hawker);
        }
    }
}
