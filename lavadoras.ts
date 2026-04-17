export {};

type WasherStatus = 'DISPONIBLE' | 'OCUPADA';

interface Washer {
  id: number;
  model: string;
  status: WasherStatus;
}

interface Rental {
  id: number;
  customerName: string;
  washerId: number;
  hours: number;
  pricePerHour: number;
  discountRate: number;
  totalPrice: number;
  rentedAt: string;
  returnedAt?: string;
}

interface LaundryRentalSystem {
  name: string;
  washers: Washer[];
  rentals: Rental[];
}

const BASE_PRICE_PER_HOUR = 2;

const getDiscountRate = (hours: number): number => {
  if (hours >= 9) return 0.30;
  if (hours >= 5) return 0.20;
  if (hours >= 3) return 0.10;
  return 0;
};

const formatCurrency = (value: number): string =>
  value.toLocaleString('es-ES', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  });

const createLaundrySystem = (name: string, washerModels: string[]): LaundryRentalSystem => ({
  name,
  washers: washerModels.map((model, index) => ({
    id: index + 1,
    model,
    status: 'DISPONIBLE' as WasherStatus,
  })),
  rentals: [],
});

const getNextRentalId = (system: LaundryRentalSystem): number =>
  system.rentals.length + 1;

const findFirstAvailableWasher = (system: LaundryRentalSystem): Washer | undefined =>
  system.washers.filter((washer) => washer.status === 'DISPONIBLE')[0];

const rentWasher = (
  system: LaundryRentalSystem,
  customerName: string,
  hours: number
): Rental | string => {
  if (hours <= 0) {
    return 'Error: la cantidad de horas debe ser mayor a cero.';
  }

  const availableWasher = findFirstAvailableWasher(system);
  if (!availableWasher) {
    return 'Error: no hay lavadoras disponibles en este momento.';
  }

  const discountRate = getDiscountRate(hours);
  const totalPrice = BASE_PRICE_PER_HOUR * hours * (1 - discountRate);

  const rental: Rental = {
    id: getNextRentalId(system),
    customerName,
    washerId: availableWasher.id,
    hours,
    pricePerHour: BASE_PRICE_PER_HOUR,
    discountRate,
    totalPrice,
    rentedAt: new Date().toISOString(),
  };

  system.washers = system.washers.map((washer) =>
    washer.id === availableWasher.id
      ? { ...washer, status: 'OCUPADA' }
      : washer
  );

  system.rentals = [...system.rentals, rental];

  return rental;
};

const returnWasher = (system: LaundryRentalSystem, washerId: number): string => {
  const washer = system.washers.find((item) => item.id === washerId);
  if (!washer) {
    return 'Error: lavadora no encontrada.';
  }

  if (washer.status === 'DISPONIBLE') {
    return 'Error: la lavadora ya está disponible.';
  }

  system.washers = system.washers.map((item) =>
    item.id === washerId ? { ...item, status: 'DISPONIBLE' } : item
  );

  system.rentals = system.rentals.map((rental) =>
    rental.washerId === washerId && !rental.returnedAt
      ? { ...rental, returnedAt: new Date().toISOString() }
      : rental
  );

  return `Lavadora ${washerId} devuelta correctamente y está disponible de nuevo.`;
};

const getRentalReport = (system: LaundryRentalSystem): string => {
  const completedRentals = system.rentals;

  const totalIncome = completedRentals.reduce(
    (sum, rental) => sum + rental.totalPrice,
    0
  );

  const availableWashers = system.washers.filter(
    (washer) => washer.status === 'DISPONIBLE'
  ).length;

  const rentalsWithDiscount = completedRentals.filter(
    (rental) => rental.discountRate > 0
  );

  const reservationLines = completedRentals.map((rental) => ({
    id: rental.id,
    customer: rental.customerName,
    washer: rental.washerId,
    hours: rental.hours,
    discount: `${rental.discountRate * 100}%`,
    total: formatCurrency(rental.totalPrice),
    status: rental.returnedAt ? 'DEVUELTA' : 'EN USO',
  }));

  return [
    `Reporte de alquiler de lavadoras para ${system.name}`,
    `Lavadoras disponibles: ${availableWashers}`,
    `Total de alquileres realizados: ${completedRentals.length}`,
    `Total recaudado: ${formatCurrency(totalIncome)}`,
    `Alquileres con descuento: ${rentalsWithDiscount.length}`,
    'Detalle de alquileres:',
    ...reservationLines.map(
      (item) =>
        `  ${item.id}. Cliente: ${item.customer} | Lavadora: ${item.washer} | Horas: ${item.hours} | Desc: ${item.discount} | Total: ${item.total} | Estado: ${item.status}`
    ),
  ].join('\n');
};

// Ejemplo de uso
const laundry = createLaundrySystem('Lavandería Express', [
  'LG Turbo 1',
  'Samsung A2',
  'Whirlpool X',
  'Bosch Eco',
]);

console.log(rentWasher(laundry, 'Marta López', 2));
console.log(rentWasher(laundry, 'Pedro Castillo', 4));
console.log(rentWasher(laundry, 'Elena Ruiz', 9));
console.log(returnWasher(laundry, 2));
console.log(getRentalReport(laundry));
