package com.johnsavoy.categorizer;

import com.johnsavoy.categorizer.model.Transaction;
import com.johnsavoy.categorizer.model.TransactionType;
import com.opencsv.CSVReader;
import com.opencsv.exceptions.CsvValidationException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

/**
 * Reads a CSV file from any major bank and converts rows into Transaction objects.
 *
 * Banks name their columns differently (e.g. "Posted Date" vs "Trans Date" vs "Date"),
 * so this service detects which column is which by matching against known name patterns
 * rather than relying on fixed column positions.
 *
 * Two amount layouts are handled:
 *   1. Single amount column — positive = income, negative = expense
 *   2. Separate Debit / Credit columns — credit = income, debit = expense
 */
@Service
public class CsvParserService {

    // --- Column detection keyword lists (all lowercase for case-insensitive matching) ---

    private static final List<String> DATE_KEYWORDS =
            List.of("date", "transaction date", "posted date", "trans date", "posting date");

    private static final List<String> DESCRIPTION_KEYWORDS =
            List.of("description", "memo", "payee", "merchant", "name", "transaction");

    private static final List<String> AMOUNT_KEYWORDS =
            List.of("amount", "transaction amount", "value");

    private static final List<String> DEBIT_KEYWORDS =
            List.of("debit", "withdrawal", "debit amount");

    private static final List<String> CREDIT_KEYWORDS =
            List.of("credit", "deposit", "credit amount");

    private static final List<String> CATEGORY_KEYWORDS =
            List.of("category", "type", "transaction type");

    // ---------------------------------------------------------------------------------

    /**
     * Entry point — parses the uploaded CSV file into a list of Transaction objects.
     * Throws IllegalArgumentException with a human-readable message if column detection fails,
     * which the controller converts to HTTP 422.
     */
    public List<Transaction> parse(MultipartFile file) throws IOException, CsvValidationException {
        List<String[]> rows = readAllRows(file);

        if (rows.isEmpty()) {
            throw new IllegalArgumentException("The uploaded CSV file is empty.");
        }

        String[] headers = rows.get(0);
        ColumnMap cols = detectColumns(headers);

        List<Transaction> transactions = new ArrayList<>();
        List<String> dates = new ArrayList<>();

        for (int i = 1; i < rows.size(); i++) {
            String[] row = rows.get(i);

            // Skip blank rows
            if (isBlankRow(row)) continue;

            Transaction t = parseRow(row, cols, headers.length);
            if (t != null) {
                transactions.add(t);
                if (t.getDate() != null && !t.getDate().isBlank()) {
                    dates.add(t.getDate());
                }
            }
        }

        return transactions;
    }

    // ---------------------------------------------------------------------------------
    // Private helpers
    // ---------------------------------------------------------------------------------

    private List<String[]> readAllRows(MultipartFile file) throws IOException, CsvValidationException {
        List<String[]> rows = new ArrayList<>();
        try (CSVReader reader = new CSVReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String[] row;
            while ((row = reader.readNext()) != null) {
                rows.add(row);
            }
        }
        return rows;
    }

    /**
     * Matches header column names against known patterns and records the index of each
     * required field. Throws if date, description, or amount information cannot be found.
     */
    private ColumnMap detectColumns(String[] headers) {
        ColumnMap cols = new ColumnMap();

        for (int i = 0; i < headers.length; i++) {
            String h = headers[i].trim().toLowerCase();

            if (cols.dateIndex == -1 && matchesAny(h, DATE_KEYWORDS)) {
                cols.dateIndex = i;
            } else if (cols.descriptionIndex == -1 && matchesAny(h, DESCRIPTION_KEYWORDS)) {
                cols.descriptionIndex = i;
            } else if (cols.amountIndex == -1 && matchesAny(h, AMOUNT_KEYWORDS)) {
                cols.amountIndex = i;
            } else if (cols.debitIndex == -1 && matchesAny(h, DEBIT_KEYWORDS)) {
                cols.debitIndex = i;
            } else if (cols.creditIndex == -1 && matchesAny(h, CREDIT_KEYWORDS)) {
                cols.creditIndex = i;
            } else if (cols.categoryIndex == -1 && matchesAny(h, CATEGORY_KEYWORDS)) {
                cols.categoryIndex = i;
            }
        }

        // Validate: must have date and description
        if (cols.dateIndex == -1) {
            throw new IllegalArgumentException(
                    "Could not detect a date column. Expected a header like: " +
                    "Date, Transaction Date, Posted Date, Trans Date. " +
                    "Found headers: " + Arrays.toString(headers));
        }
        if (cols.descriptionIndex == -1) {
            throw new IllegalArgumentException(
                    "Could not detect a description column. Expected a header like: " +
                    "Description, Memo, Payee, Merchant, Name. " +
                    "Found headers: " + Arrays.toString(headers));
        }

        // Validate: must have either a single amount column OR separate debit/credit columns
        boolean hasSingleAmount = cols.amountIndex != -1;
        boolean hasSplitAmount = cols.debitIndex != -1 || cols.creditIndex != -1;

        if (!hasSingleAmount && !hasSplitAmount) {
            throw new IllegalArgumentException(
                    "Could not detect an amount column. Expected a header like: " +
                    "Amount, Transaction Amount, Value, Debit, Credit. " +
                    "Found headers: " + Arrays.toString(headers));
        }

        return cols;
    }

