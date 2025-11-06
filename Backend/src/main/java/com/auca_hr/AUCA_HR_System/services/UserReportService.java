package com.auca_hr.AUCA_HR_System.services;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.StringWriter;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import com.auca_hr.AUCA_HR_System.entities.User;
import com.auca_hr.AUCA_HR_System.repositories.UserRepository;
import com.itextpdf.text.BaseColor;
import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.Element;
import com.itextpdf.text.Font;
import com.itextpdf.text.FontFactory;
import com.itextpdf.text.Image;
import com.itextpdf.text.PageSize;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.Phrase;
import com.itextpdf.text.Rectangle;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;

import jakarta.persistence.criteria.Predicate;

@Service
public class UserReportService {

    @Autowired
    private UserRepository userRepository;

    private static final String[] HEADERS = {
            "ID", "Full Names", "Phone", "NID", "Position", "Degree", "Actions"
    };

    // Generate PDF report for all Users
    public byte[] generatePdfReport(String search, Integer orderColumn, String orderDirection) throws IOException {
        List<User> Users = getFilteredAndSortedUsers(search, orderColumn, orderDirection);
        return createPdfReport(Users, "Users Report");
    }

    // Generate CSV report for all Users
    public byte[] generateCsvReport(String search, Integer orderColumn, String orderDirection) throws IOException {
        List<User> Users = getFilteredAndSortedUsers(search, orderColumn, orderDirection);
        return createCsvReport(Users);
    }

    // Generate Excel report for all Users
    public byte[] generateExcelReport(String search, Integer orderColumn, String orderDirection) throws IOException {
        List<User> Users = getFilteredAndSortedUsers(search, orderColumn, orderDirection);
        return createExcelReport(Users, "Users Report");
    }

    // Generate PDF report for single User
    public byte[] generateSingleUserPdfReport(Long UserId) throws IOException {
        Optional<User> User = userRepository.findById(UserId);
        if (User.isPresent()) {
            List<User> Users = List.of(User.get());
            return createPdfReport(Users, "User Report - " + UserId);
        }
        throw new RuntimeException("User not found with ID: " + UserId);
    }

    // Generate CSV report for single User
    public byte[] generateSingleUserCsvReport(Long UserId) throws IOException {
        Optional<User> User = userRepository.findById(UserId);
        if (User.isPresent()) {
            List<User> Users = List.of(User.get());
            return createCsvReport(Users);
        }
        throw new RuntimeException("User not found with ID: " + UserId);
    }

    // Generate Excel report for single User
    public byte[] generateSingleUserExcelReport(Long userId) throws IOException {
        Optional<User> User = userRepository.findById(userId);
        if (User.isPresent()) {
            List<User> Users = List.of(User.get());
            return createExcelReport(Users, "User Report - " + userId);
        }
        throw new RuntimeException("User not found with ID: " + userId);
    }

