package com.johnsavoy.categorizer;

import com.johnsavoy.categorizer.model.Transaction;
import com.johnsavoy.categorizer.model.TransactionType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class FlagServiceTest {

    private FlagService service;

    @BeforeEach
    void setUp() {
        service = new FlagService();
    }

    @Test
    void transactionOverTwiceMeanIsFlagged() {
        // Mean = (10 + 10 + 10 + 100) / 4 = 32.5. Threshold = 65. Amount 100 > 65 → flagged.
        List<Transaction> transactions = List.of(
            expense("STARBUCKS", "Food & Dining", 10.00),
            expense("CHIPOTLE", "Food & Dining", 10.00),
            expense("PANERA", "Food & Dining", 10.00),
            expense("FANCY DINNER", "Food & Dining", 100.00)
        );
        service.flag(transactions);
        assertTrue(transactions.get(3).isFlagged());
    }

    @Test
    void normalTransactionsAreNotFlagged() {
        List<Transaction> transactions = List.of(
            expense("STARBUCKS", "Food & Dining", 10.00),
            expense("CHIPOTLE", "Food & Dining", 12.00),
            expense("PANERA", "Food & Dining", 11.00)
        );
        service.flag(transactions);
        transactions.forEach(t -> assertFalse(t.isFlagged()));
    }

    @Test
    void categoryWithFewerThanThreeTransactionsIsNotFlagged() {
        // Only 2 transactions — below MIN_SAMPLE_SIZE, so no flagging even if amount is huge
        List<Transaction> transactions = List.of(
            expense("STARBUCKS", "Food & Dining", 5.00),
            expense("GIANT MEAL", "Food & Dining", 999.00)
        );
        service.flag(transactions);
        assertFalse(transactions.get(1).isFlagged());
    }

    // --- Helpers ---

    private Transaction expense(String description, String category, double amount) {
        Transaction t = new Transaction();
        t.setId(UUID.randomUUID().toString());
        t.setDate("2024-01-15");
        t.setDescription(description);
        t.setAmount(amount);
        t.setType(TransactionType.EXPENSE);
        t.setCategory(category);
        return t;
    }
}
