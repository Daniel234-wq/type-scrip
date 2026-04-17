export {};

type TicketType = 'Adulto' | 'Estudiante' | 'Niño';

type Genre = 'Acción' | 'Comedia' | 'Drama' | 'Animación' | 'Terror';

interface Showtime {
  id: number;
  time: string;
  ticketsSold: number;
}

interface Movie {
  id: number;
  title: string;
  genre: Genre;
  durationMinutes: number;
  showtimes: Showtime[];
}

interface TicketSale {
  id: number;
  movieId: number;
  showtimeId: number;
  ticketType: TicketType;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  soldAt: string;
}

interface CinemaTicketSystem {
  cinemaName: string;
  movies: Movie[];
  ticketSales: TicketSale[];
  nextSaleId: number;
}

const TICKET_PRICES: Record<TicketType, number> = {
  Adulto: 10,
  Estudiante: 7,
  Niño: 5,
};

const ROOM_CAPACITY = 100;

const formatCurrency = (value: number): string =>
  value.toLocaleString('es-ES', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  });

const createCinemaSystem = (cinemaName: string, movies: Movie[]): CinemaTicketSystem => ({
  cinemaName,
  movies,
  ticketSales: [],
  nextSaleId: 1,
});

const findMovieById = (system: CinemaTicketSystem, movieId: number): Movie | undefined =>
  system.movies.find((movie) => movie.id === movieId);

const findShowtimeById = (movie: Movie, showtimeId: number): Showtime | undefined =>
  movie.showtimes.find((showtime) => showtime.id === showtimeId);

const countTicketsSoldForShowtime = (system: CinemaTicketSystem, movieId: number, showtimeId: number): number =>
  system.ticketSales
    .filter((sale) => sale.movieId === movieId && sale.showtimeId === showtimeId)
    .reduce((sum, sale) => sum + sale.quantity, 0);

const sellTickets = (
  system: CinemaTicketSystem,
  movieId: number,
  showtimeId: number,
  ticketType: TicketType,
  quantity: number
): TicketSale | string => {
  if (quantity <= 0) {
    return 'Error: la cantidad de boletas debe ser mayor a cero.';
  }

  const movie = findMovieById(system, movieId);
  if (!movie) {
    return 'Error: película no encontrada.';
  }

  const showtime = findShowtimeById(movie, showtimeId);
  if (!showtime) {
    return 'Error: horario no disponible para la película seleccionada.';
  }

  const soldSoFar = countTicketsSoldForShowtime(system, movieId, showtimeId);
  const availableSeats = ROOM_CAPACITY - soldSoFar;
  if (quantity > availableSeats) {
    return `Error: solo quedan ${availableSeats} asientos disponibles para ese horario.`;
  }

  const unitPrice = TICKET_PRICES[ticketType];
  const totalPrice = unitPrice * quantity;

  const sale: TicketSale = {
    id: system.nextSaleId,
    movieId,
    showtimeId,
    ticketType,
    quantity,
    unitPrice,
    totalPrice,
    soldAt: new Date().toISOString(),
  };

  system.ticketSales = [...system.ticketSales, sale];
  system.nextSaleId += 1;

  showtime.ticketsSold += quantity;

  return sale;
};

const getMovieOccupancy = (system: CinemaTicketSystem, movie: Movie): number => {
  const ticketsForMovie = system.ticketSales
    .filter((sale) => sale.movieId === movie.id)
    .reduce((sum, sale) => sum + sale.quantity, 0);

  const totalSeats = movie.showtimes.length * ROOM_CAPACITY;
  return totalSeats === 0 ? 0 : (ticketsForMovie / totalSeats) * 100;
};

const generateReports = (system: CinemaTicketSystem): string => {
  const totalIncome = system.ticketSales.reduce((sum, sale) => sum + sale.totalPrice, 0);

  const moviesReport = system.movies.map((movie) => {
    const incomeForMovie = system.ticketSales
      .filter((sale) => sale.movieId === movie.id)
      .reduce((sum, sale) => sum + sale.totalPrice, 0);

    const occupancy = getMovieOccupancy(system, movie);

    return {
      title: movie.title,
      genre: movie.genre,
      income: incomeForMovie,
      occupancy,
      popular: occupancy >= 70,
    };
  });

  const popularMovies = moviesReport.filter((movie) => movie.popular);

  const detailLines = moviesReport.map((movie) =>
    `  ${movie.title} (${movie.genre}) - Ingresos: ${formatCurrency(movie.income)} - Ocupación: ${movie.occupancy.toFixed(1)}% ${movie.popular ? '[POPULAR]' : ''}`
  );

  return [
    `Reporte de venta de boletas para ${system.cinemaName}`,
    `Ingresos totales: ${formatCurrency(totalIncome)}`,
    'Ocupación por película:',
    ...detailLines,
    'Películas populares (>= 70%):',
    ...popularMovies.map((movie) => `  ${movie.title} - ${movie.occupancy.toFixed(1)}%`),
  ].join('\n');
};

// Ejemplo de uso
const cinemaSystem = createCinemaSystem('Cine Estrella', [
  {
    id: 1,
    title: 'Aventura Espacial',
    genre: 'Acción',
    durationMinutes: 125,
    showtimes: [
      { id: 1, time: '14:00', ticketsSold: 0 },
      { id: 2, time: '18:00', ticketsSold: 0 },
    ],
  },
  {
    id: 2,
    title: 'Risas en la Ciudad',
    genre: 'Comedia',
    durationMinutes: 100,
    showtimes: [
      { id: 3, time: '13:30', ticketsSold: 0 },
      { id: 4, time: '20:00', ticketsSold: 0 },
    ],
  },
  {
    id: 3,
    title: 'Misterio Nocturno',
    genre: 'Drama',
    durationMinutes: 115,
    showtimes: [
      { id: 5, time: '17:00', ticketsSold: 0 },
      { id: 6, time: '21:30', ticketsSold: 0 },
    ],
  },
]);

sellTickets(cinemaSystem, 1, 1, 'Adulto', 40);
sellTickets(cinemaSystem, 1, 1, 'Estudiante', 20);
sellTickets(cinemaSystem, 1, 2, 'Niño', 15);
sellTickets(cinemaSystem, 2, 4, 'Adulto', 70);
sellTickets(cinemaSystem, 3, 6, 'Adulto', 50);
sellTickets(cinemaSystem, 3, 6, 'Estudiante', 10);

console.log(generateReports(cinemaSystem));
