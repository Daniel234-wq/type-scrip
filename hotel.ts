export {};

type RoomCategory = 'ECONÓMICA' | 'ESTÁNDAR' | 'SUITE';

interface Reservation {
  id: number;
  guestName: string;
  roomType: RoomCategory;
  nights: number;
  pricePerNight: number;
  discountRate: number;
  totalPrice: number;
  createdAt: string;
}

interface HotelReservationSystem {
  hotelName: string;
  reservations: Reservation[];
}

const roomRates: Record<RoomCategory, number> = {
  ECONÓMICA: 80,
  ESTÁNDAR: 150,
  SUITE: 300,
};

const formatCurrency = (value: number): string =>
  value.toLocaleString('es-ES', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  });

const getDiscountRate = (nights: number): number => {
  if (nights >= 11) return 0.15;
  if (nights >= 6) return 0.10;
  if (nights >= 3) return 0.05;
  return 0;
};

const createHotelSystem = (hotelName: string): HotelReservationSystem => ({
  hotelName,
  reservations: [],
});

const getNextReservationId = (hotel: HotelReservationSystem): number =>
  hotel.reservations.length + 1;

const createReservation = (
  hotel: HotelReservationSystem,
  guestName: string,
  roomType: RoomCategory,
  nights: number
): Reservation | string => {
  if (!roomRates[roomType]) {
    return 'Error: categoría de habitación inválida.';
  }

  if (nights <= 0) {
    return 'Error: la cantidad de noches debe ser al menos 1.';
  }

  const pricePerNight = roomRates[roomType];
  const discountRate = getDiscountRate(nights);
  const totalPrice = pricePerNight * nights * (1 - discountRate);

  const reservation: Reservation = {
    id: getNextReservationId(hotel),
    guestName,
    roomType,
    nights,
    pricePerNight,
    discountRate,
    totalPrice,
    createdAt: new Date().toISOString(),
  };

  hotel.reservations = [...hotel.reservations, reservation];

  return reservation;
};

const generateOccupancyReport = (hotel: HotelReservationSystem): string => {
  const reservasPorTipo = hotel.reservations.filter(
    (reservation) => reservation.roomType === 'ECONÓMICA'
  ).length;
  const estandarCount = hotel.reservations.filter(
    (reservation) => reservation.roomType === 'ESTÁNDAR'
  ).length;
  const suiteCount = hotel.reservations.filter(
    (reservation) => reservation.roomType === 'SUITE'
  ).length;

  const totalNights = hotel.reservations.reduce(
    (sum, reservation) => sum + reservation.nights,
    0
  );

  const totalIncome = hotel.reservations.reduce(
    (sum, reservation) => sum + reservation.totalPrice,
    0
  );

  const totalDiscount = hotel.reservations.reduce(
    (sum, reservation) =>
      sum + reservation.pricePerNight * reservation.nights * reservation.discountRate,
    0
  );

  const reportLines = hotel.reservations.map((reservation) => ({
    id: reservation.id,
    guest: reservation.guestName,
    type: reservation.roomType,
    nights: reservation.nights,
    subtotal: formatCurrency(reservation.pricePerNight * reservation.nights),
    discount: `${reservation.discountRate * 100}%`,
    total: formatCurrency(reservation.totalPrice),
  }));

  return [
    `Reporte de reservas para ${hotel.hotelName}`,
    `Reservas por categoría:`,
    `  ECONÓMICA: ${reservasPorTipo}`,
    `  ESTÁNDAR: ${estandarCount}`,
    `  SUITE: ${suiteCount}`,
    `Total de noches reservadas: ${totalNights}`,
    `Ingresos totales: ${formatCurrency(totalIncome)}`,
    `Descuentos totales aplicados: ${formatCurrency(totalDiscount)}`,
    'Detalle de reservas:',
    ...reportLines.map(
      (line) =>
        `  ${line.id}. ${line.guest} - ${line.type} - ${line.nights} noches - Subtotal: ${line.subtotal} - Desc: ${line.discount} - Total: ${line.total}`
    ),
  ].join('\n');
};

// Ejemplo de uso
const hotel = createHotelSystem('Hotel Sol y Mar');

createReservation(hotel, 'Ana García', 'ECONÓMICA', 2);
createReservation(hotel, 'Jorge Méndez', 'ESTÁNDAR', 4);
createReservation(hotel, 'Lucía Rojas', 'SUITE', 12);
createReservation(hotel, 'Carlos Díaz', 'ESTÁNDAR', 7);

console.log(generateOccupancyReport(hotel));
