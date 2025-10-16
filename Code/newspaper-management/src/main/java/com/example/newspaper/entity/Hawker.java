package com.example.newspaper.entity;

import jakarta.persistence.*;

@Entity
public class Hawker {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "hawker_seq")
    @SequenceGenerator(name = "hawker_seq", sequenceName = "hawker_seq", allocationSize = 1)
    private Long id;
    private String name;
    private String phone;
    private String area;
    private Integer customers = 0;
    private String status = "Active";
    
    public Hawker() {}
    
    public Hawker(String name, String phone, String area) {
        this.name = name; 
        this.phone = phone; 
        this.area = area;
        this.customers = 0;
        this.status = "Active";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getArea() { return area; }
    public void setArea(String area) { this.area = area; }
    public Integer getCustomers() { return customers; }
    public void setCustomers(Integer customers) { this.customers = customers; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    @Override
    public String toString() {
        return "Hawker{" + "id=" + id + ", name='" + name + '\'' + ", phone='" + phone + '\'' + ", area='" + area + '\'' + ", customers=" + customers + ", status='" + status + '\'' + '}';
    }
}
