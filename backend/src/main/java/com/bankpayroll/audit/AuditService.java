package com.bankpayroll.audit;

import org.springframework.stereotype.Service;
import java.time.Instant;
import java.util.UUID;

@Service
public class AuditService {
    private final AuditEventRepository repo;

    public AuditService(AuditEventRepository repo) {
        this.repo = repo;
    }

    public void record(String type, String details) {
        AuditEvent e = new AuditEvent();
        e.auditId = "AUDIT-" + UUID.randomUUID();
        e.createdAt = Instant.now();
        e.eventType = type;
        e.details = details;
        repo.save(e);
    }
}
