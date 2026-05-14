package com.vaccine.scheduler;

import com.vaccine.entity.VaccineLog;
import com.vaccine.repository.VaccineLogRepo;
import com.vaccine.service.EmailService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
public class ReminderScheduler {

    @Autowired
    private VaccineLogRepo repo;

    @Autowired
    private EmailService emailService;

    @Scheduled(cron = "0 0 9 * * ?") // runs daily at 9 AM
    public void sendReminders() {

        // Only fetch SCHEDULED (upcoming) vaccine logs — not completed ones
        List<VaccineLog> logs = repo.findByStatus("SCHEDULED");

        for (VaccineLog v : logs) {

            // Skip if no scheduled date
            if (v.getDate() == null) continue;

            long days = ChronoUnit.DAYS.between(LocalDate.now(), v.getDate());

            // Send reminder 7 days before, 3 days before, and 1 day before
            if (days == 7 || days == 3 || days == 1) {

                // Use parentEmail (dedicated email field), fallback to contact if parentEmail not set
                String recipientEmail = v.getChild().getParentEmail();
                if (recipientEmail == null || recipientEmail.isBlank()) {
                    // Fallback: skip if no valid email
                    System.out.println("[ReminderScheduler] No parent email for child: "
                            + v.getChild().getChildName() + " - skipping reminder.");
                    continue;
                }

                String html = "<div style='font-family:Arial,sans-serif;max-width:600px;margin:auto;'>"
                        + "<h2 style='color:#0066CC;'>💉 Vaccination Reminder</h2>"
                        + "<p>Dear Parent / Guardian,</p>"
                        + "<p>This is a reminder that your child's upcoming vaccination is scheduled.</p>"
                        + "<table style='border-collapse:collapse;width:100%;margin-top:12px;'>"
                        + "<tr style='background:#f0f4ff;'><td style='padding:8px;border:1px solid #ccc;'><b>Child Name</b></td>"
                        + "<td style='padding:8px;border:1px solid #ccc;'>" + v.getChild().getChildName() + "</td></tr>"
                        + "<tr><td style='padding:8px;border:1px solid #ccc;'><b>Vaccine</b></td>"
                        + "<td style='padding:8px;border:1px solid #ccc;'>" + v.getVaccine().getVaccineName() + "</td></tr>"
                        + "<tr style='background:#f0f4ff;'><td style='padding:8px;border:1px solid #ccc;'><b>Scheduled Date</b></td>"
                        + "<td style='padding:8px;border:1px solid #ccc;'>" + v.getDate() + "</td></tr>"
                        + "<tr><td style='padding:8px;border:1px solid #ccc;'><b>Days Remaining</b></td>"
                        + "<td style='padding:8px;border:1px solid #ccc;'><b style='color:#cc0000;'>" + days + " day(s)</b></td></tr>"
                        + "</table>"
                        + "<p style='margin-top:16px;'>Please visit your registered hospital on time.</p>"
                        + "<p style='color:#888;font-size:12px;'>— VaxTrack Pro Vaccination System</p>"
                        + "</div>";

                emailService.sendHtml(
                        recipientEmail,
                        "⏰ Vaccination Reminder: " + v.getVaccine().getVaccineName() + " in " + days + " day(s)",
                        html
                );

                System.out.println("[ReminderScheduler] Reminder sent to " + recipientEmail
                        + " for vaccine " + v.getVaccine().getVaccineName()
                        + " on " + v.getDate() + " (" + days + " days away)");
            }
        }
    }
}