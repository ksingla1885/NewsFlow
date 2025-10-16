package com.example.newspaper.service;

import com.example.newspaper.entity.*;
import com.example.newspaper.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
public class DataInitializationService implements CommandLineRunner {
    
    private final HawkerRepository hawkerRepo;
    private final CustomerRepository customerRepo;
    private final NewspaperRepository newspaperRepo;
    
    public DataInitializationService(HawkerRepository hawkerRepo, 
        CustomerRepository customerRepo,
        NewspaperRepository newspaperRepo) {
        this.hawkerRepo = hawkerRepo;
        this.customerRepo = customerRepo;
        this.newspaperRepo = newspaperRepo;
    }
    
    @Override
    public void run(String... args) throws Exception {
        // Only initialize if tables are empty
        if (hawkerRepo.count() == 0) {
            initializeSampleData();
        }
    }
    
private void initializeSampleData() {
        // Create sample hawkers for demonstration
        Hawker hawker1 = new Hawker("Ram Kumar", "9999000001", "Zone A");
        Hawker hawker2 = new Hawker("Sita Devi", "9999000002", "Zone B");
        Hawker hawker3 = new Hawker("Raj Patel", "9999000003", "Zone C");
        
        hawkerRepo.save(hawker1);
        hawkerRepo.save(hawker2);
        hawkerRepo.save(hawker3);
        
        // Create sample newspapers
        Newspaper newspaper1 = new Newspaper("Daily Times", new BigDecimal("5.00"));
        Newspaper newspaper2 = new Newspaper("City News", new BigDecimal("3.50"));
        Newspaper newspaper3 = new Newspaper("Morning Herald", new BigDecimal("4.00"));
        
        newspaperRepo.save(newspaper1);
        newspaperRepo.save(newspaper2);
        newspaperRepo.save(newspaper3);
        
        // Create sample customers
        Customer customer1 = new Customer("John Doe", "House 1, Street A", "8888000001");
        Customer customer2 = new Customer("Sarah Wilson", "House 2, Street B", "8888000002");
        Customer customer3 = new Customer("Mike Johnson", "Apartment 3C, Building X", "8888000003");
        
        // Assign hawkers to customers
        customer1.setHawker(hawker1);
        customer2.setHawker(hawker2);
        // customer3 has no hawker assigned for demonstration
        
        customerRepo.save(customer1);
        customerRepo.save(customer2);
        customerRepo.save(customer3);
    }
}
