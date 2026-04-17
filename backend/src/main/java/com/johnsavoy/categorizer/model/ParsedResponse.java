package com.johnsavoy.categorizer.model;

import java.util.List;

public class ParsedResponse {

    private List<Transaction> transactions;
    private List<CategoryResult> categoryResults;
    private double totalIncome;
    private double totalExpenses;
    private double netCashFlow;
    private int flaggedCount;
    private String dateRangeStart;
    private String dateRangeEnd;

    public ParsedResponse() {}

    public List<Transaction> getTransactions() { return transactions; }
    public void setTransactions(List<Transaction> transactions) { this.transactions = transactions; }

    public List<CategoryResult> getCategoryResults() { return categoryResults; }
    public void setCategoryResults(List<CategoryResult> categoryResults) { this.categoryResults = categoryResults; }

    public double getTotalIncome() { return totalIncome; }
    public void setTotalIncome(double totalIncome) { this.totalIncome = totalIncome; }

    public double getTotalExpenses() { return totalExpenses; }
    public void setTotalExpenses(double totalExpenses) { this.totalExpenses = totalExpenses; }

    public double getNetCashFlow() { return netCashFlow; }
    public void setNetCashFlow(double netCashFlow) { this.netCashFlow = netCashFlow; }

    public int getFlaggedCount() { return flaggedCount; }
    public void setFlaggedCount(int flaggedCount) { this.flaggedCount = flaggedCount; }

    public String getDateRangeStart() { return dateRangeStart; }
    public void setDateRangeStart(String dateRangeStart) { this.dateRangeStart = dateRangeStart; }

    public String getDateRangeEnd() { return dateRangeEnd; }
    public void setDateRangeEnd(String dateRangeEnd) { this.dateRangeEnd = dateRangeEnd; }
}
