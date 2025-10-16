package com.example.newspaper.service;

import com.example.newspaper.entity.*;
import com.example.newspaper.repository.BillRepository;
import com.example.newspaper.repository.SubscriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class BillingService {
    private final BillRepository billRepo;
    private final SubscriptionRepository subscriptionRepo;
    private final CustomerService customerService;

    public BillingService(BillRepository billRepo, SubscriptionRepository subscriptionRepo, CustomerService customerService) {
        this.billRepo = billRepo;
        this.subscriptionRepo = subscriptionRepo;
        this.customerService = customerService;
    }

    public List<Bill> findAll() { return billRepo.findAll(); }
    
    public Optional<Bill> findById(Long id) {
        return billRepo.findById(id);
    }
    
    public List<Bill> findByCustomer(Long customerId) {
        return billRepo.findByCustomer_Id(customerId);
    }
    
    public List<Bill> findByMonth(String yearMonth) {
        return billRepo.findByBillingMonth(yearMonth);
    }
    
    public List<Bill> findUnpaid() {
        return billRepo.findByStatus(PaymentStatus.UNPAID);
    }
    
    public long count() {
        return billRepo.count();
    }

    @Transactional
    public List<Bill> generateMonthlyBills(YearMonth month) {
        LocalDate startOfMonth = month.atDay(1);
        LocalDate endOfMonth = month.atEndOfMonth();

        List<Bill> generated = new ArrayList<>();
        // generate for all customers
        for (Customer c : customerService.findAll()) {
            BigDecimal total = BigDecimal.ZERO;
            List<Subscription> subs = subscriptionRepo.findByCustomer_Id(c.getId());
            for (Subscription s : subs) {
                LocalDate subStart = s.getStartDate();
                LocalDate subEnd = s.getEndDate() == null ? endOfMonth : s.getEndDate();
                LocalDate overlapStart = subStart.isAfter(startOfMonth) ? subStart : startOfMonth;
                LocalDate overlapEnd = subEnd.isBefore(endOfMonth) ? subEnd : endOfMonth;
                if (overlapStart.isAfter(overlapEnd)) continue;
                long days = ChronoUnit.DAYS.between(overlapStart, overlapEnd) + 1;
                BigDecimal pricePerDay = s.getNewspaper().getPricePerDay();
                BigDecimal amount = pricePerDay.multiply(BigDecimal.valueOf(days));
                total = total.add(amount);
            }

            if (total.compareTo(BigDecimal.ZERO) > 0) {
                String billingKey = month.toString();
                // avoid duplicate bill for same month+customer
                if (billRepo.findByCustomer_IdAndBillingMonth(c.getId(), billingKey).isPresent()) {
                    continue;
                }
                Bill bill = new Bill();
                bill.setBillingMonth(billingKey);
                bill.setCustomer(c);
                bill.setHawker(c.getHawker());
                bill.setAmount(total);
                bill.setStatus(PaymentStatus.UNPAID);
                bill.setGeneratedDate(LocalDate.now());
                billRepo.save(bill);
                generated.add(bill);
            }
        }
        return generated;
    }

    @Transactional
    public void markPaid(Long billId, String paymentMode) {
        Bill b = billRepo.findById(billId).orElseThrow(() -> new RuntimeException("Bill not found"));
        b.setStatus(PaymentStatus.PAID);
        b.setPaymentMode(paymentMode);
        b.setPaidDate(LocalDate.now());
        billRepo.save(b);
    }
    
    @Transactional
    public void delete(Long billId) {
        Bill b = billRepo.findById(billId).orElseThrow(() -> new RuntimeException("Bill not found"));
        billRepo.delete(b);
    }
    
    @Transactional
    public void deleteAll() {
        billRepo.deleteAll();
    }
}
