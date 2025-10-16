package com.example.newspaper.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
public class Subscription {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "subscription_seq")
    @SequenceGenerator(name = "subscription_seq", sequenceName = "subscription_seq", allocationSize = 1)
    private Long id;

    @ManyToOne @JoinColumn(name="customer_id")
    private Customer customer;

    @ManyToOne @JoinColumn(name="newspaper_id")
    private Newspaper newspaper;
    private LocalDate startDate;
    private LocalDate endDate;

    public Subscription() {}
    public Subscription(Customer customer, Newspaper newspaper, LocalDate startDate, LocalDate endDate) {
        this.customer = customer; this.newspaper = newspaper; this.startDate = startDate; this.endDate = endDate;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }
    public Newspaper getNewspaper() { return newspaper; }
    public void setNewspaper(Newspaper newspaper) { this.newspaper = newspaper; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    @Override
    public String toString() {
        return "Subscription{" + "id=" + id + ", customer=" + (customer != null ? customer.getName() : "null") + ", newspaper=" + (newspaper!=null?newspaper.getName():"null") + ", start=" + startDate + ", end=" + endDate + '}';
    }
}