    /**
     * Converts one CSV row into a Transaction.
     * Returns null if the row cannot be parsed (e.g. a subtotal row with no description).
     */
    private Transaction parseRow(String[] row, ColumnMap cols, int headerCount) {
        // Guard against rows shorter than the header (malformed CSV)
        if (row.length <= cols.descriptionIndex) return null;

        String date = safeGet(row, cols.dateIndex);
        String description = safeGet(row, cols.descriptionIndex);
        String rawCategory = safeGet(row, cols.categoryIndex);

        if (description == null || description.isBlank()) return null;

        double amount;
        TransactionType type;

        if (cols.amountIndex != -1) {
            // Single amount column — sign determines type
            String raw = safeGet(row, cols.amountIndex);
            if (raw == null || raw.isBlank()) return null;
            double parsed = parseAmount(raw);
            if (parsed >= 0) {
                amount = parsed;
                type = TransactionType.INCOME;
            } else {
                amount = Math.abs(parsed);
                type = TransactionType.EXPENSE;
            }
        } else {
            // Separate debit / credit columns
            String debitRaw = safeGet(row, cols.debitIndex);
            String creditRaw = safeGet(row, cols.creditIndex);

            double debit = parseAmount(debitRaw);
            double credit = parseAmount(creditRaw);

            if (credit > 0) {
                amount = credit;
                type = TransactionType.INCOME;
            } else if (debit > 0) {
                amount = debit;
                type = TransactionType.EXPENSE;
            } else {
                // Both zero or blank — skip this row
                return null;
            }
        }

        Transaction t = new Transaction();
        t.setId(UUID.randomUUID().toString());
        t.setDate(date != null ? date.trim() : "");
        t.setDescription(description.trim());
        t.setAmount(amount);
        t.setType(type);
        t.setRawCategory(rawCategory);
        t.setFlagged(false); // FlagService sets this later
        // category is set by CategorizerService

        return t;
    }

    /**
     * Strips currency symbols, commas, and parentheses (some banks use "(amount)" for negatives),
     * then parses to double. Returns 0.0 if the string is blank or unparseable.
     */
    private double parseAmount(String raw) {
        if (raw == null || raw.isBlank()) return 0.0;

        String cleaned = raw.trim()
                .replace("$", "")
                .replace(",", "")
                .replace(" ", "");

        // Parentheses notation: (50.00) means -50.00
        boolean negative = cleaned.startsWith("(") && cleaned.endsWith(")");
        if (negative) {
            cleaned = "-" + cleaned.substring(1, cleaned.length() - 1);
        }

        try {
            return Double.parseDouble(cleaned);
        } catch (NumberFormatException e) {
            return 0.0;
        }
    }

    private boolean matchesAny(String value, List<String> keywords) {
        for (String keyword : keywords) {
            if (value.equals(keyword) || value.contains(keyword)) return true;
        }
        return false;
    }

    private String safeGet(String[] row, int index) {
        if (index < 0 || index >= row.length) return null;
        String val = row[index].trim();
        return val.isEmpty() ? null : val;
    }

    private boolean isBlankRow(String[] row) {
        for (String cell : row) {
            if (cell != null && !cell.trim().isEmpty()) return false;
        }
        return true;
    }

    // ---------------------------------------------------------------------------------
    // Inner class — holds detected column indices (-1 means not found)
    // ---------------------------------------------------------------------------------

    static class ColumnMap {
        int dateIndex = -1;
        int descriptionIndex = -1;
        int amountIndex = -1;
        int debitIndex = -1;
        int creditIndex = -1;
        int categoryIndex = -1;
    }
}
