package com.bankpayroll.audit;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class AuditEvent {
    @Id public String auditId;
    public Instant createdAt;
    public String eventType;
    @Column(length = 4000) public String details;
}
