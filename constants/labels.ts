import {
  Period,
  DebtType,
  IncomeSourceType,
  BudgetCategory,
  OnboardingStatus,
  Status,
  TransactionDirection,
  TransactionType,
  TransactionStatus,
  BankAccountType,
  ExpenseCategory,
} from './enums';

export const PeriodLabels: Record<Period, string> = {
  [Period.WEEKLY]: 'Weekly',
  [Period.BI_WEEKLY]: 'Bi-Weekly',
  [Period.MONTHLY]: 'Monthly',
  [Period.QUARTERLY]: 'Quarterly',
  [Period.YEARLY]: 'Yearly',
};

export const DebtTypeLabels: Record<DebtType, string> = {
  [DebtType.CREDIT_CARD]: 'Credit Card',
  [DebtType.PERSONAL_LOAN]: 'Personal Loan',
  [DebtType.MORTGAGE]: 'Mortgage',
  [DebtType.CAR_LOAN]: 'Car Loan',
  [DebtType.STUDENT_LOAN]: 'Student Loan',
  [DebtType.LINE_OF_CREDIT]: 'Line of Credit',
  [DebtType.MEDICAL]: 'Medical',
  [DebtType.OTHER]: 'Other',
};

export const IncomeSourceTypeLabels: Record<IncomeSourceType, string> = {
  [IncomeSourceType.SALARY]: 'Salary',
  [IncomeSourceType.INVESTMENT]: 'Investment',
  [IncomeSourceType.BUSINESS]: 'Business',
  [IncomeSourceType.FREELANCE]: 'Freelance',
  [IncomeSourceType.GIFT]: 'Gift',
  [IncomeSourceType.OTHER]: 'Other',
};

export const BudgetCategoryLabels: Record<BudgetCategory, string> = {
  [BudgetCategory.HOUSING]: 'Housing',
  [BudgetCategory.TRANSPORT]: 'Transport',
  [BudgetCategory.FOOD]: 'Food',
  [BudgetCategory.LIFESTYLE]: 'Lifestyle',
  [BudgetCategory.HEALTH]: 'Health',
  [BudgetCategory.FINANCE]: 'Finance',
  [BudgetCategory.OTHER]: 'Other',
};

export const OnboardingStatusLabels: Record<OnboardingStatus, string> = {
  [OnboardingStatus.STARTED]: 'Started',
  [OnboardingStatus.PERSONAL_DATA]: 'Personal Data',
  [OnboardingStatus.ACCOUNT]: 'Account',
  [OnboardingStatus.INCOME]: 'Income',
  [OnboardingStatus.BUDGET]: 'Budget',
  [OnboardingStatus.COMPLETED]: 'Completed',
};

export const DebtStatusLabels: Record<Status, string> = {
  [Status.ACTIVE]: 'Active',
  [Status.INACTIVE]: 'Inactive',
  [Status.CLOSED]: 'Closed',
  [Status.PENDING]: 'Pending',
  [Status.CANCELLED]: 'Cancelled',
  [Status.EXPIRED]: 'Expired',
};

export const TransactionDirectionLabels: Record<TransactionDirection, string> = {
  [TransactionDirection.INFLOW]: 'Inflow',
  [TransactionDirection.OUTFLOW]: 'Outflow',
};

export const TransactionTypeLabels: Record<TransactionType, string> = {
  [TransactionType.DEFAULT]: 'Default',
  [TransactionType.SAVINGS]: 'Savings',
  [TransactionType.DEBT]: 'Debt',
  [TransactionType.INCOME]: 'Income',
};

export const TransactionStatusLabels: Record<TransactionStatus, string> = {
  [TransactionStatus.PENDING]: 'Pending',
  [TransactionStatus.COMPLETED]: 'Completed',
  [TransactionStatus.CANCELLED]: 'Cancelled',
};

export const BankAccountTypeLabels: Record<BankAccountType, string> = {
  [BankAccountType.CHECKING]: 'Checking',
  [BankAccountType.SAVINGS]: 'Savings',
  [BankAccountType.CREDIT_CARD]: 'Credit Card',
  [BankAccountType.OTHER]: 'Other',
};

export const ExpenseCategoryLabels: Record<ExpenseCategory, string> = {
  [ExpenseCategory.RENT]: 'Rent',
  [ExpenseCategory.MORTGAGE]: 'Mortgage',
  [ExpenseCategory.UTILITIES]: 'Utilities',
  [ExpenseCategory.GAS]: 'Gas',
  [ExpenseCategory.PUBLIC_TRANSIT]: 'Public Transit',
  [ExpenseCategory.CAR_PAYMENT]: 'Car Payment',
  [ExpenseCategory.PARKING]: 'Parking',
  [ExpenseCategory.GROCERIES]: 'Groceries',
  [ExpenseCategory.DINING_OUT]: 'Dining Out',
  [ExpenseCategory.COFFEE]: 'Coffee',
  [ExpenseCategory.ENTERTAINMENT]: 'Entertainment',
  [ExpenseCategory.SHOPPING]: 'Shopping',
  [ExpenseCategory.SUBSCRIPTIONS]: 'Subscriptions',
  [ExpenseCategory.TRAVEL]: 'Travel',
  [ExpenseCategory.GIFTS]: 'Gifts',
  [ExpenseCategory.PHARMACY]: 'Pharmacy',
  [ExpenseCategory.GYM]: 'Gym',
  [ExpenseCategory.DOCTOR]: 'Doctor',
  [ExpenseCategory.LOAN_PAYMENT]: 'Loan Payment',
  [ExpenseCategory.INSURANCE]: 'Insurance',
  [ExpenseCategory.TAXES]: 'Taxes',
  [ExpenseCategory.EDUCATION]: 'Education',
  [ExpenseCategory.OTHER]: 'Other',
};
