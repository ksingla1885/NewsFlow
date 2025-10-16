package com.example.newspaper.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
public class Bill {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "bill_seq")
    @SequenceGenerator(name = "bill_seq", sequenceName = "bill_seq", allocationSize = 1)
    private Long id;

    private String billingMonth; // format YYYY-MM

    @ManyToOne @JoinColumn(name="customer_id")
    private Customer customer;
    @ManyToOne @JoinColumn(name="hawker_id")
    private Hawker hawker;

    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    private PaymentStatus status = PaymentStatus.UNPAID;

    private LocalDate generatedDate;
    private LocalDate paidDate;
    private String paymentMode;

    public Bill() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getBillingMonth() { return billingMonth; }
    public void setBillingMonth(String billingMonth) { this.billingMonth = billingMonth; }
    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }
    public Hawker getHawker() { return hawker; }
    public void setHawker(Hawker hawker) { this.hawker = hawker; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public PaymentStatus getStatus() { return status; }
    public void setStatus(PaymentStatus status) { this.status = status; }
    public LocalDate getGeneratedDate() { return generatedDate; }
    public void setGeneratedDate(LocalDate generatedDate) { this.generatedDate = generatedDate; }
    public LocalDate getPaidDate() { return paidDate; }
    public void setPaidDate(LocalDate paidDate) { this.paidDate = paidDate; }
    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }

    @Override
    public String toString() {
        return "Bill{" + "id=" + id + ", month=" + billingMonth + ", customer=" + (customer != null ? customer.getName() : "null") + ", hawker=" + (hawker!=null?hawker.getName():"null") + ", amount=" + amount + ", status=" + status + ", generated=" + generatedDate + ", paid=" + paidDate + '}';
    }
}
