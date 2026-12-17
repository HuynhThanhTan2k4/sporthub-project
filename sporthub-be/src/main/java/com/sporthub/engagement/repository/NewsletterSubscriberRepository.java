package com.sporthub.engagement.repository;

import com.sporthub.engagement.entity.NewsletterSubscriber;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NewsletterSubscriberRepository extends JpaRepository<NewsletterSubscriber, Long> {
    boolean existsByEmail(String email);
    List<NewsletterSubscriber> findAllByOrderByCreatedAtDesc();
}
