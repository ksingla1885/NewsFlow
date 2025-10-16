package com.example.newspaper.repository;

import com.example.newspaper.entity.Newspaper;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NewspaperRepository extends JpaRepository<Newspaper, Long> {}
