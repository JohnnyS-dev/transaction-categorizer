package com.johnsavoy.categorizer.model;

public class CategoryResult {

    private String category;
    private TransactionType type;
    private double total;
    private int count;
    private double percentage; // of total income or total expenses for this type

    public CategoryResult() {}

    public CategoryResult(String category, TransactionType type, double total, int count, double percentage) {
        this.category = category;
        this.type = type;
        this.total = total;
        this.count = count;
        this.percentage = percentage;
    }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public TransactionType getType() { return type; }
    public void setType(TransactionType type) { this.type = type; }

    public double getTotal() { return total; }
    public void setTotal(double total) { this.total = total; }

    public int getCount() { return count; }
    public void setCount(int count) { this.count = count; }

    public double getPercentage() { return percentage; }
    public void setPercentage(double percentage) { this.percentage = percentage; }
}
