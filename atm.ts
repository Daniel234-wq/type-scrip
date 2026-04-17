export {};

type TransactionType = 'DEPÓSITO' | 'RETIRO' | 'CONSULTA';

interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  date: string;
  resultingBalance: number;
}

interface BankAccount {
  holderName: string;
  currentBalance: number;
  transactions: Transaction[];
}

const formatMoney = (value: number): string => {
  return value.toLocaleString('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  });
};

const createAccount = (holderName: string, initialBalance = 0): BankAccount => ({
  holderName,
  currentBalance: initialBalance,
  transactions: [],
});

const getNextTransactionId = (account: BankAccount): number => {
  return account.transactions.length + 1;
};

const consultBalance = (account: BankAccount): string => {
  return `Saldo actual de ${account.holderName}: ${formatMoney(account.currentBalance)}`;
};

const deposit = (account: BankAccount, amount: number): string => {
  if (amount <= 0) {
    return 'Error: el monto debe ser mayor a cero.';
  }

  account.currentBalance += amount;

  const transaction: Transaction = {
    id: getNextTransactionId(account),
    type: 'DEPÓSITO',
    amount,
    date: new Date().toISOString(),
    resultingBalance: account.currentBalance,
  };

  account.transactions = [...account.transactions, transaction];

  return `Depósito exitoso: ${formatMoney(amount)}. Nuevo saldo: ${formatMoney(account.currentBalance)}`;
};

const withdraw = (account: BankAccount, amount: number): string => {
  if (amount <= 0) {
    return 'Error: el monto debe ser mayor a cero.';
  }

  if (amount > account.currentBalance) {
    return 'Error: fondos insuficientes para realizar el retiro.';
  }

  account.currentBalance -= amount;

  const transaction: Transaction = {
    id: getNextTransactionId(account),
    type: 'RETIRO',
    amount,
    date: new Date().toISOString(),
    resultingBalance: account.currentBalance,
  };

  account.transactions = [...account.transactions, transaction];

  return `Retiro exitoso: ${formatMoney(amount)}. Saldo restante: ${formatMoney(account.currentBalance)}`;
};

const getAccountStatement = (account: BankAccount): string => {
  const lines = account.transactions.map((transaction) => {
    return `${transaction.id}. ${transaction.type} | ${transaction.date} | Monto: ${formatMoney(transaction.amount)} | Saldo luego de operación: ${formatMoney(transaction.resultingBalance)}`;
  });

  const totals = account.transactions.reduce(
    (acc, transaction) => {
      if (transaction.type === 'DEPÓSITO') {
        acc.totalDeposited += transaction.amount;
      }
      if (transaction.type === 'RETIRO') {
        acc.totalWithdrawn += transaction.amount;
      }
      return acc;
    },
    { totalDeposited: 0, totalWithdrawn: 0 }
  );

  return [
    `Resumen de cuenta para ${account.holderName}:`,
    `Saldo actual: ${formatMoney(account.currentBalance)}`,
    'Transacciones:',
    ...lines,
    `Total depositado: ${formatMoney(totals.totalDeposited)}`,
    `Total retirado: ${formatMoney(totals.totalWithdrawn)}`,
  ].join('\n');
};

// Ejemplo de uso
const cuenta = createAccount('María Pérez', 500);

console.log(deposit(cuenta, 200));
console.log(withdraw(cuenta, 100));
console.log(consultBalance(cuenta));
console.log(getAccountStatement(cuenta));
