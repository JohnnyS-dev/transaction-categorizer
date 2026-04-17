package com.johnsavoy.categorizer;

import com.johnsavoy.categorizer.model.Transaction;
import com.johnsavoy.categorizer.model.TransactionType;
import org.springframework.stereotype.Service;

import java.util.AbstractMap;
import java.util.List;
import java.util.Map;

/**
 * Assigns a category string to each transaction.
 *
 * Priority order:
 *   1. If the CSV row already had a non-empty category column — use it (mapped to an
 *      internal name when possible so the frontend gets consistent values).
 *   2. Keyword match against the transaction description (case-insensitive partial match).
 *   3. Fallback to "Other Expenses" or "Other Income" based on TransactionType.
 */
@Service
public class CategorizerService {

    // --- Expense category keyword list (ordered — first match wins) ---
    // Groceries must come before Food & Dining because "whole foods" contains "food".
    // More specific merchant names are listed before generic terms for the same reason.
    private static final List<Map.Entry<String, List<String>>> EXPENSE_KEYWORDS = List.of(
        entry("Groceries", List.of(
            "walmart", "kroger", "publix", "aldi", "whole foods", "trader joe",
            "costco", "sam's club", "grocery", "supermarket", "safeway",
            "wegmans", "meijer", "sprouts"
        )),
        entry("Food & Dining", List.of(
            "mcdonald", "starbucks", "chipotle", "restaurant", "cafe", "pizza",
            "burger", "sushi", "doordash", "ubereats", "grubhub", "food", "dining",
            "eat", "wendy", "taco bell", "chick-fil", "subway", "panera", "dunkin"
        )),
        entry("Transportation", List.of(
            "uber", "lyft", "shell", "bp", "chevron", "exxon", "parking",
            "transit", "bus", "metro", "toll", "fuel", "mobil", "citgo", "sunoco", "gas"
        )),
        entry("Shopping", List.of(
            "amazon", "target", "best buy", "apple", "nike", "zara", "ebay", "etsy",
            "shop", "store", "retail", "macy", "nordstrom", "gap", "h&m", "ikea"
        )),
        entry("Entertainment", List.of(
            "netflix", "spotify", "hulu", "disney", "xbox", "playstation", "steam",
            "cinema", "theater", "concert", "ticket", "twitch", "youtube", "prime video"
        )),
        entry("Utilities", List.of(
            "electric", "water", "internet", "at&t", "verizon",
            "t-mobile", "comcast", "xfinity", "utility", "duke energy", "pge", "pseg",
            "gas bill", "phone bill"
        )),
        entry("Healthcare", List.of(
            "pharmacy", "cvs", "walgreens", "doctor", "dental", "hospital", "clinic",
            "health", "medical", "insurance", "optum", "cigna", "aetna", "rite aid"
        )),
        entry("Subscriptions", List.of(
            "subscription", "monthly", "annual", "membership", "premium"
        )),
        entry("Travel", List.of(
            "airline", "hotel", "airbnb", "expedia", "booking", "flight", "marriott",
            "hilton", "delta", "united", "southwest", "american airlines", "hyatt"
        )),
        entry("Investments", List.of(
            "fidelity", "vanguard", "schwab", "robinhood", "etrade", "td ameritrade",
            "merrill", "wealthfront", "betterment", "acorns", "stash", "coinbase",
            "binance", "crypto", "bitcoin", "ethereum", "brokerage", "investment",
            "stock", "etf", "mutual fund", "roth ira", "401k", "ira contribution"
        ))
    );

    // --- Income category keyword list (ordered — first match wins) ---
    private static final List<Map.Entry<String, List<String>>> INCOME_KEYWORDS = List.of(
        entry("Paycheck / Direct Deposit", List.of(
            "payroll", "direct deposit", "salary", "employer", "adp", "paychex",
            "gusto", "workday", "wages"
        )),
        entry("Freelance / Contract", List.of(
            "invoice", "contract", "freelance", "consulting", "payment received",
            "upwork", "fiverr", "stripe"
        )),
        entry("Transfer In", List.of(
            "transfer from", "zelle", "venmo", "cashapp", "paypal", "wire", "ach"
        )),
        entry("Refund", List.of(
            "refund", "return", "credit", "reversal", "chargeback", "reimbursement"
        ))
    );

    // Raw CSV category values that map to known internal names (lowercase -> internal name)
    // Banks often export their own category labels; this normalises common ones.
    private static final Map<String, String> RAW_CATEGORY_MAP = Map.ofEntries(
        Map.entry("food & dining", "Food & Dining"),
        Map.entry("dining", "Food & Dining"),
        Map.entry("restaurants", "Food & Dining"),
        Map.entry("groceries", "Groceries"),
        Map.entry("supermarkets", "Groceries"),
        Map.entry("gas & fuel", "Transportation"),
        Map.entry("transportation", "Transportation"),
        Map.entry("auto & transport", "Transportation"),
        Map.entry("shopping", "Shopping"),
        Map.entry("entertainment", "Entertainment"),
        Map.entry("bills & utilities", "Utilities"),
        Map.entry("utilities", "Utilities"),
        Map.entry("health & fitness", "Healthcare"),
        Map.entry("healthcare", "Healthcare"),
        Map.entry("travel", "Travel"),
        Map.entry("income", "Paycheck / Direct Deposit"),
        Map.entry("paycheck", "Paycheck / Direct Deposit"),
        Map.entry("direct deposit", "Paycheck / Direct Deposit"),
        Map.entry("transfer", "Transfer In"),
        Map.entry("refund", "Refund")
    );

    /**
     * Assigns a category to every transaction in the list, mutating each transaction in place.
     */
    public void categorize(List<Transaction> transactions) {
        for (Transaction t : transactions) {
            t.setCategory(resolveCategory(t));
        }
    }

    private String resolveCategory(Transaction t) {
        // Priority 1: use the raw CSV category if it was present and recognisable
        if (t.getRawCategory() != null && !t.getRawCategory().isBlank()) {
            String mapped = RAW_CATEGORY_MAP.get(t.getRawCategory().trim().toLowerCase());
            if (mapped != null) return mapped;
            // Unrecognised CSV category — still use it as-is rather than overriding
            return t.getRawCategory().trim();
        }

        // Priority 2: keyword match against description (list preserves declaration order)
        String desc = t.getDescription().toLowerCase();
        List<Map.Entry<String, List<String>>> keywordList =
                t.getType() == TransactionType.EXPENSE ? EXPENSE_KEYWORDS : INCOME_KEYWORDS;

        for (Map.Entry<String, List<String>> entry : keywordList) {
            for (String keyword : entry.getValue()) {
                if (desc.contains(keyword)) {
                    return entry.getKey();
                }
            }
        }

        // Priority 3: fallback
        return t.getType() == TransactionType.EXPENSE ? "Other Expenses" : "Other Income";
    }

    private static Map.Entry<String, List<String>> entry(String key, List<String> value) {
        return new AbstractMap.SimpleImmutableEntry<>(key, value);
    }
}
