package com.johnsavoy.categorizer.model;

public class Transaction {

    private String id;
    private String date;
    private String description;
    private double amount;        // always positive — sign is captured by type
    private TransactionType type; // INCOME or EXPENSE
    private String category;      // assigned by CategorizerService
    private boolean flagged;      // set by FlagService if amount is unusual
    private String rawCategory;   // original CSV category column value, if present

    public Transaction() {}

    public Transaction(String id, String date, String description, double amount,
                       TransactionType type, String category, boolean flagged, String rawCategory) {
        this.id = id;
        this.date = date;
        this.description = description;
        this.amount = amount;
        this.type = type;
        this.category = category;
        this.flagged = flagged;
        this.rawCategory = rawCategory;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }

    public TransactionType getType() { return type; }
    public void setType(TransactionType type) { this.type = type; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public boolean isFlagged() { return flagged; }
    public void setFlagged(boolean flagged) { this.flagged = flagged; }

    public String getRawCategory() { return rawCategory; }
    public void setRawCategory(String rawCategory) { this.rawCategory = rawCategory; }
}
