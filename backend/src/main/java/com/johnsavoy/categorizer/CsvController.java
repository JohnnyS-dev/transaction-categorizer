package com.johnsavoy.categorizer;

import com.johnsavoy.categorizer.model.CategoryResult;
import com.johnsavoy.categorizer.model.ParsedResponse;
import com.johnsavoy.categorizer.model.Transaction;
import com.johnsavoy.categorizer.model.TransactionType;
import com.opencsv.exceptions.CsvValidationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;

/**
 * REST controller — exposes two endpoints:
 *   POST /api/transactions/upload  — main CSV processing endpoint
 *   GET  /api/health               — liveness check for Postman / CI
 */
@RestController
@RequestMapping("/api")
public class CsvController {

    private final CsvParserService csvParserService;
    private final CategorizerService categorizerService;
    private final FlagService flagService;

    public CsvController(CsvParserService csvParserService,
                         CategorizerService categorizerService,
                         FlagService flagService) {
        this.csvParserService = csvParserService;
        this.categorizerService = categorizerService;
        this.flagService = flagService;
    }

    /**
     * Accepts a CSV file, runs it through parse → categorize → flag, and returns
     * the full ParsedResponse as JSON.
     *
     * HTTP 422 is returned when the CSV column structure cannot be detected.
     * HTTP 500 is returned for unexpected IO failures.
     */
    @PostMapping("/transactions/upload")
    public ResponseEntity<?> uploadCsv(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "No file provided. Please select a CSV file."));
        }

        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase().endsWith(".csv")) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Only CSV files are supported."));
        }

        List<Transaction> transactions;
        try {
            transactions = csvParserService.parse(file);
        } catch (IllegalArgumentException e) {
            // Column detection failure — return 422 with the human-readable message
            return ResponseEntity.unprocessableEntity()
                    .body(Map.of("error", e.getMessage()));
        } catch (CsvValidationException | IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to read the CSV file: " + e.getMessage()));
        }

        if (transactions.isEmpty()) {
            return ResponseEntity.unprocessableEntity()
                    .body(Map.of("error", "The CSV file contained no valid transactions."));
        }

        // Step 2: categorize
        categorizerService.categorize(transactions);

        // Step 3: flag unusual amounts
        flagService.flag(transactions);

        // Step 4: assemble response
        ParsedResponse response = buildResponse(transactions);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "ok"));
    }

    // ---------------------------------------------------------------------------------

    private ParsedResponse buildResponse(List<Transaction> transactions) {
        double totalIncome = transactions.stream()
                .filter(t -> t.getType() == TransactionType.INCOME)
                .mapToDouble(Transaction::getAmount)
                .sum();

        double totalExpenses = transactions.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE)
                .mapToDouble(Transaction::getAmount)
                .sum();

        int flaggedCount = (int) transactions.stream()
                .filter(Transaction::isFlagged)
                .count();

        List<CategoryResult> categoryResults = buildCategoryResults(transactions, totalIncome, totalExpenses);

        // Date range — pull min and max date strings from the transactions (lexicographic sort
        // works for ISO-format dates; for other formats it's still a best-effort display value)
        List<String> dates = transactions.stream()
                .map(Transaction::getDate)
                .filter(d -> d != null && !d.isBlank())
                .sorted()
                .collect(Collectors.toList());

        ParsedResponse response = new ParsedResponse();
        response.setTransactions(transactions);
        response.setCategoryResults(categoryResults);
        response.setTotalIncome(round(totalIncome));
        response.setTotalExpenses(round(totalExpenses));
        response.setNetCashFlow(round(totalIncome - totalExpenses));
        response.setFlaggedCount(flaggedCount);
        response.setDateRangeStart(dates.isEmpty() ? "" : dates.get(0));
        response.setDateRangeEnd(dates.isEmpty() ? "" : dates.get(dates.size() - 1));

        return response;
    }

    private List<CategoryResult> buildCategoryResults(List<Transaction> transactions,
                                                       double totalIncome,
                                                       double totalExpenses) {
        // Group by category, then summarise
        Map<String, List<Transaction>> byCategory = transactions.stream()
                .collect(Collectors.groupingBy(Transaction::getCategory));

        List<CategoryResult> results = new ArrayList<>();

        for (Map.Entry<String, List<Transaction>> entry : byCategory.entrySet()) {
            List<Transaction> group = entry.getValue();
            TransactionType type = group.get(0).getType();
            double total = group.stream().mapToDouble(Transaction::getAmount).sum();
            double typeTotal = type == TransactionType.INCOME ? totalIncome : totalExpenses;
            double percentage = typeTotal > 0 ? (total / typeTotal) * 100.0 : 0.0;

            CategoryResult cr = new CategoryResult(
                    entry.getKey(),
                    type,
                    round(total),
                    group.size(),
                    round(percentage)
            );
            results.add(cr);
        }

        // Sort by total descending within each type
        results.sort(Comparator.comparingDouble(CategoryResult::getTotal).reversed());
        return results;
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
