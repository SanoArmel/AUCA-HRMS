package com.auca_hr.AUCA_HR_System.services;

import com.auca_hr.AUCA_HR_System.entities.LeaveRequest;
import com.itextpdf.text.*;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;

@Service
@Slf4j
public class PdfService {

    private static final String AUCA_LOGO_PATH = "/static/images/cropped-AUCA-logo-wide-webblue-2-1-1.png";
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("MMMM dd, yyyy");

    public byte[] generateLeaveLetterPdf(LeaveRequest leaveRequest) throws DocumentException, IOException {
        log.info("Generating leave letter PDF for request ID: {}", leaveRequest.getId());

        Document document = new Document(PageSize.A4, 50, 50, 50, 50);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfWriter.getInstance(document, baos);

        document.open();

        // Add AUCA Logo and Header
        addHeader(document);

        // Add spacing
        document.add(new Paragraph("\n"));

        // Add title
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, new BaseColor(9, 73, 138));
        Paragraph title = new Paragraph("LEAVE AUTHORIZATION LETTER", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        title.setSpacingAfter(20);
        document.add(title);

        document.add(new Paragraph("\n\n"));

        // Add leave details
        addLeaveDetails(document, leaveRequest);

        // Add approval section
        addApprovalSection(document, leaveRequest);

        // Add footer
        addFooter(document);

        document.close();

        log.info("Leave letter PDF generated successfully for request ID: {}", leaveRequest.getId());
        return baos.toByteArray();
    }

    private void addHeader(Document document) throws DocumentException {
        try {
            // Create a table for header layout
            PdfPTable headerTable = new PdfPTable(2);
            headerTable.setWidthPercentage(100);
            headerTable.setWidths(new float[] { 1, 4 });

            // Add AUCA logo
            PdfPCell logoCell = new PdfPCell();
            logoCell.setBorder(Rectangle.NO_BORDER);
            logoCell.setPaddingRight(20);
            logoCell.setVerticalAlignment(Element.ALIGN_MIDDLE);

            // Load and add the actual AUCA logo
            try {
                ClassPathResource resource = new ClassPathResource(AUCA_LOGO_PATH);
                Image logo = Image.getInstance(resource.getInputStream().readAllBytes());
                logo.scaleToFit(80, 80); // Scale logo to reasonable size
                logo.setAlignment(Element.ALIGN_CENTER);
                logoCell.addElement(logo);
            } catch (Exception e) {
                log.warn("Could not load AUCA logo image: {}", e.getMessage());
                // Fallback to text if image loading fails
                Font logoFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 24, BaseColor.BLUE);
                Paragraph logoText = new Paragraph("AUCA", logoFont);
                logoText.setAlignment(Element.ALIGN_CENTER);
                logoCell.addElement(logoText);
            }

            // Add university details
            PdfPCell detailsCell = new PdfPCell();
            detailsCell.setBorder(Rectangle.NO_BORDER);
            detailsCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            detailsCell.setHorizontalAlignment(Element.ALIGN_LEFT);
            detailsCell.setPadding(5);

            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, new BaseColor(9, 73, 138));
            Font subHeaderFont = FontFactory.getFont(FontFactory.HELVETICA, 12, BaseColor.DARK_GRAY);

            Paragraph universityName = new Paragraph("ADVENTIST UNIVERSITY OF CENTRAL AFRICA", headerFont);
            universityName.setAlignment(Element.ALIGN_LEFT);
            detailsCell.addElement(universityName);

            Paragraph address = new Paragraph("Human Resources Department", subHeaderFont);
            address.setAlignment(Element.ALIGN_LEFT);
            address.setSpacingBefore(5);
            detailsCell.addElement(address);

            Paragraph location = new Paragraph("Kigali, Rwanda", subHeaderFont);
            location.setAlignment(Element.ALIGN_LEFT);
            detailsCell.addElement(location);

            headerTable.addCell(logoCell);
            headerTable.addCell(detailsCell);

            document.add(headerTable);

