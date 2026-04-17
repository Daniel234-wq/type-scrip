export {};

type ClientState = 'ESPERANDO' | 'ATENDIDO';

interface Client {
  id: number;
  name: string;
  turnNumber: number;
  state: ClientState;
  arrivalTime: number;
  serviceStartTime?: number;
  serviceEndTime?: number;
  waitTimeMs?: number;
  serviceDurationMs?: number;
}

interface BankQueueSystem {
  bankName: string;
  clients: Client[];
  nextTurnNumber: number;
}

const createBankQueueSystem = (bankName: string): BankQueueSystem => ({
  bankName,
  clients: [],
  nextTurnNumber: 1,
});

const getNextClientId = (system: BankQueueSystem): number =>
  system.clients.length + 1;

const formatDuration = (milliseconds: number): string => {
  const totalSeconds = Math.round(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes} min ${seconds} seg`;
};

const addClientToQueue = (
  system: BankQueueSystem,
  name: string
): Client => {
  const client: Client = {
    id: getNextClientId(system),
    name,
    turnNumber: system.nextTurnNumber,
    state: 'ESPERANDO',
    arrivalTime: Date.now(),
  };

  system.nextTurnNumber += 1;
  system.clients = [...system.clients, client];

  return client;
};

const getWaitingClients = (system: BankQueueSystem): Client[] =>
  system.clients
    .filter((client) => client.state === 'ESPERANDO')
    .sort((a, b) => a.turnNumber - b.turnNumber);

const attendNextClient = (
  system: BankQueueSystem,
  serviceMinutes = 5
): Client | string => {
  const waitingClients = getWaitingClients(system);

  if (waitingClients.length === 0) {
    return 'No hay clientes esperando en la fila.';
  }

  const client = waitingClients[0];
  const now = Date.now();
  const serviceDurationMs = serviceMinutes * 60_000;

  const updatedClient: Client = {
    ...client,
    state: 'ATENDIDO',
    serviceStartTime: now,
    serviceEndTime: now + serviceDurationMs,
    waitTimeMs: now - client.arrivalTime,
    serviceDurationMs,
  };

  system.clients = system.clients.map((existingClient) =>
    existingClient.turnNumber === client.turnNumber ? updatedClient : existingClient
  );

  return updatedClient;
};

const getClientStatistics = (system: BankQueueSystem): string => {
  const waitingClients = getWaitingClients(system);
  const attendedClients = system.clients.filter(
    (client) => client.state === 'ATENDIDO'
  );

  const averageWaitMs =
    attendedClients.reduce((sum, client) => sum + (client.waitTimeMs ?? 0), 0) /
    Math.max(attendedClients.length, 1);

  const averageServiceMs =
    attendedClients.reduce((sum, client) => sum + (client.serviceDurationMs ?? 0), 0) /
    Math.max(attendedClients.length, 1);

  const waitingList = waitingClients.map((client) =>
    `  Turno ${client.turnNumber} - ${client.name}`
  );

  return [
    `Reporte de fila para ${system.bankName}`,
    `Clientes esperando: ${waitingClients.length}`,
    `Clientes atendidos: ${attendedClients.length}`,
    `Tiempo promedio de espera: ${formatDuration(averageWaitMs)}`,
    `Tiempo promedio de atención: ${formatDuration(averageServiceMs)}`,
    'Clientes en espera:',
    ...waitingList,
  ].join('\n');
};

// Ejemplo de uso
const bankQueue = createBankQueueSystem('Banco Central');

addClientToQueue(bankQueue, 'Luis Pérez');
addClientToQueue(bankQueue, 'Ana Torres');
addClientToQueue(bankQueue, 'María Flores');

console.log(attendNextClient(bankQueue, 7));
console.log(attendNextClient(bankQueue, 4));
console.log(getClientStatistics(bankQueue));
