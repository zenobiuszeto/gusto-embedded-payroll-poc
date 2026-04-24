package com.bankpayroll.gusto;

import com.bankpayroll.payroll.PayrollService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/gusto/webhooks")
public class GustoWebhookController {
    private final PayrollService payrollService;

    public GustoWebhookController(PayrollService payrollService) {
        this.payrollService = payrollService;
    }

    @PostMapping
    public Map<String, String> receive(@RequestBody Map<String, Object> event) {
        if ("payroll.paid".equals(event.get("eventType"))) payrollService.markLatestPaid();
        return Map.of("status", "accepted");
    }
}
