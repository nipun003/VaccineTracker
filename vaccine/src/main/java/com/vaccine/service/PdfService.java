package com.vaccine.service;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import com.vaccine.entity.Child;
import com.vaccine.entity.VaccineLog;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class PdfService {

    public ByteArrayInputStream generateCertificate(Child child, List<VaccineLog> logs) {

        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter writer = PdfWriter.getInstance(document, out);
            document.open();

            // 🎨 Colors
            BaseColor primaryColor = new BaseColor(0, 102, 204);

            // 🎨 Fonts
            Font titleFont = new Font(Font.FontFamily.HELVETICA, 22, Font.BOLD, primaryColor);
            Font headerFont = new Font(Font.FontFamily.HELVETICA, 14, Font.BOLD);
            Font normalFont = new Font(Font.FontFamily.HELVETICA, 12);
            Font smallFont = new Font(Font.FontFamily.HELVETICA, 10);

            // 🧾 Border
            Rectangle rect = new Rectangle(document.getPageSize());
            rect.setBorder(Rectangle.BOX);
            rect.setBorderWidth(3);
            rect.setBorderColor(primaryColor);
            document.add(rect);

            // 🏥 Hospital Name
            Paragraph hospital = new Paragraph("XYZ Hospital", titleFont);
            hospital.setAlignment(Element.ALIGN_CENTER);
            document.add(hospital);

            Paragraph subtitle = new Paragraph("Child Vaccination Certificate", headerFont);
            subtitle.setAlignment(Element.ALIGN_CENTER);
            document.add(subtitle);

            document.add(new Paragraph(" "));

            // 📌 Child Info Box
            PdfPTable infoTable = new PdfPTable(2);
            infoTable.setWidthPercentage(100);

            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

            infoTable.addCell(getCell("Child Name:", true));
            infoTable.addCell(getCell(child.getChildName(), false));

            infoTable.addCell(getCell("Parent Name:", true));
            infoTable.addCell(getCell(child.getParentName(), false));

            infoTable.addCell(getCell("Date of Birth:", true));
            infoTable.addCell(getCell(child.getDob().format(formatter), false));

            document.add(infoTable);

            document.add(new Paragraph(" "));

            // 💉 Vaccination Title
            Paragraph vacTitle = new Paragraph("Vaccination Details", headerFont);
            vacTitle.setSpacingAfter(10);
            document.add(vacTitle);

            // 📊 Table
            PdfPTable table = new PdfPTable(3);
            table.setWidthPercentage(100);
            table.setSpacingBefore(5);

            // Header
            table.addCell(getHeaderCell("Vaccine Name"));
            table.addCell(getHeaderCell("Date"));
            table.addCell(getHeaderCell("Age"));

            // Data
            if (logs != null && !logs.isEmpty()) {
                for (VaccineLog log : logs) {
                    table.addCell(getCell(log.getVaccine().getVaccineName(), false));
                    table.addCell(getCell(log.getDate().format(formatter), false));
                    table.addCell(getCell(log.getAgeMonths() + " months", false));
                }
            } else {
                PdfPCell cell = new PdfPCell(new Phrase("No vaccination records"));
                cell.setColspan(3);
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(cell);
            }

            document.add(table);

            document.add(new Paragraph(" "));

            // 📅 Footer
            String today = java.time.LocalDate.now().format(formatter);

            PdfPTable footer = new PdfPTable(2);
            footer.setWidthPercentage(100);

            footer.addCell(getCell("Issued Date: " + today, false));

            PdfPCell signCell = new PdfPCell(new Phrase("Doctor Signature"));
            signCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
            signCell.setBorder(Rectangle.NO_BORDER);
            footer.addCell(signCell);

            document.add(footer);

            document.close();

        } catch (Exception e) {
            e.printStackTrace();
        }

        return new ByteArrayInputStream(out.toByteArray());
    }

    // 🔹 Helper Methods

    private PdfPCell getCell(String text, boolean isBold) {
        Font font = isBold
                ? new Font(Font.FontFamily.HELVETICA, 12, Font.BOLD)
                : new Font(Font.FontFamily.HELVETICA, 12);

        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setPadding(8);
        return cell;
    }

    private PdfPCell getHeaderCell(String text) {
        Font font = new Font(Font.FontFamily.HELVETICA, 12, Font.BOLD, BaseColor.WHITE);
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(new BaseColor(0, 102, 204));
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setPadding(8);
        return cell;
    }
}