    // Helper method to get filtered and sorted Users
    private List<User> getFilteredAndSortedUsers(String search, Integer orderColumn, String orderDirection) {
        Specification<User> spec = (root, query, criteriaBuilder) -> {
            if (search == null || search.trim().isEmpty()) {
                return criteriaBuilder.conjunction();
            }

            String searchPattern = "%" + search.toLowerCase() + "%";
            List<Predicate> predicates = new ArrayList<>();

            // Adjust these field names based on your User entity structure
            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("fullNames")), searchPattern));
            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("phone")), searchPattern));
            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("nid")), searchPattern));
            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("position")), searchPattern));
            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("degree")), searchPattern));

            return criteriaBuilder.or(predicates.toArray(new Predicate[0]));
        };

        Sort sort = Sort.unsorted();
        if (orderColumn != null && orderDirection != null) {
            String sortField = getSortField(orderColumn);
            sort = "desc".equalsIgnoreCase(orderDirection) ? Sort.by(sortField).descending()
                    : Sort.by(sortField).ascending();
        }

        return userRepository.findAll(spec, sort);
    }

    // Map column index to field name
    private String getSortField(Integer columnIndex) {
        return switch (columnIndex) {
            case 0 -> "id";
            case 1 -> "fullNames";
            case 2 -> "phone";
            case 3 -> "nid";
            case 4 -> "position";
            case 5 -> "degree";
            default -> "id";
        };
    }

    // Create PDF report
    private byte[] createPdfReport(List<User> Users, String title) throws IOException {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate());
            PdfWriter.getInstance(document, baos);
            document.open();

            // Add AUCA Logo and Header
            addLogoAndHeader(document, title);

            // Add generation date and info
            Font dateFont = FontFactory.getFont(FontFactory.HELVETICA, 10, BaseColor.GRAY);
            Paragraph dateParagraph = new Paragraph("Generated on: " +
                    LocalDateTime.now().format(DateTimeFormatter.ofPattern("EEEE, MMMM dd, yyyy 'at' HH:mm:ss")),
                    dateFont);
            dateParagraph.setAlignment(Element.ALIGN_RIGHT);
            dateParagraph.setSpacingAfter(10);
            document.add(dateParagraph);

            // Add report summary info
            Font summaryFont = FontFactory.getFont(FontFactory.HELVETICA, 10, BaseColor.DARK_GRAY);
            Paragraph summaryParagraph = new Paragraph("Total Records: " + Users.size() + " employees", summaryFont);
            summaryParagraph.setAlignment(Element.ALIGN_RIGHT);
            summaryParagraph.setSpacingAfter(25);
            document.add(summaryParagraph);

            // Create table (excluding Actions column for PDF)
            PdfPTable table = new PdfPTable(HEADERS.length - 1);
            table.setWidthPercentage(100);
            table.setSpacingBefore(10f);

            // Set column widths
            float[] columnWidths = { 1f, 3f, 2f, 2f, 2f, 2f };
            table.setWidths(columnWidths);

            // Add headers (excluding Actions) with enhanced styling
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, BaseColor.WHITE);
            BaseColor headerColor = new BaseColor(9, 73, 138); // AUCA Blue color

            for (int i = 0; i < HEADERS.length - 1; i++) {
                PdfPCell cell = new PdfPCell(new Phrase(HEADERS[i], headerFont));
                cell.setBackgroundColor(headerColor);
                cell.setPadding(8);
                cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                cell.setBorderWidth(1);
                cell.setBorderColor(BaseColor.WHITE);
                table.addCell(cell);
            }

            // Add data rows with alternating colors
            Font dataFont = FontFactory.getFont(FontFactory.HELVETICA, 9, BaseColor.BLACK);
            BaseColor evenRowColor = new BaseColor(248, 249, 250); // Light gray
            BaseColor oddRowColor = BaseColor.WHITE;

            int rowIndex = 0;
            for (User User : Users) {
                BaseColor rowColor = (rowIndex % 2 == 0) ? evenRowColor : oddRowColor;

                addStyledDataCell(table, String.valueOf(User.getId()), dataFont, rowColor, Element.ALIGN_CENTER);
                addStyledDataCell(table, User.getFullNames() != null ? User.getFullNames() : "N/A", dataFont, rowColor,
                        Element.ALIGN_LEFT);
                addStyledDataCell(table, User.getPhoneNumber() != null ? User.getPhoneNumber() : "N/A", dataFont,
                        rowColor, Element.ALIGN_CENTER);
                addStyledDataCell(table, User.getNationality() != null ? User.getNationality() : "N/A", dataFont,
                        rowColor, Element.ALIGN_CENTER);
                addStyledDataCell(table, User.getWorkingPosition() != null ? User.getWorkingPosition() : "N/A",
                        dataFont, rowColor, Element.ALIGN_LEFT);
                addStyledDataCell(table, User.getAcademicRank() != null ? User.getAcademicRank().toString() : "N/A",
                        dataFont, rowColor, Element.ALIGN_CENTER);

                rowIndex++;
            }

            document.add(table);

            // Add enhanced summary statistics
            addSummaryStatistics(document, Users);

            // Add footer
            addReportFooter(document);

            document.close();
            return baos.toByteArray();
        } catch (DocumentException e) {
            throw new IOException("Error creating PDF report", e);
        }
    }

    // Create CSV report
    private byte[] createCsvReport(List<User> users) throws IOException {
        try (StringWriter stringWriter = new StringWriter();
                CSVPrinter csvPrinter = new CSVPrinter(stringWriter, CSVFormat.DEFAULT.withHeader(HEADERS))) {

            for (User user : users) {
                csvPrinter.printRecord(
                        user.getId(),
                        user.getFullNames() != null ? user.getFullNames() : "N/A",
                        user.getPhoneNumber() != null ? user.getPhoneNumber() : "N/A",
                        user.getNationality() != null ? user.getNationality() : "N/A",
                        user.getWorkingPosition() != null ? user.getWorkingPosition() : "N/A",
                        user.getAcademicRank() != null ? user.getAcademicRank() : "N/A",
                        "N/A" // Actions column not applicable for CSV
                );
            }

            csvPrinter.flush();
            return stringWriter.toString().getBytes();
        }
    }

    // Create Excel report
    private byte[] createExcelReport(List<User> Users, String title) throws IOException {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream();
                Workbook workbook = new XSSFWorkbook()) {

            Sheet sheet = workbook.createSheet("Users Report");

            // Create title row
            Row titleRow = sheet.createRow(0);
            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue(title);

            // Create title style
            CellStyle titleStyle = workbook.createCellStyle();
            org.apache.poi.ss.usermodel.Font titleFont = workbook.createFont();
            titleFont.setBold(true);
            titleFont.setFontHeightInPoints((short) 16);
            titleStyle.setFont(titleFont);
            titleCell.setCellStyle(titleStyle);

            // Create date row
            Row dateRow = sheet.createRow(1);
            Cell dateCell = dateRow.createCell(0);
            dateCell.setCellValue("Generated on: " +
                    LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));

            // Create header row
            Row headerRow = sheet.createRow(3);
            CellStyle headerStyle = workbook.createCellStyle();
            org.apache.poi.ss.usermodel.Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            for (int i = 0; i < HEADERS.length - 1; i++) { // Exclude Actions column
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(HEADERS[i]);
                cell.setCellStyle(headerStyle);
            }

            // Add data rows
            int rowNum = 4;
            for (User User : Users) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(User.getId());
                row.createCell(1).setCellValue(User.getFullNames() != null ? User.getFullNames() : "N/A");
                row.createCell(2).setCellValue(User.getPhoneNumber() != null ? User.getPhoneNumber() : "N/A");
                row.createCell(3).setCellValue(User.getNationality() != null ? User.getNationality() : "N/A");
                row.createCell(4).setCellValue(User.getWorkingPosition() != null ? User.getWorkingPosition() : "N/A");
                row.createCell(5)
                        .setCellValue(String.valueOf(User.getAcademicRank() != null ? User.getAcademicRank() : "N/A"));
            }

            // Auto-size columns
            for (int i = 0; i < HEADERS.length - 1; i++) {
                sheet.autoSizeColumn(i);
            }

            // Add summary sheet
            Sheet summarySheet = workbook.createSheet("Summary");
            Row summaryTitleRow = summarySheet.createRow(0);
            Cell summaryTitleCell = summaryTitleRow.createCell(0);
            summaryTitleCell.setCellValue("Users Summary");
            summaryTitleCell.setCellStyle(titleStyle);

            Row totalRow = summarySheet.createRow(2);
            totalRow.createCell(0).setCellValue("Total Users:");
            totalRow.createCell(1).setCellValue(Users.size());

            // Count by position
            Map<String, Long> positionCounts = Users.stream()
                    .collect(Collectors.groupingBy(
                            w -> w.getWorkingPosition() != null ? w.getWorkingPosition() : "Unknown",
                            Collectors.counting()));

            int summaryRowNum = 4;
            Row positionHeaderRow = summarySheet.createRow(summaryRowNum++);
            positionHeaderRow.createCell(0).setCellValue("Users by Position:");

            for (Map.Entry<String, Long> entry : positionCounts.entrySet()) {
                Row positionRow = summarySheet.createRow(summaryRowNum++);
                positionRow.createCell(0).setCellValue(entry.getKey() + ":");
                positionRow.createCell(1).setCellValue(entry.getValue());
            }

            // // Count by degree
            // Map<String, Long> degreeCounts = Users.stream()
            // .collect(Collectors.groupingBy(
            // w -> w.getAcademicRank() != null ? w.getAcademicRank() : "Unknown",
            // Collectors.counting()
            // ));

            summaryRowNum += 2;
            Row degreeHeaderRow = summarySheet.createRow(summaryRowNum++);
            degreeHeaderRow.createCell(0).setCellValue("Users by Degree:");

            // for (Map.Entry<String, Long> entry : degreeCounts.entrySet()) {
            // Row degreeRow = summarySheet.createRow(summaryRowNum++);
            // degreeRow.createCell(0).setCellValue(entry.getKey() + ":");
            // degreeRow.createCell(1).setCellValue(entry.getValue());
            // }

            // Auto-size summary columns
            summarySheet.autoSizeColumn(0);
            summarySheet.autoSizeColumn(1);

            workbook.write(baos);
            return baos.toByteArray();
        }
    }

    // Helper method to add logo and header
    private void addLogoAndHeader(Document document, String title) throws DocumentException, IOException {
        try {
            // Create header table with logo and university info
            PdfPTable headerTable = new PdfPTable(2);
            headerTable.setWidthPercentage(100);
            headerTable.setWidths(new float[] { 1.5f, 3f });
            headerTable.setSpacingAfter(20);

            // Add logo
            try {
                // Try to load logo from resources
                ClassPathResource logoResource = new ClassPathResource(
                        "static/images/cropped-AUCA-logo-wide-webblue-2-1-1.png");
                if (logoResource.exists()) {
                    Image logo = Image.getInstance(logoResource.getURL());
                    logo.scaleToFit(120, 60);

                    PdfPCell logoCell = new PdfPCell(logo);
                    logoCell.setBorder(Rectangle.NO_BORDER);
                    logoCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
                    logoCell.setHorizontalAlignment(Element.ALIGN_LEFT);
                    logoCell.setPadding(5);
                    headerTable.addCell(logoCell);
                } else {
                    // Fallback if logo not found
                    PdfPCell emptyLogoCell = new PdfPCell();
                    emptyLogoCell.setBorder(Rectangle.NO_BORDER);
                    headerTable.addCell(emptyLogoCell);
                }
            } catch (Exception e) {
                // Fallback if logo loading fails
                PdfPCell emptyLogoCell = new PdfPCell();
                emptyLogoCell.setBorder(Rectangle.NO_BORDER);
                headerTable.addCell(emptyLogoCell);
            }

            // Add university information and title
            PdfPCell infoCell = new PdfPCell();
            infoCell.setBorder(Rectangle.NO_BORDER);
            infoCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            infoCell.setHorizontalAlignment(Element.ALIGN_LEFT);
            infoCell.setPadding(5);

            // University name
            Font universityFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, new BaseColor(9, 73, 138));
            Paragraph universityName = new Paragraph("ADVENTIST UNIVERSITY OF CENTRAL AFRICA", universityFont);
            universityName.setAlignment(Element.ALIGN_LEFT);
            infoCell.addElement(universityName);

            // Subtitle
            Font subtitleFont = FontFactory.getFont(FontFactory.HELVETICA, 12, BaseColor.DARK_GRAY);
            Paragraph subtitle = new Paragraph("Human Resources Management System", subtitleFont);
            subtitle.setAlignment(Element.ALIGN_LEFT);
            subtitle.setSpacingBefore(5);
            infoCell.addElement(subtitle);

            // Report title
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, new BaseColor(9, 73, 138));
            Paragraph titleParagraph = new Paragraph(title, titleFont);
            titleParagraph.setAlignment(Element.ALIGN_LEFT);
            titleParagraph.setSpacingBefore(15);
            infoCell.addElement(titleParagraph);

            headerTable.addCell(infoCell);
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
            // Fallback to simple title if header creation fails
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, new BaseColor(9, 73, 138));
            Paragraph titleParagraph = new Paragraph(title, titleFont);
            titleParagraph.setAlignment(Element.ALIGN_CENTER);
            titleParagraph.setSpacingAfter(20);
            document.add(titleParagraph);
        }
    }

    // Helper method to add styled data cells
    private void addStyledDataCell(PdfPTable table, String text, Font font, BaseColor backgroundColor, int alignment) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBackgroundColor(backgroundColor);
        cell.setPadding(6);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setHorizontalAlignment(alignment);
        cell.setBorderWidth(0.5f);
        cell.setBorderColor(new BaseColor(220, 220, 220));
        table.addCell(cell);
    }

    // Helper method to add enhanced summary statistics
    private void addSummaryStatistics(Document document, List<User> users) throws DocumentException {
        document.add(new Paragraph("\n"));

        // Summary title
        Font summaryTitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, new BaseColor(9, 73, 138));
        Paragraph summaryTitle = new Paragraph("📊 SUMMARY STATISTICS", summaryTitleFont);
        summaryTitle.setSpacingAfter(15);
        document.add(summaryTitle);

        // Create summary table
        PdfPTable summaryTable = new PdfPTable(2);
        summaryTable.setWidthPercentage(100);
        summaryTable.setWidths(new float[] { 2f, 3f });
        summaryTable.setSpacingBefore(10);

        Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, BaseColor.BLACK);
        Font valueFont = FontFactory.getFont(FontFactory.HELVETICA, 11, BaseColor.DARK_GRAY);

        // Total employees
        addSummaryRow(summaryTable, "Total Employees:", String.valueOf(users.size()), labelFont, valueFont);

        // Count by position
        Map<String, Long> positionCounts = users.stream()
                .collect(Collectors.groupingBy(
                        w -> w.getWorkingPosition() != null ? w.getWorkingPosition() : "Unknown",
                        Collectors.counting()));

        addSummaryRow(summaryTable, "Positions Breakdown:", "", labelFont, valueFont);
        for (Map.Entry<String, Long> entry : positionCounts.entrySet()) {
            addSummaryRow(summaryTable, "  • " + entry.getKey(), String.valueOf(entry.getValue()), valueFont,
                    valueFont);
        }

        // Count by nationality
        Map<String, Long> nationalityCounts = users.stream()
                .collect(Collectors.groupingBy(
                        w -> w.getNationality() != null ? w.getNationality() : "Unknown",
                        Collectors.counting()));

        addSummaryRow(summaryTable, "Nationality Breakdown:", "", labelFont, valueFont);
        for (Map.Entry<String, Long> entry : nationalityCounts.entrySet()) {
            addSummaryRow(summaryTable, "  • " + entry.getKey(), String.valueOf(entry.getValue()), valueFont,
                    valueFont);
        }

        document.add(summaryTable);
    }

    // Helper method to add summary rows
    private void addSummaryRow(PdfPTable table, String label, String value, Font labelFont, Font valueFont) {
        PdfPCell labelCell = new PdfPCell(new Phrase(label, labelFont));
        labelCell.setBorder(Rectangle.NO_BORDER);
        labelCell.setPadding(4);
        labelCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        table.addCell(labelCell);

        PdfPCell valueCell = new PdfPCell(new Phrase(value, valueFont));
        valueCell.setBorder(Rectangle.NO_BORDER);
        valueCell.setPadding(4);
        valueCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        table.addCell(valueCell);
    }

    // Helper method to add report footer
    private void addReportFooter(Document document) throws DocumentException {
        document.add(new Paragraph("\n"));

        // Footer separator
        PdfPTable separatorTable = new PdfPTable(1);
        separatorTable.setWidthPercentage(100);
        PdfPCell separatorCell = new PdfPCell();
        separatorCell.setBackgroundColor(new BaseColor(9, 73, 138));
        separatorCell.setFixedHeight(1);
        separatorCell.setBorder(Rectangle.NO_BORDER);
        separatorTable.addCell(separatorCell);
        separatorTable.setSpacingAfter(10);
        document.add(separatorTable);

        // Footer information
        Font footerFont = FontFactory.getFont(FontFactory.HELVETICA, 9, BaseColor.GRAY);

        PdfPTable footerTable = new PdfPTable(2);
        footerTable.setWidthPercentage(100);
        footerTable.setWidths(new float[] { 1f, 1f });

        // Left footer
        PdfPCell leftFooter = new PdfPCell(new Phrase("© 2024 Adventist University of Central Africa", footerFont));
        leftFooter.setBorder(Rectangle.NO_BORDER);
        leftFooter.setHorizontalAlignment(Element.ALIGN_LEFT);
        leftFooter.setPadding(5);
        footerTable.addCell(leftFooter);

        // Right footer
        PdfPCell rightFooter = new PdfPCell(new Phrase("HR Management System - Confidential", footerFont));
        rightFooter.setBorder(Rectangle.NO_BORDER);
        rightFooter.setHorizontalAlignment(Element.ALIGN_RIGHT);
        rightFooter.setPadding(5);
        footerTable.addCell(rightFooter);

        document.add(footerTable);
    }
}