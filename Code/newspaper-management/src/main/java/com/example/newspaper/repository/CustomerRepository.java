package com.example.newspaper.repository;

import com.example.newspaper.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    long countByHawker_Id(Long hawkerId);

    @Modifying
    @Query("UPDATE Customer c SET c.hawker = NULL WHERE c.hawker.id = :hawkerId")
    void updateHawkerIdToNull(@Param("hawkerId") Long hawkerId);
}
