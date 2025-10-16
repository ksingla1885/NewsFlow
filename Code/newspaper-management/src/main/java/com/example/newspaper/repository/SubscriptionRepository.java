package com.example.newspaper.repository;

import com.example.newspaper.entity.Newspaper;
import com.example.newspaper.entity.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    List<Subscription> findByCustomer_Id(Long customerId);
    List<Subscription> findByNewspaper_Id(Long newspaperId);
    
    @Query("SELECT s FROM Subscription s WHERE s.newspaper = :newspaper AND s.startDate <= :today AND (s.endDate >= :today OR s.endDate IS NULL)")
    List<Subscription> findActiveSubscriptionsByNewspaper(@Param("newspaper") Newspaper newspaper, @Param("today") LocalDate today);
}
