package com.example.newspaper.service;

import com.example.newspaper.entity.Customer;
import com.example.newspaper.entity.Hawker;
import com.example.newspaper.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class CustomerService {
    private final CustomerRepository repo;
    private final HawkerService hawkerService;

    public CustomerService(CustomerRepository repo, HawkerService hawkerService) {
        this.repo = repo;
        this.hawkerService = hawkerService;
    }

    public Customer create(String name, String address, String phone) {
        Customer c = new Customer(name, address, phone);
        return repo.save(c);
    }
    
    public Customer save(Customer customer) {
        return repo.save(customer);
    }

    public List<Customer> findAll() { 
        return repo.findAll(); 
    }
    
    public Optional<Customer> findById(Long id) {
        return repo.findById(id);
    }
    
    public Customer update(Long id, Customer customerDetails) {
        Customer customer = repo.findById(id)
            .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
        
        customer.setName(customerDetails.getName());
        customer.setAddress(customerDetails.getAddress());
        customer.setPhone(customerDetails.getPhone());
        
        return repo.save(customer);
    }
    
    public void delete(Long id) {
        if (!repo.existsById(id)) {
            throw new RuntimeException("Customer not found with id: " + id);
        }
        repo.deleteById(id);
    }

    public void assignHawker(Long customerId, Long hawkerId) {
        Customer c = repo.findById(customerId)
            .orElseThrow(() -> new RuntimeException("Customer not found with id: " + customerId));

        // If customer already has a hawker, decrement that hawker's count
        if (c.getHawker() != null) {
            hawkerService.decrementCustomerCount(c.getHawker().getId());
        }

        Hawker h = hawkerService.findById(hawkerId);
        if (h == null) throw new RuntimeException("Hawker not found with id: " + hawkerId);

        // Check if hawker is suspended or on leave
        String hawkerStatus = h.getStatus();
        if ("Suspended".equals(hawkerStatus) || "Leave".equals(hawkerStatus)) {
            throw new RuntimeException("Cannot assign customer to hawker with status: " + hawkerStatus);
        }

        c.setHawker(h);
        repo.save(c);

        // Increment new hawker's customer count
        hawkerService.updateCustomerCount(hawkerId);
    }
    
    public long count() {
        return repo.count();
    }
    
    public boolean existsById(Long id) {
        return repo.existsById(id);
    }
}
