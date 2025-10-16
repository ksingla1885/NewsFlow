package com.example.newspaper.entity;

import jakarta.persistence.*;

@Entity
public class Customer {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "customer_seq")
    @SequenceGenerator(name = "customer_seq", sequenceName = "customer_seq", allocationSize = 1)
    private Long id;
    private String name;
    private String address;
    private String phone;

    @ManyToOne
    @JoinColumn(name = "hawker_id")
    private Hawker hawker;

    public Customer() {}
    public Customer(String name, String address, String phone) {
        this.name = name; this.address = address; this.phone = phone;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public Hawker getHawker() { return hawker; }
    public void setHawker(Hawker hawker) { this.hawker = hawker; }

    @Override
    public String toString() {
        return "Customer{" + "id=" + id + ", name='" + name + '\'' + ", address='" + address + '\'' + ", phone='" + phone + '\'' + ", hawker=" + (hawker != null ? hawker.getName() : "none") + '}';
    }
}
