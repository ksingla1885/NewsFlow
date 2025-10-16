package com.example.newspaper.repository;

import com.example.newspaper.entity.Hawker;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface HawkerRepository extends JpaRepository<Hawker, Long> {
    List<Hawker> findByArea(String area);
    List<Hawker> findByNameContaining(String partialName);
    Hawker findByPhone(String phone);
}