            // Add separator line
            PdfPTable separatorTable = new PdfPTable(1);
            separatorTable.setWidthPercentage(100);
            PdfPCell separatorCell = new PdfPCell();
            separatorCell.setBackgroundColor(new BaseColor(9, 73, 138));
            separatorCell.setFixedHeight(2);
            separatorCell.setBorder(Rectangle.NO_BORDER);
            separatorTable.addCell(separatorCell);
            separatorTable.setSpacingAfter(20);
            document.add(separatorTable);

        } catch (Exception e) {
            log.warn("Could not add logo to PDF: {}", e.getMessage());
            // Continue without logo
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, new BaseColor(9, 73, 138));
            Paragraph header = new Paragraph("ADVENTIST UNIVERSITY OF CENTRAL AFRICA\nHuman Resources Department",
                    headerFont);
            header.setAlignment(Element.ALIGN_CENTER);
            header.setSpacingAfter(20);
            document.add(header);
        }
    }

    private void addLeaveDetails(Document document, LeaveRequest leaveRequest) throws DocumentException {
        Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, BaseColor.BLACK);
        Font valueFont = FontFactory.getFont(FontFactory.HELVETICA, 12, BaseColor.DARK_GRAY);

        // Create table for leave details
        PdfPTable detailsTable = new PdfPTable(2);
        detailsTable.setWidthPercentage(100);
        detailsTable.setWidths(new float[] { 1, 2 });
        detailsTable.setSpacingBefore(10);
        detailsTable.setSpacingAfter(20);

        // Add details rows
        addDetailRow(detailsTable, "Employee Name:", leaveRequest.getLecturer().getFullNames(), labelFont, valueFont);
        addDetailRow(detailsTable, "Employee ID:", leaveRequest.getLecturer().getId().toString(), labelFont, valueFont);
        addDetailRow(detailsTable, "Email:", leaveRequest.getLecturer().getEmail(), labelFont, valueFont);

        if (leaveRequest.getDepartment() != null) {
            addDetailRow(detailsTable, "Department:", leaveRequest.getDepartment().getName(), labelFont, valueFont);
        }

        if (leaveRequest.getSupervisor() != null) {
            addDetailRow(detailsTable, "Supervisor:", leaveRequest.getSupervisor().getFullNames(), labelFont,
                    valueFont);
        }

        addDetailRow(detailsTable, "Leave Type:", leaveRequest.getLeaveType().toString().replace("_", " "), labelFont,
                valueFont);
        addDetailRow(detailsTable, "Start Date:", leaveRequest.getStartDate().format(DATE_FORMATTER), labelFont,
                valueFont);
        addDetailRow(detailsTable, "End Date:", leaveRequest.getEndDate().format(DATE_FORMATTER), labelFont, valueFont);
        addDetailRow(detailsTable, "Duration:", leaveRequest.getLeaveDuration() + " days", labelFont, valueFont);
        addDetailRow(detailsTable, "Request Date:",
                leaveRequest.getCreatedAt().format(DateTimeFormatter.ofPattern("MMMM dd, yyyy")), labelFont, valueFont);

        document.add(detailsTable);

        // Add reason/description
        if (leaveRequest.getDescription() != null && !leaveRequest.getDescription().trim().isEmpty()) {
            Paragraph reasonTitle = new Paragraph("Reason for Leave:", labelFont);
            document.add(reasonTitle);

            Paragraph reasonText = new Paragraph(leaveRequest.getDescription(), valueFont);
            reasonText.setIndentationLeft(20);
            reasonText.setSpacingAfter(20);
            document.add(reasonText);
        }
    }

    private void addDetailRow(PdfPTable table, String label, String value, Font labelFont, Font valueFont) {
        PdfPCell labelCell = new PdfPCell(new Phrase(label, labelFont));
        labelCell.setBorder(Rectangle.NO_BORDER);
        labelCell.setPaddingBottom(8);
        table.addCell(labelCell);

        PdfPCell valueCell = new PdfPCell(new Phrase(value, valueFont));
        valueCell.setBorder(Rectangle.NO_BORDER);
        valueCell.setPaddingBottom(8);
        table.addCell(valueCell);
    }

    private void addApprovalSection(Document document, LeaveRequest leaveRequest) throws DocumentException {
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, BaseColor.DARK_GRAY);
        Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, BaseColor.BLACK);
        Font valueFont = FontFactory.getFont(FontFactory.HELVETICA, 12, BaseColor.DARK_GRAY);

        Paragraph approvalTitle = new Paragraph("APPROVAL DETAILS", titleFont);
        approvalTitle.setAlignment(Element.ALIGN_CENTER);
        approvalTitle.setSpacingBefore(20);
        approvalTitle.setSpacingAfter(15);
        document.add(approvalTitle);

        // Create approval table
        PdfPTable approvalTable = new PdfPTable(2);
        approvalTable.setWidthPercentage(100);
        approvalTable.setWidths(new float[] { 1, 2 });

        // Supervisor approval details
        if (leaveRequest.getSupervisor() != null && leaveRequest.getSupervisorApprovedAt() != null) {
            addDetailRow(approvalTable, "Supervisor Approval:", "Approved", labelFont, valueFont);
            addDetailRow(approvalTable, "Approved by:", leaveRequest.getSupervisor().getFullNames(), labelFont,
                    valueFont);
            addDetailRow(approvalTable, "Approval Date:",
                    leaveRequest.getSupervisorApprovedAt().format(DateTimeFormatter.ofPattern("MMMM dd, yyyy")),
                    labelFont, valueFont);

            if (leaveRequest.getSupervisorComments() != null
                    && !leaveRequest.getSupervisorComments().trim().isEmpty()) {
                addDetailRow(approvalTable, "Supervisor Comments:", leaveRequest.getSupervisorComments(), labelFont,
                        valueFont);
            }
        }

        // HR approval details
        if (leaveRequest.getApprovedBy() != null) {
            addDetailRow(approvalTable, "Final HR Approval:", "Approved", labelFont, valueFont);
            addDetailRow(approvalTable, "Approved by:", leaveRequest.getApprovedBy().getFullNames(), labelFont,
                    valueFont);
            addDetailRow(approvalTable, "Final Approval Date:",
                    leaveRequest.getApprovedAt().format(DateTimeFormatter.ofPattern("MMMM dd, yyyy")), labelFont,
                    valueFont);

            if (leaveRequest.getHrComments() != null && !leaveRequest.getHrComments().trim().isEmpty()) {
                addDetailRow(approvalTable, "HR Comments:", leaveRequest.getHrComments(), labelFont, valueFont);
            }
        }

        document.add(approvalTable);

        // Add authorization statement
        Font authFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, BaseColor.DARK_GRAY);
        Paragraph authStatement = new Paragraph(
                "\nThis letter serves as official authorization for the above-mentioned employee to take leave " +
                        "for the specified period. The employee is expected to resume duties on " +
                        leaveRequest.getEndDate().plusDays(1).format(DATE_FORMATTER) + ".",
                authFont);
        authStatement.setAlignment(Element.ALIGN_JUSTIFIED);
        authStatement.setSpacingBefore(20);
        authStatement.setSpacingAfter(30);
        document.add(authStatement);
    }

    private void addFooter(Document document) throws DocumentException {
        Font footerFont = FontFactory.getFont(FontFactory.HELVETICA, 10, BaseColor.GRAY);

        Paragraph footer = new Paragraph(
                "This document is electronically generated and does not require a physical signature.\n" +
                        "Generated on: "
                        + java.time.LocalDateTime.now().format(DateTimeFormatter.ofPattern("MMMM dd, yyyy 'at' HH:mm"))
                        + "\n" +
                        "Adventist University of Central Africa - Human Resources Department",
                footerFont);
        footer.setAlignment(Element.ALIGN_CENTER);
        footer.setSpacingBefore(30);
        document.add(footer);
    }
}
