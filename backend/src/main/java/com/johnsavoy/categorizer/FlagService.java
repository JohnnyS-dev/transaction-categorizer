package com.johnsavoy.categorizer;

import com.johnsavoy.categorizer.model.Transaction;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Flags transactions whose amount is unusually large relative to other transactions
 * in the same category.
 *
 * A transaction is flagged when: amount > (category mean * UNUSUAL_MULTIPLIER)
 *
 * The minimum sample size guard prevents a single large transaction from being flagged
 * just because it pushed the average up — you need at least MIN_SAMPLE_SIZE transactions
 * in a category before flagging applies.
 */
@Service
public class FlagService {

    // Adjust these constants to tune flagging sensitivity.
    // 2.0 = a transaction must be more than twice the category average to be flagged.
    private static final double UNUSUAL_MULTIPLIER = 2.0;

    // Categories with fewer than this many transactions are skipped — sample too small.
    private static final int MIN_SAMPLE_SIZE = 3;

    /**
     * Sets the flagged field on any transaction that exceeds the unusual threshold.
     * Mutates the transaction list in place.
     */
    public void flag(List<Transaction> transactions) {
        // Group transactions by category, then compute mean per group
        Map<String, List<Transaction>> byCategory = transactions.stream()
                .collect(Collectors.groupingBy(Transaction::getCategory));

        for (Map.Entry<String, List<Transaction>> entry : byCategory.entrySet()) {
            List<Transaction> group = entry.getValue();

            if (group.size() < MIN_SAMPLE_SIZE) {
                // Not enough data points — skip flagging for this category
                continue;
            }

            double mean = group.stream()
                    .mapToDouble(Transaction::getAmount)
                    .average()
                    .orElse(0.0);

            double threshold = mean * UNUSUAL_MULTIPLIER;

            for (Transaction t : group) {
                if (t.getAmount() > threshold) {
                    t.setFlagged(true);
                }
            }
        }
    }
}
