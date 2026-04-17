package com.johnsavoy.categorizer;

import com.johnsavoy.categorizer.model.Transaction;
import com.johnsavoy.categorizer.model.TransactionType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class CategorizerServiceTest {

    private CategorizerService service;

    @BeforeEach
    void setUp() {
        service = new CategorizerService();
    }

    @Test
    void foodKeywordMatchesCorrectly() {
        Transaction t = expense("MCDONALD'S #1234");
        service.categorize(List.of(t));
        assertEquals("Food & Dining", t.getCategory());
    }

    @Test
    void groceryKeywordMatchesCorrectly() {
        Transaction t = expense("WHOLE FOODS MARKET");
        service.categorize(List.of(t));
        assertEquals("Groceries", t.getCategory());
    }

    @Test
    void netflixMatchesEntertainment() {
        Transaction t = expense("NETFLIX.COM");
        service.categorize(List.of(t));
        assertEquals("Entertainment", t.getCategory());
    }

    @Test
    void unknownExpenseFallsBackToOther() {
        Transaction t = expense("UNKNOWN VENDOR XYZ");
        service.categorize(List.of(t));
        assertEquals("Other Expenses", t.getCategory());
    }

    @Test
    void unknownIncomeFallsBackToOther() {
        Transaction t = income("MISC PAYMENT");
        service.categorize(List.of(t));
        assertEquals("Other Income", t.getCategory());
    }

    @Test
    void directDepositMatchesPaycheck() {
        Transaction t = income("DIRECT DEPOSIT - EMPLOYER PAYROLL");
        service.categorize(List.of(t));
        assertEquals("Paycheck / Direct Deposit", t.getCategory());
    }

    @Test
    void rawCsvCategoryTakesPriorityOverKeyword() {
        // Description would match Food & Dining, but raw category should win
        Transaction t = expense("MCDONALD'S #1234");
        t.setRawCategory("Entertainment");
        service.categorize(List.of(t));
        assertEquals("Entertainment", t.getCategory());
    }

    @Test
    void rawCsvCategoryIsMappedToInternalName() {
        Transaction t = expense("SOME RESTAURANT");
        t.setRawCategory("Food & Dining");
        service.categorize(List.of(t));
        assertEquals("Food & Dining", t.getCategory());
    }

    // --- Helpers ---

    private Transaction expense(String description) {
        Transaction t = new Transaction();
        t.setId(UUID.randomUUID().toString());
        t.setDate("2024-01-15");
        t.setDescription(description);
        t.setAmount(25.00);
        t.setType(TransactionType.EXPENSE);
        return t;
    }

    private Transaction income(String description) {
        Transaction t = new Transaction();
        t.setId(UUID.randomUUID().toString());
        t.setDate("2024-01-15");
        t.setDescription(description);
        t.setAmount(1000.00);
        t.setType(TransactionType.INCOME);
        return t;
    }
}
