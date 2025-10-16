package com.example.newspaper.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
public class Newspaper {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "newspaper_seq")
    @SequenceGenerator(name = "newspaper_seq", sequenceName = "newspaper_seq", allocationSize = 1)
    private Long id;
    private String name;
    private BigDecimal pricePerDay;
    private Integer subscribers = 0;
    private BigDecimal dailyRevenue = BigDecimal.ZERO;

    public Newspaper(){ }
    public Newspaper(String name, BigDecimal pricePerDay) {
        this.name = name; 
        this.pricePerDay = pricePerDay;
        this.subscribers = 0;
        this.dailyRevenue = BigDecimal.ZERO;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public BigDecimal getPricePerDay() { return pricePerDay; }
    public void setPricePerDay(BigDecimal pricePerDay) { this.pricePerDay = pricePerDay; }
    public Integer getSubscribers() { return subscribers; }
    public void setSubscribers(Integer subscribers) { this.subscribers = subscribers; }
    public BigDecimal getDailyRevenue() { return dailyRevenue; }
    public void setDailyRevenue(BigDecimal dailyRevenue) { this.dailyRevenue = dailyRevenue; }

    @Override
    public String toString() {
        return "Newspaper{" + "id=" + id + ", name='" + name + '\'' + ", pricePerDay=" + pricePerDay + ", subscribers=" + subscribers + ", dailyRevenue=" + dailyRevenue + '}';
    }
}
