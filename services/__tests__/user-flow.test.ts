import { fetchMock } from 'jest-fetch-mock';
import { TestMaintainer } from './maintainer';
import { AuthMethod, OnboardingStatus, IncomeSourceType, Period, BudgetCategory } from '@/constants';

describe('User Flow and Time Management', () => {
  let maintainer: TestMaintainer;

  beforeEach(() => {
    maintainer = new TestMaintainer();
    // Set a fixed start time for tests
    maintainer.setNow(new Date('2024-01-01T12:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should complete the full onboarding flow and verify time-sensitive data', async () => {
    // 1. Create User
    const registerData = {
      email: 'user@example.com',
      password: 'Password123!',
      timezone: 'UTC',
    };
    const authResponse = await maintainer.createUser(registerData);
    expect(authResponse.user.email).toBe(registerData.email);
    expect(authResponse.user.onboardingStatus).toBe(OnboardingStatus.STARTED);

    // 2. Set Personal Info
    const personalInfo = {
      firstName: 'John',
      lastName: 'Doe',
      gender: 'Male',
      birthDate: '1990-01-01',
      country: 'USA',
      timezone: 'UTC',
    };
    const userAfterInfo = await maintainer.setPersonalInfo(personalInfo);
    expect(userAfterInfo.firstName).toBe('John');
    expect(userAfterInfo.onboardingStatus).toBe(OnboardingStatus.INCOME);

    // 3. Set Income (Time Sensitive)
    const nextPaymentDate = new Date('2024-01-15T09:00:00Z').toISOString();
    const incomeData = {
      amount: 5000,
      source: IncomeSourceType.SALARY,
      frequency: Period.MONTHLY,
      nextPaymentDate: nextPaymentDate,
    };
    const incomeResponse = await maintainer.setIncome(incomeData);
    expect(incomeResponse.nextPaymentDate).toBe(nextPaymentDate);
    
    const incomeCreatedAt = new Date(incomeResponse.createdAt);
    expect(incomeCreatedAt.toISOString()).toBe(maintainer.getNow());

    // 4. Create Budget
    const budgetData = {
      name: 'Groceries',
      category: BudgetCategory.FOOD,
      period: Period.MONTHLY,
      limitAmount: 500,
    };
    const budgetResponse = await maintainer.createBudget(budgetData);
    expect(budgetResponse.name).toBe('Groceries');
    expect(budgetResponse.month).toBe(1); // January
    expect(budgetResponse.year).toBe(2024);

    // 5. Advance Time and verify
    // Move to next month
    maintainer.setNow(new Date('2024-02-01T12:00:00Z'));
    
    const nextMonthBudgetData = {
      name: 'Groceries',
      category: BudgetCategory.FOOD,
      period: Period.MONTHLY,
      limitAmount: 500,
    };
    const nextMonthBudget = await maintainer.createBudget(nextMonthBudgetData);
    expect(nextMonthBudget.month).toBe(2); // February
    expect(nextMonthBudget.year).toBe(2024);
    
    // Check if "now" is correct
    expect(new Date(nextMonthBudget.createdAt).getMonth()).toBe(1); // 0-indexed month for Feb is 1
  });
});
