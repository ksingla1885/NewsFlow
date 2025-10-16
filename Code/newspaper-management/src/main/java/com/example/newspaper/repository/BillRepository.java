package com.example.newspaper.repository;

import com.example.newspaper.entity.Bill;
import com.example.newspaper.entity.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BillRepository extends JpaRepository<Bill, Long> {
    Optional<Bill> findByCustomer_IdAndBillingMonth(Long customerId, String billingMonth);
    List<Bill> findByCustomer_Id(Long customerId);
    List<Bill> findByBillingMonth(String billingMonth);
    List<Bill> findByStatus(PaymentStatus status);
}
